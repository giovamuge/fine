//! Interactive questions on the terminal.

use std::io::{BufRead, Write};

use std::process::Command;

use fine::tr;

/// The "yes" default hint and answer in the current language.
fn yes_no(default_yes: bool) -> &'static str {
    match (fine::i18n::is_en(), default_yes) {
        (true, true) => "[Y/n]",
        (true, false) => "[y/N]",
        (false, true) => "[S/n]",
        (false, false) => "[s/N]",
    }
}

pub fn ask(question: &str, yes: bool) -> bool {
    if yes {
        println!("{question} {} {}", yes_no(true), tr!("s", "y"));
        return true;
    }
    let answer = prompt(&format!("{question} {} ", yes_no(true)));
    !matches!(answer.trim().to_lowercase().as_str(), "n" | "no")
}

/// Question whose default answer is "no".
pub fn ask_no(question: &str) -> bool {
    matches!(
        prompt(&format!("{question} {} ", yes_no(false)))
            .trim()
            .to_lowercase()
            .as_str(),
        "s" | "si" | "sì" | "y" | "yes"
    )
}

pub fn prompt(text: &str) -> String {
    print!("{text}");
    let _ = std::io::stdout().flush();
    let mut line = String::new();
    let _ = std::io::stdin().lock().read_line(&mut line);
    line.trim().to_string()
}

/// Open a link in the default browser (best effort).
pub fn open_browser(url: &str) {
    let cmd = if cfg!(target_os = "macos") {
        Command::new("open").arg(url).status()
    } else if cfg!(target_os = "windows") {
        Command::new("cmd").args(["/C", "start", "", url]).status()
    } else {
        Command::new("xdg-open").arg(url).status()
    };
    if cmd.is_err() {
        eprintln!(
            "{}",
            tr!("(apri il link manualmente)", "(open the link manually)")
        );
    }
}
