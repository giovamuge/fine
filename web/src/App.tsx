import { useEffect } from "react";
import { ArrowLeftRight, ChartPie, Landmark, LayoutDashboard, RefreshCw, Settings, Shapes, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Notifications } from "@/components/Alerts";
import { Toaster } from "@/components/ui/sonner";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useApp, useTheme, type Theme } from "@/lib/app-state";
import { LANG, setLang, t, type Lang } from "@/lib/i18n";
import { Link, useRoute } from "@/lib/router";
import { cn } from "@/lib/utils";
import { Overview } from "@/views/Overview";
import { Movimenti } from "@/views/Movimenti";
import { Analisi } from "@/views/Analisi";
import { BudgetView } from "@/views/Budget";
import { Categorie } from "@/views/Categorie";
import { Conti } from "@/views/Conti";

// `mobile`: shown in the phone's bottom bar (five fit); Categorie is reachable from Movimenti and Analisi there.
const NAV = [
  { to: "/", label: t("Mese"), icon: LayoutDashboard, mobile: true },
  { to: "/movimenti", label: t("Movimenti"), icon: ArrowLeftRight, mobile: true },
  { to: "/budget", label: t("Budget"), icon: Target, mobile: true },
  { to: "/analisi", label: t("Analisi"), icon: ChartPie, mobile: true },
  { to: "/categorie", label: t("Categorie"), icon: Shapes, mobile: false },
  { to: "/conti", label: t("Conti"), icon: Landmark, mobile: true },
] as const;

/** The mark: an "f" and the full stop that closes the month (design.md). */
function Logo() {
  return (
    <span role="img" aria-label="fine" className="text-[28px] leading-none font-extrabold tracking-[-0.06em]">
      f<span className="text-positive">.</span>
    </span>
  );
}

/** Theme and language, in one place. */
function SettingsMenu({ theme, setTheme }: { theme: Theme; setTheme: (theme: Theme) => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" className="text-muted-foreground" aria-label={t("Impostazioni")}>
          <Settings />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuLabel>{t("Aspetto")}</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={theme} onValueChange={(v) => setTheme(v as Theme)}>
          <DropdownMenuRadioItem value="system">{t("Automatico")}</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="light">{t("Chiaro")}</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="dark">{t("Scuro")}</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>{t("Lingua")}</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={LANG} onValueChange={(v) => setLang(v as Lang)}>
          <DropdownMenuRadioItem value="it">Italiano</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="en">English</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function SyncButton({ compact }: { compact?: boolean }) {
  const { sync, runSync } = useApp();
  const icon = <RefreshCw className={cn(sync.running && "animate-spin")} />;
  if (compact) {
    return (
      <Button variant="ghost" size="icon" onClick={runSync} disabled={sync.running} aria-label={sync.running ? t("Sincronizzazione in corso") : t("Sincronizza ora")}>
        {icon}
      </Button>
    );
  }
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="outline" className="rounded-full" onClick={runSync} disabled={sync.running}>
          {icon}
          {sync.running ? t("Sincronizzo…") : t("Sincronizza")}
        </Button>
      </TooltipTrigger>
      <TooltipContent side="bottom">{t("Scarica i nuovi movimenti (max 4 volte al giorno per conto)")}</TooltipContent>
    </Tooltip>
  );
}

const REPO = "https://github.com/giovamuge/fine";

/** Like most self-hosted apps: which version is running, where the code is, where to report a problem. */
function Footer() {
  const version = __FINE_VERSION__;
  const released = /^\d+\.\d+\.\d+$/.test(version);
  const link = "rounded-sm transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none";
  return (
    <footer className="mx-auto w-full max-w-6xl px-4 pt-2 pb-28 md:px-10 md:pb-10">
      <div className="flex flex-col gap-3 border-t pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p>
          <a href={released ? `${REPO}/releases/tag/v${version}` : `${REPO}/releases`} target="_blank" rel="noreferrer" className={cn(link, "font-medium text-foreground/80")}>
            fine <span className="font-mono">{version}</span>
          </a>
          {" · "}
          {t("Open source, licenza MIT")}
        </p>
        <nav aria-label={t("Progetto")} className="flex flex-wrap gap-x-4 gap-y-1">
          <a href={REPO} target="_blank" rel="noreferrer" className={link}>
            GitHub
          </a>
          <a href={`${REPO}#readme`} target="_blank" rel="noreferrer" className={link}>
            {t("Guida")}
          </a>
          <a href={`${REPO}/releases`} target="_blank" rel="noreferrer" className={link}>
            {t("Novità")}
          </a>
          <a href={`${REPO}/issues/new`} target="_blank" rel="noreferrer" className={link}>
            {t("Segnala un problema")}
          </a>
        </nav>
      </div>
    </footer>
  );
}

export function App() {
  const route = useRoute();
  const [theme, setTheme] = useTheme();
  const active = NAV.find((n) => n.to === route.path) ?? NAV[0];

  useEffect(() => {
    document.title = active.to === "/" ? "fine" : `${active.label} · fine`;
    if (!window.location.hash) window.scrollTo({ top: 0 });
  }, [active]);

  return (
    <div className="min-h-svh bg-background">
      <header className="sticky top-0 z-30 border-b border-transparent bg-background/80 backdrop-blur-xl backdrop-saturate-150">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-4 px-4 md:h-20 md:px-10">
          <Link to="/" className="rounded-md focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none">
            <Logo />
          </Link>
          <nav aria-label={t("Sezioni")} className="hidden gap-1 rounded-full bg-muted p-1 md:flex">
            {NAV.map((n) => {
              const on = n.to === active.to;
              return (
                <Link
                  key={n.to}
                  to={n.to}
                  aria-current={on ? "page" : undefined}
                  className={cn(
                    "rounded-full px-4 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                    on && "bg-primary font-semibold text-primary-foreground hover:text-primary-foreground",
                  )}
                >
                  {n.label}
                </Link>
              );
            })}
          </nav>
          <div className="flex items-center gap-1">
            <Notifications />
            <SettingsMenu theme={theme} setTheme={setTheme} />
            <div className="hidden md:block">
              <SyncButton />
            </div>
            <div className="md:hidden">
              <SyncButton compact />
            </div>
          </div>
        </div>
      </header>

      <main id="main" className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 pt-4 pb-10 md:px-10 md:pt-6 md:pb-12">
        {route.path === "/movimenti" ? <Movimenti /> : route.path === "/budget" ? <BudgetView /> : route.path === "/analisi" ? <Analisi /> : route.path === "/categorie" ? <Categorie /> : route.path === "/conti" ? <Conti /> : <Overview />}
      </main>
      <Footer />

      <nav aria-label={t("Sezioni")} className="pb-safe fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t bg-background/75 backdrop-blur-xl backdrop-saturate-150 md:hidden">
        {NAV.filter((n) => n.mobile).map((n) => {
          const on = n.to === active.to;
          return (
            <Link key={n.to} to={n.to} aria-current={on ? "page" : undefined} className={cn("flex flex-col items-center gap-0.5 pt-2 pb-1.5 text-[11px] font-medium text-muted-foreground transition-colors", on && "text-primary")}>
              <n.icon className="size-6" strokeWidth={on ? 2.2 : 1.8} />
              {n.label}
            </Link>
          );
        })}
      </nav>

      <Toaster theme={theme} position="top-center" richColors closeButton />
    </div>
  );
}
