//! Language of the text written for people (messages, errors, alerts, budget descriptions).
//! English by default; the process language comes from `FINE_LANG` or `language` in the config
//! (see [`Lang::set_default`]). The web dashboard picks one per request with the `X-Fine-Lang`
//! header, which the web layer turns into the language of the code serving it.

use std::cell::Cell;
use std::sync::atomic::{AtomicBool, Ordering};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Default)]
pub enum Lang {
    #[default]
    En,
    It,
}

/// The process language when no request or thread chose one: Italian if set, else English.
static DEFAULT_IS_IT: AtomicBool = AtomicBool::new(false);

impl Lang {
    /// "it…" is Italian, anything else English.
    pub fn parse(s: &str) -> Self {
        if s.trim().to_ascii_lowercase().starts_with("it") {
            Self::It
        } else {
            Self::En
        }
    }

    /// The language of the current request (task), else of the current thread, else the
    /// process default.
    pub fn current() -> Self {
        TASK_LANG
            .try_with(|l| *l)
            .ok()
            .or_else(|| THREAD_LANG.with(Cell::get))
            .unwrap_or_else(Self::process_default)
    }

    /// Set the process language (at startup, from the environment or the config).
    pub fn set_default(self) {
        DEFAULT_IS_IT.store(self == Self::It, Ordering::Relaxed);
    }

    fn process_default() -> Self {
        if DEFAULT_IS_IT.load(Ordering::Relaxed) {
            Self::It
        } else {
            Self::En
        }
    }

    /// For blocking work on a pooled thread: make this the thread's language.
    pub fn enter(self) {
        THREAD_LANG.with(|l| l.set(Some(self)));
    }

    /// Runs a future with this language (async code that may move between threads).
    pub async fn scope<F: Future>(self, f: F) -> F::Output {
        TASK_LANG.scope(self, f).await
    }
}

thread_local! {
    static THREAD_LANG: Cell<Option<Lang>> = const { Cell::new(None) };
}

tokio::task_local! {
    static TASK_LANG: Lang;
}

pub fn is_en() -> bool {
    Lang::current() == Lang::En
}

/// `tr!("Italian {x}", "English {x}", ...)`: `format!` with the text of the current language.
#[macro_export]
macro_rules! tr {
    ($it:literal, $en:literal $(, $arg:expr)* $(,)?) => {
        if $crate::i18n::is_en() {
            format!($en $(, $arg)*)
        } else {
            format!($it $(, $arg)*)
        }
    };
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn picks_the_language_of_the_thread() {
        let n = 3;
        assert_eq!(tr!("{n} giorni", "{n} days"), "3 days");
        Lang::It.enter();
        assert_eq!(tr!("{n} giorni", "{n} days"), "3 giorni");
        Lang::En.enter();
        assert_eq!(Lang::parse("en-GB"), Lang::En);
        assert_eq!(Lang::parse("it_IT.UTF-8"), Lang::It);
        assert_eq!(Lang::parse(""), Lang::En);
    }
}
