//! Registering `fine mcp` in the AI clients found on this machine.

use std::path::{Path, PathBuf};

use std::process::Command;

use anyhow::{Context, Result};
use fine::tr;

fn has_cmd(cmd: &str) -> bool {
    Command::new(cmd)
        .arg("--version")
        .output()
        .is_ok_and(|o| o.status.success())
}

/// Register `fine mcp` in the AI clients found on this machine. Returns what was done.
pub fn register_clients(exe: &Path) -> Vec<String> {
    let exe_s = exe.to_string_lossy().to_string();
    let mut done = Vec::new();
    if has_cmd("claude") {
        let exists = Command::new("claude")
            .args(["mcp", "get", "fine"])
            .output()
            .is_ok_and(|o| o.status.success());
        if exists {
            done.push(tr!(
                "Claude Code: già registrato",
                "Claude Code: already registered"
            ));
        } else {
            let ok = Command::new("claude")
                .args(["mcp", "add", "--scope", "user", "fine", "--", &exe_s, "mcp"])
                .output()
                .is_ok_and(|o| o.status.success());
            done.push(format!(
                "Claude Code: {}",
                if ok {
                    tr!("registrato", "registered")
                } else {
                    tr!("errore nella registrazione", "registration failed")
                }
            ));
        }
    }
    if has_cmd("codex") {
        let exists = Command::new("codex")
            .args(["mcp", "get", "fine"])
            .output()
            .is_ok_and(|o| o.status.success());
        if exists {
            done.push(tr!("Codex: già registrato", "Codex: already registered"));
        } else {
            let ok = Command::new("codex")
                .args(["mcp", "add", "fine", "--", &exe_s, "mcp"])
                .output()
                .is_ok_and(|o| o.status.success());
            done.push(format!(
                "Codex: {}",
                if ok {
                    tr!("registrato", "registered")
                } else {
                    tr!("errore nella registrazione", "registration failed")
                }
            ));
        }
    }
    if let Some(path) = claude_desktop_config() {
        match add_to_desktop_config(&path, &exe_s) {
            Ok(true) => done.push(tr!(
                "Claude Desktop: registrato (riavvia l'app)",
                "Claude Desktop: registered (restart the app)"
            )),
            Ok(false) => done.push(tr!(
                "Claude Desktop: già registrato",
                "Claude Desktop: already registered"
            )),
            Err(e) => done.push(tr!(
                "Claude Desktop: errore ({e:#})",
                "Claude Desktop: error ({e:#})"
            )),
        }
    }
    done
}

fn claude_desktop_config() -> Option<PathBuf> {
    let p = directories::BaseDirs::new()?
        .config_dir()
        .join("Claude")
        .join("claude_desktop_config.json");
    p.parent().is_some_and(|d| d.exists()).then_some(p)
}

/// Adds `mcpServers.fine` keeping everything else; writes a .bak copy first. Ok(false) if present.
pub fn add_to_desktop_config(path: &Path, exe: &str) -> Result<bool> {
    let mut root: serde_json::Value = if path.exists() {
        serde_json::from_slice(&std::fs::read(path)?).with_context(|| {
            tr!(
                "config di Claude Desktop non valida",
                "invalid Claude Desktop config"
            )
        })?
    } else {
        serde_json::json!({})
    };
    let servers = root
        .as_object_mut()
        .with_context(|| {
            tr!(
                "config di Claude Desktop non è un oggetto JSON",
                "the Claude Desktop config is not a JSON object"
            )
        })?
        .entry("mcpServers")
        .or_insert_with(|| serde_json::json!({}));
    let servers = servers
        .as_object_mut()
        .with_context(|| tr!("mcpServers non è un oggetto", "mcpServers is not an object"))?;
    if servers.contains_key("fine") {
        return Ok(false);
    }
    servers.insert(
        "fine".into(),
        serde_json::json!({ "command": exe, "args": ["mcp"] }),
    );
    if path.exists() {
        std::fs::copy(path, path.with_extension("json.bak"))?;
    }
    std::fs::write(path, serde_json::to_string_pretty(&root)?)?;
    Ok(true)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn tmp() -> PathBuf {
        let d = std::env::temp_dir().join(format!("fine-test-{}", uuid::Uuid::new_v4()));
        std::fs::create_dir_all(&d).unwrap();
        d
    }

    #[test]
    fn desktop_config_is_merged_not_replaced() {
        let p = tmp().join("claude_desktop_config.json");
        std::fs::write(
            &p,
            r#"{"mcpServers":{"bankmcp":{"command":"npx"}},"other":true}"#,
        )
        .unwrap();
        assert!(add_to_desktop_config(&p, "/usr/local/bin/fine").unwrap());
        assert!(!add_to_desktop_config(&p, "/usr/local/bin/fine").unwrap());
        let v: serde_json::Value = serde_json::from_slice(&std::fs::read(&p).unwrap()).unwrap();
        assert_eq!(v["mcpServers"]["bankmcp"]["command"], "npx");
        assert_eq!(v["mcpServers"]["fine"]["args"][0], "mcp");
        assert_eq!(v["other"], true);
        assert!(p.with_extension("json.bak").exists());
    }
}
