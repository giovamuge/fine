//! Request middleware: host and origin checks, password, language, security headers.

use std::sync::Arc;

use axum::extract::{Request, State};
use axum::http::{HeaderMap, HeaderValue, Method, StatusCode, header};
use axum::middleware::Next;
use axum::response::{IntoResponse, Response};
use base64::Engine;

use crate::i18n::Lang;
use crate::tr;

const CSP: &str = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; \
img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; \
form-action 'self'; frame-ancestors 'none'";

/// Constant-time comparison to avoid leaking the password through timing.
fn same(a: &[u8], b: &[u8]) -> bool {
    a.len() == b.len() && a.iter().zip(b).fold(0u8, |acc, (x, y)| acc | (x ^ y)) == 0
}

/// HTTP Basic with any user name and the dashboard password.
fn authorized(headers: &HeaderMap, password: &str) -> bool {
    let Some(encoded) = headers
        .get(header::AUTHORIZATION)
        .and_then(|v| v.to_str().ok())
        .and_then(|v| v.strip_prefix("Basic "))
    else {
        return false;
    };
    let Ok(decoded) = base64::engine::general_purpose::STANDARD.decode(encoded.trim()) else {
        return false;
    };
    let given = decoded.splitn(2, |b| *b == b':').nth(1).unwrap_or_default();
    same(given, password.as_bytes())
}

/// The `host[:port]` the request was sent to: the Host header, or the URI authority (HTTP/2).
fn request_host(req: &Request) -> Option<&str> {
    req.headers()
        .get(header::HOST)
        .and_then(|v| v.to_str().ok())
        .or_else(|| req.uri().authority().map(|a| a.as_str()))
}

/// The host name without the port: `localhost:7878` -> `localhost`, `[::1]:7878` -> `[::1]`.
fn host_name(host: &str) -> &str {
    if host.starts_with('[') {
        return host.split_inclusive(']').next().unwrap_or(host);
    }
    host.rsplit_once(':').map_or(host, |(name, _)| name)
}

fn is_loopback_name(host: &str) -> bool {
    let name = host_name(host).to_ascii_lowercase();
    name == "localhost"
        || name.ends_with(".localhost")
        || name == "[::1]"
        || name
            .parse::<std::net::Ipv4Addr>()
            .is_ok_and(|ip| ip.is_loopback())
}

fn forbidden(msg: &'static str) -> Response {
    (StatusCode::FORBIDDEN, msg).into_response()
}

/// Defences for a dashboard that other web pages can reach through the user's browser.
///
/// - Without a password the dashboard only listens on loopback, and only answers requests
///   addressed to a loopback name. Otherwise any site could point its own domain at 127.0.0.1
///   (DNS rebinding) and read the API as same-origin.
/// - Requests that change something must come from the dashboard itself: a browser always sends
///   `Origin` on a cross-site POST, so a foreign or opaque (`null`) one is refused. Clients that
///   send no `Origin` (curl, scripts) are not browsers and are let through.
pub(super) async fn trusted_origin(
    State(password): State<Option<Arc<str>>>,
    req: Request,
    next: Next,
) -> Response {
    let host = request_host(&req);
    if password.is_none() && !host.is_some_and(is_loopback_name) {
        return forbidden(
            "Host not allowed: open the dashboard at http://127.0.0.1 or http://localhost",
        );
    }
    if !matches!(*req.method(), Method::GET | Method::HEAD | Method::OPTIONS)
        && let Some(origin) = req.headers().get(header::ORIGIN)
    {
        let origin_host = origin
            .to_str()
            .ok()
            .and_then(|o| o.split_once("://"))
            .map(|(_, rest)| rest);
        if origin_host.is_none() || origin_host != host {
            return forbidden("Cross-origin request refused");
        }
    }
    next.run(req).await
}

/// A configured password is always enforced, on localhost too: a tunnel (cloudflared, ngrok,
/// tailscale serve...) connects from 127.0.0.1, so "loopback" does not mean "only me".
pub(super) async fn require_password(
    State(password): State<Option<Arc<str>>>,
    req: Request,
    next: Next,
) -> Response {
    if let Some(pw) = &password
        && !authorized(req.headers(), pw)
    {
        return (
            StatusCode::UNAUTHORIZED,
            [(header::WWW_AUTHENTICATE, "Basic realm=\"fine\"")],
            tr!("Autenticazione richiesta", "Authentication required"),
        )
            .into_response();
    }
    next.run(req).await
}

/// The dashboard's language for the text the server writes (alerts, budget descriptions).
pub(super) async fn language(req: Request, next: Next) -> Response {
    let lang = req
        .headers()
        .get("x-fine-lang")
        .and_then(|v| v.to_str().ok())
        .map(Lang::parse)
        .unwrap_or_default();
    lang.scope(next.run(req)).await
}

pub(super) async fn security_headers(req: Request, next: Next) -> Response {
    let mut resp = next.run(req).await;
    let h = resp.headers_mut();
    h.insert(
        header::X_CONTENT_TYPE_OPTIONS,
        HeaderValue::from_static("nosniff"),
    );
    h.insert(header::X_FRAME_OPTIONS, HeaderValue::from_static("DENY"));
    h.insert(
        header::REFERRER_POLICY,
        HeaderValue::from_static("no-referrer"),
    );
    // Hashed assets set their own cache policy; everything else (API, index) is never stored.
    h.entry(header::CACHE_CONTROL)
        .or_insert(HeaderValue::from_static("no-store"));
    h.insert(
        header::CONTENT_SECURITY_POLICY,
        HeaderValue::from_static(CSP),
    );
    resp
}
