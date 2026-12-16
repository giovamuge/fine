//! Command-line arguments. The doc comments are the `--help` text.

use std::net::SocketAddr;
use std::path::PathBuf;

use clap::{Parser, Subcommand};

#[derive(Parser)]
#[command(
    name = "fine",
    version = fine::VERSION,
    about = "Personal finance on your own bank data, with your AI"
)]
pub struct Cli {
    #[command(subcommand)]
    pub command: Command,
}

#[derive(Subcommand)]
pub enum Command {
    /// Guided setup: bank, AI clients, automatic sync, notifications
    Init {
        /// Answer yes to every question
        #[arg(long)]
        yes: bool,
    },
    /// Manual setup of Enable Banking, ntfy and the dashboard
    Setup {
        /// Enable Banking private key (.pem); the app id comes from the file name
        #[arg(long)]
        key: Option<PathBuf>,
        /// Application id (if the .pem file is not named <app_id>.pem)
        #[arg(long)]
        app_id: Option<String>,
        /// Redirect URL (default: the first one registered in the application)
        #[arg(long)]
        redirect_url: Option<String>,
        #[arg(long)]
        api_base: Option<String>,
        /// ntfy topic URL
        #[arg(long)]
        ntfy_url: Option<String>,
        #[arg(long)]
        ntfy_token: Option<String>,
        /// Dashboard password (required when it listens beyond localhost)
        #[arg(long)]
        dashboard_password: Option<String>,
    },
    /// List the banks available in a country
    Banks {
        #[arg(long, default_value = "IT")]
        country: String,
        #[arg(long)]
        search: Option<String>,
    },
    /// Connect (or reconnect) a bank; without --bank, pick it from a list
    Connect {
        #[arg(long)]
        bank: Option<String>,
        #[arg(long, default_value = "IT")]
        country: String,
        /// Consent length in days (the maximum depends on the bank)
        #[arg(long, default_value_t = 180)]
        days: u64,
    },
    /// Connected accounts
    Accounts,
    /// Download new transactions (max 4 times a day per account) and categorize them
    Sync {
        /// Do not use the AI (Claude Code / Codex) for transactions the rules do not recognize
        #[arg(long)]
        no_ai: bool,
    },
    /// Categorize uncategorized transactions with the AI (your Claude Code or Codex plan)
    Categorize {
        /// Also retry the transactions the AI already left uncategorized
        #[arg(long)]
        retry: bool,
    },
    /// What you can spend, and alerts (syncs first if the data is older than 6 hours)
    Status {
        #[arg(long)]
        json: bool,
    },
    /// Send the status as a push notification (ntfy)
    Notify {
        /// Notification title (default: "fine - status")
        #[arg(long)]
        title: Option<String>,
    },
    /// Install (or remove) the 6-hourly sync, the daily notification and the always-on dashboard
    Schedule {
        #[arg(long)]
        remove: bool,
        /// Do not install the daily notification
        #[arg(long)]
        no_notify: bool,
        /// Do not keep the dashboard running in the background
        #[arg(long)]
        no_dashboard: bool,
    },
    /// Start the MCP server (stdio) for Claude, ChatGPT and other clients
    Mcp,
    /// Start the web dashboard
    Serve {
        #[arg(long, default_value = "127.0.0.1:7878")]
        bind: SocketAddr,
    },
}
