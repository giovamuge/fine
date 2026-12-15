//! `fine init`: one guided command that does everything for the user.
//! - connects a bank (only the Enable Banking .pem is needed);
//! - downloads transactions;
//! - registers fine in Claude Code, Codex and Claude Desktop;
//! - schedules sync every 6 hours (4/day = PSD2 limit) and a daily push notification.

use std::path::{Path, PathBuf};

use anyhow::{Context, Result, bail};

use fine::bank::Client;
use fine::config::{Config, DEFAULT_API_BASE, EnableBankingConfig, NtfyConfig, Paths};
use fine::domain::assistant::explain_sync_error;
use fine::services::{ai, connect, sync};
use fine::storage::{Database, Store};
use fine::tr;

use super::clients::register_clients;
use super::prompt::{ask, ask_no, open_browser, prompt};
use super::schedule::{NOTIFY_TIME, install_schedule};

/// Consent duration asked for when the bank is picked from the list.
const DEFAULT_CONSENT_DAYS: u64 = 180;

/// App id from a key file named "<app_id>.pem" (how Enable Banking names the download).
pub fn app_id_from_key(path: &Path) -> Option<String> {
    let stem = path.file_stem()?.to_str()?;
    uuid::Uuid::parse_str(stem).ok().map(|u| u.to_string())
}

/// Connect a bank: open its page, then read back the address it redirects to.
pub async fn connect_bank(
    store: &mut Store,
    eb: &EnableBankingConfig,
    bank: &str,
    country: &str,
    days: u64,
) -> Result<()> {
    let pending = connect::start(store, eb, bank, country, days).await?;
    println!(
        "\n{}\n{}\n",
        tr!(
            "Si apre il browser: autorizza l'accesso in sola lettura.",
            "Opening the browser: authorize read-only access."
        ),
        pending.url
    );
    open_browser(&pending.url);
    let pasted = prompt(&tr!(
        "Alla fine verrai portato su {}... (la pagina può dare errore, è normale).\nIncolla qui l'indirizzo completo dalla barra del browser: ",
        "At the end you will land on {}... (the page may show an error, that is normal).\nPaste the full address from the browser bar here: ",
        pending.redirect
    ));
    for a in connect::finish(store, eb, &pasted).await? {
        println!(
            "{}: {} {} ({})",
            if a.renewed {
                tr!("Rinnovato", "Renewed")
            } else {
                tr!("Collegato", "Connected")
            },
            a.name.as_deref().unwrap_or(""),
            a.iban.as_deref().unwrap_or(""),
            a.currency
        );
    }
    Ok(())
}

/// Interactive bank choice from a numbered list.
pub async fn choose_and_connect(store: &mut Store, eb: &EnableBankingConfig) -> Result<()> {
    let client = Client::new(eb)?;
    let country = prompt(&tr!("Paese della banca [IT]: ", "Bank country [IT]: ")).to_uppercase();
    let country = if country.is_empty() {
        "IT".to_owned()
    } else {
        country
    };
    let banks = client.aspsps(&country).await?;
    loop {
        let q = prompt(&tr!(
            "Cerca la tua banca (es. intesa, fineco, revolut): ",
            "Search for your bank (e.g. intesa, fineco, revolut): "
        ))
        .to_lowercase();
        let found: Vec<_> = banks
            .iter()
            .filter(|b| b.name.to_lowercase().contains(&q))
            .take(20)
            .collect();
        if found.is_empty() {
            println!(
                "{}",
                tr!("Nessun risultato, riprova.", "No results, try again.")
            );
            continue;
        }
        for (i, b) in found.iter().enumerate() {
            println!("  {}. {}", i + 1, b.name);
        }
        let pick = prompt(&tr!(
            "Numero (invio per cercare di nuovo): ",
            "Number (enter to search again): "
        ));
        if let Some(b) = pick
            .parse::<usize>()
            .ok()
            .and_then(|n| found.get(n.wrapping_sub(1)))
        {
            return connect_bank(store, eb, &b.name, &country, DEFAULT_CONSENT_DAYS).await;
        }
    }
}

/// A new secret ntfy topic: its name is the key, whoever knows it can read the notifications.
pub fn new_ntfy_topic() -> NtfyConfig {
    let id = uuid::Uuid::new_v4().simple().to_string();
    NtfyConfig {
        url: format!("https://ntfy.sh/fine-{}", &id[..20]),
        token: None,
    }
}

pub async fn init(paths: &Paths, config: &mut Config, yes: bool) -> Result<()> {
    let exe = std::env::current_exe()?.canonicalize()?;
    let mut store = Database::open(&paths.db)?.connect()?;
    println!(
        "{}\n",
        tr!("fine · configurazione guidata", "fine · guided setup")
    );

    // 1. Bank
    let accounts = store.db().account_count()?;
    if accounts > 0 && config.enable_banking.is_some() {
        println!(
            "{}",
            tr!(
                "1. Banca: {accounts} conti già collegati.",
                "1. Bank: {accounts} accounts already connected."
            )
        );
    }
    if config.enable_banking.is_none() {
        println!(
            "{}",
            tr!(
                "1. Collega la banca con Enable Banking (gratis per uso personale):\n   - crea un'applicazione Production su https://enablebanking.com/cp/applications\n   - collega i tuoi conti nel pannello e scarica la chiave .pem",
                "1. Connect your bank with Enable Banking (free for personal use):\n   - create a Production application at https://enablebanking.com/cp/applications\n   - link your accounts in the panel and download the .pem key"
            )
        );
        let key = PathBuf::from(
            prompt(&tr!(
                "   Trascina qui il file .pem e premi invio: ",
                "   Drop the .pem file here and press enter: "
            ))
            .trim_matches(['\'', '"', ' ']),
        );
        let key = key
            .canonicalize()
            .with_context(|| tr!("file non trovato: {}", "file not found: {}", key.display()))?;
        let app_id = match app_id_from_key(&key) {
            Some(id) => id,
            None => prompt("   Application id: "),
        };
        let eb = EnableBankingConfig {
            app_id,
            key_path: key,
            redirect_url: String::new(),
            api_base: DEFAULT_API_BASE.to_owned(),
        };
        let app = Client::new(&eb)?
            .application()
            .await
            .with_context(|| tr!("verifica dell'applicazione", "checking the application"))?;
        println!(
            "{}",
            tr!(
                "   Applicazione \"{}\" verificata.",
                "   Application \"{}\" verified.",
                app.name.as_deref().unwrap_or("?")
            )
        );
        config.enable_banking = Some(eb);
        config.save(paths)?;
    }
    let eb = config.enable_banking()?.clone();
    if store.db().account_count()? == 0
        || (!yes
            && ask_no(&tr!(
                "   Vuoi collegare un'altra banca?",
                "   Connect another bank?"
            )))
    {
        choose_and_connect(&mut store, &eb).await?;
    }

    // 2. First sync
    println!(
        "\n{}",
        tr!(
            "2. Scarico i movimenti...",
            "2. Downloading transactions..."
        )
    );
    let report = sync::sync_all(&mut store, &Client::new(&eb)?).await?;
    let mut sync_failures = 0;
    for a in &report.accounts {
        match (&a.skipped, &a.error) {
            (Some(s), _) => println!(
                "{}",
                tr!("   {}: saltato ({s})", "   {}: skipped ({s})", a.account)
            ),
            (_, Some(e)) => {
                sync_failures += 1;
                println!("   ✗ {}: {}", a.account, explain_sync_error(e));
            }
            _ => println!(
                "{}",
                tr!(
                    "   ✓ {}: {} transazioni",
                    "   ✓ {}: {} transactions",
                    a.account,
                    a.inserted
                )
            ),
        }
    }
    println!(
        "{}",
        tr!(
            "   Categorizzate automaticamente: {}",
            "   Categorized automatically: {}",
            report.auto_categorized
        )
    );
    if let Some(backend) = ai::Backend::detect() {
        println!(
            "{}",
            tr!(
                "   Chiedo a {} di categorizzare il resto...",
                "   Asking {} to categorize the rest...",
                backend.name()
            )
        );
        match ai::categorize_pending(&mut store, &backend).await {
            Ok(Some(o)) => println!(
                "{}",
                tr!(
                    "   ✓ AI: {} esaminati, {} categorizzati, {} nuove regole",
                    "   ✓ AI: {} examined, {} categorized, {} new rules",
                    o.examined,
                    o.categorized,
                    o.rules_created.len()
                )
            ),
            Ok(None) => {}
            Err(e) => println!(
                "{}",
                tr!(
                    "   ✗ AI: {} (riprovo al prossimo sync)",
                    "   ✗ AI: {} (will retry at the next sync)",
                    e.chain()
                )
            ),
        }
    }

    // 3. AI clients
    println!();
    if ask(
        &tr!(
            "3. Registrare fine nei client AI trovati (Claude Code, Codex, Claude Desktop)?",
            "3. Register fine in the AI clients found (Claude Code, Codex, Claude Desktop)?"
        ),
        yes,
    ) {
        for line in register_clients(&exe) {
            println!("   {line}");
        }
    }

    // 4. Schedule + notifications
    println!();
    let notify = ask(
        &tr!(
            "4. Notifica giornaliera sul telefono alle {:02}:{:02} (app gratuita ntfy)?",
            "4. Daily notification on your phone at {:02}:{:02} (free ntfy app)?",
            NOTIFY_TIME.0,
            NOTIFY_TIME.1
        ),
        yes,
    );
    if notify && config.ntfy.is_none() {
        config.ntfy = Some(new_ntfy_topic());
        config.save(paths)?;
    }
    match install_schedule(paths, &exe, notify, true) {
        Ok(msg) => println!("{}", tr!("   Pianificato: {msg}.", "   Scheduled: {msg}.")),
        Err(e) => println!(
            "{}",
            tr!(
                "   Pianificazione non installata: {e:#}",
                "   Schedule not installed: {e:#}"
            )
        ),
    }
    if let (true, Some(n)) = (notify, &config.ntfy) {
        println!(
            "{}",
            tr!(
                "   Installa l'app ntfy e iscriviti a: {}\n   (il nome del topic è la tua chiave: non condividerlo)",
                "   Install the ntfy app and subscribe to: {}\n   (the topic name is your key: do not share it)",
                n.url
            )
        );
    }

    if sync_failures > 0 {
        let one = sync_failures == 1;
        let msg = match (fine::i18n::is_en(), one) {
            (true, true) => "1 account was NOT synced".to_owned(),
            (true, false) => format!("{sync_failures} accounts were NOT synced"),
            (false, true) => "1 conto NON sincronizzato".to_owned(),
            (false, false) => format!("{sync_failures} conti NON sincronizzati"),
        };
        println!(
            "\n{}",
            tr!(
                "Configurazione completata, ma {msg}: i dati sono incompleti.\nDettagli con `fine status`; riprova con `fine sync` (o attendi la prossima sincronizzazione automatica).",
                "Setup complete, but {msg}: the data is incomplete.\nDetails with `fine status`; retry with `fine sync` (or wait for the next automatic sync)."
            )
        );
        bail!(
            "{}",
            tr!(
                "sincronizzazione non riuscita per {sync_failures} conti",
                "sync failed for {sync_failures} accounts"
            )
        );
    }
    println!(
        "\n{}",
        tr!(
            "Fatto! Prova:\n   fine status        quanto puoi spendere\n   fine serve         dashboard su http://127.0.0.1:7878\n   e chiedi a Claude: \"aiutami a impostare il piano mensile\"",
            "Done! Try:\n   fine status        what you can spend\n   fine serve         dashboard at http://127.0.0.1:7878\n   and ask Claude: \"help me set up my monthly plan\""
        )
    );
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn app_id_comes_from_key_filename() {
        let id = "3fa85f64-5717-4562-b3fc-2c963f66afa6";
        assert_eq!(
            app_id_from_key(Path::new(&format!("/x/{id}.pem"))).as_deref(),
            Some(id)
        );
        assert_eq!(app_id_from_key(Path::new("/x/private.pem")), None);
    }
}
