use std::fmt;
use std::path::PathBuf;

use reqwest::StatusCode;

use crate::tr;

#[derive(Debug, thiserror::Error)]
pub enum Error {
    #[error("{}", tr!("lettura chiave privata {}: {}", "reading private key {}: {}", .path.display(), .cause))]
    KeyRead {
        path: PathBuf,
        cause: std::io::Error,
    },
    #[error("{}", tr!("chiave privata RSA non valida (serve PEM): {}", "invalid RSA private key (PEM needed): {}", .0))]
    KeyInvalid(jsonwebtoken::errors::Error),
    #[error("{}", tr!("firma della richiesta: {}", "signing the request: {}", .0))]
    Jwt(jsonwebtoken::errors::Error),
    /// The bank (through Enable Banking) answered with an error: this used a PSD2 access.
    #[error("{0}")]
    Api(ApiError),
    /// No answer at all (network, DNS, TLS): no PSD2 access was used.
    #[error(transparent)]
    Http(#[from] reqwest::Error),
    #[error("{}", tr!("risposta Enable Banking inattesa: {}: {}", "unexpected Enable Banking answer: {}: {}", .snippet, .cause))]
    Decode {
        snippet: String,
        cause: serde_json::Error,
    },
    #[error("{}", tr!("nessun redirect URL registrato nell'applicazione Enable Banking", "no redirect URL registered in the Enable Banking application"))]
    NoRedirectUrl,
}

impl Error {
    /// The request reached the bank (it answered), so it counts against the PSD2 daily limit.
    pub fn reached_bank(&self) -> bool {
        matches!(self, Self::Api(_))
    }

    /// The bank refused the requested history length (`WRONG_TRANSACTIONS_PERIOD`).
    pub fn is_wrong_period(&self) -> bool {
        matches!(self, Self::Api(e) if e.body.contains("WRONG_TRANSACTIONS_PERIOD"))
    }
}

/// An error answer from Enable Banking.
#[derive(Debug)]
pub struct ApiError {
    pub status: StatusCode,
    /// The start of the response body.
    pub body: String,
}

/// The prefix "Enable Banking <status>" also marks, in the sync log, the attempts that reached
/// the bank (see `Store::syncs_reaching_bank_since`).
pub const API_ERROR_PREFIX: &str = "Enable Banking ";

impl fmt::Display for ApiError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        let body = self.body.to_lowercase();
        let hint = match self.status.as_u16() {
            _ if self.body.contains("ASPSP_TIMEOUT") => tr!(
                " — la banca non risponde a Enable Banking: problema temporaneo lato banca, riprova più tardi",
                " — the bank is not answering Enable Banking: a temporary problem at the bank, try again later"
            ),
            401 | 403 | 410 if body.contains("not active") => tr!(
                " — l'applicazione Enable Banking non è attiva: collega i tuoi conti nel portale",
                " — the Enable Banking application is not active: link your accounts in the portal"
            ),
            401 | 403 | 410 => tr!(
                " — consenso scaduto o revocato? Riesegui `fine connect`",
                " — consent expired or revoked? Run `fine connect` again"
            ),
            429 => tr!(
                " — limite di richieste raggiunto (PSD2: max ~4 letture/giorno senza la tua presenza)",
                " — request limit reached (PSD2: at most ~4 reads a day without you present)"
            ),
            _ => String::new(),
        };
        write!(f, "{API_ERROR_PREFIX}{}: {}{hint}", self.status, self.body)
    }
}
