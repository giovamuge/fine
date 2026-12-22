// Transaction detail: what it was (amount, date, account, the bank's own text), then three things
// to set: category (optionally for future transactions of the merchant too), tags, amortization.
import { useEffect, useState, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { CategoryPicker } from "@/components/CategoryPicker";
import { ResponsiveDialog } from "@/components/ResponsiveDialog";
import { TagAdd, TagChips } from "@/components/TagInput";
import { api, errorMessage } from "@/lib/api";
import { useApp } from "@/lib/app-state";
import { CategoryIcon, catName } from "@/lib/categories";
import { amountIn, euro, fmtDate, inEuro, integer } from "@/lib/format";
import { useToast } from "@/lib/toast";
import type { TxView } from "@/lib/types";
import { cn } from "@/lib/utils";
import { t } from "@/lib/i18n";

const BY: Record<string, string> = {
  manual: t("assegnata a mano"),
  rule: t("assegnata da una regola"),
  ai: t("assegnata dall'AI"),
  learned: t("assegnata da una regola"),
  paypal: t("assegnata riconciliando il pagamento PayPal"),
};

/** One thing to set: a quiet label, the control, then its options. Space, not lines, separates them. */
function Field({ label, note, children }: { label: string; note?: ReactNode; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-sm font-medium text-muted-foreground">{label}</h3>
        {note && <span className="text-xs text-muted-foreground">{note}</span>}
      </div>
      {children}
    </section>
  );
}

/** "Also for the next ones": one line with a switch, the consequence as a short hint under it. */
function FutureSwitch({ id, checked, onChange, title, hint }: { id: string; checked: boolean; onChange: (v: boolean) => void; title: string; hint: string }) {
  return (
    <div className="flex items-start justify-between gap-3 pt-1">
      <Label htmlFor={id} className="flex flex-col items-start gap-0.5 font-normal">
        <span className="text-sm">{title}</span>
        <span className="text-xs text-muted-foreground">{hint}</span>
      </Label>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  );
}

const MONTHS = [0, 3, 6, 12, 24, 36];

export function TxDetail({ tx, onClose, tagSuggestions }: { tx: TxView | null; onClose: () => void; tagSuggestions: string[] }) {
  const { refresh, categoryByName } = useApp();
  const toast = useToast();
  const [cat, setCat] = useState("");
  const [learn, setLearn] = useState(false);
  const [tagRule, setTagRule] = useState(false);
  const [months, setMonths] = useState(0);
  const [busy, setBusy] = useState<string | null>(null);
  // Keep the last transaction while the dialog animates closed.
  const [shown, setShown] = useState<TxView | null>(tx);

  useEffect(() => {
    if (tx) setShown(tx);
  }, [tx]);
  useEffect(() => {
    if (!tx) return;
    setCat(tx.category ?? "");
    setLearn(false);
    setTagRule(false);
    setMonths(tx.amortized_months ?? 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tx?.id]);

  const item = tx ?? shown;
  if (!item) return null;
  const title = item.merchant || item.counterparty || t("Movimento");
  const canRule = (item.merchant || "").replace(/[^\p{L}\p{N}]/gu, "").length >= 3;
  const catChanged = cat !== (item.category ?? "");
  const catDirty = !!cat && (catChanged || learn);

  const run = async (what: string, fn: () => Promise<string>) => {
    setBusy(what);
    try {
      const msg = await fn();
      refresh();
      if (msg) toast.success(msg);
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(null);
    }
  };

  const applyCategory = () =>
    run("cat", async () => {
      const r = await api.categorize([item.id], cat, learn && canRule);
      const name = catName(cat);
      setLearn(false);
      if (r.rule_pattern)
        return r.auto_categorized
          ? t("«{cat}» assegnata. Regola «{rule}» creata: {n} altri movimenti sistemati.", { cat: name, rule: r.rule_pattern, n: integer(r.auto_categorized) })
          : t("«{cat}» assegnata. Regola «{rule}» creata.", { cat: name, rule: r.rule_pattern });
      return t("«{cat}» assegnata.", { cat: name });
    });

  const addTag = (name: string) =>
    run("tag", async () => {
      const r = await api.tag([item.id], [name], tagRule && canRule);
      if (!r.rule_pattern) return t("#{tag} aggiunto.", { tag: name });
      return r.auto_tagged
        ? t("#{tag} aggiunto, anche ai futuri movimenti di «{rule}» ({n} già taggati).", { tag: name, rule: r.rule_pattern, n: integer(r.auto_tagged) })
        : t("#{tag} aggiunto, anche ai futuri movimenti di «{rule}».", { tag: name, rule: r.rule_pattern });
    });

  const removeTag = (name: string) =>
    run("tag", async () => {
      await api.untag([item.id], [name]);
      return t("#{tag} rimosso.", { tag: name });
    });

  // Amortization is applied as soon as it is picked: a choice of six, nothing to confirm.
  const pickMonths = (v: string) => {
    if (!v) return;
    const m = Number(v);
    if (m === months) return;
    const before = months;
    setMonths(m);
    run("amort", async () => {
      try {
        await api.amortize(item.id, m);
      } catch (e) {
        setMonths(before);
        throw e;
      }
      return m > 1 ? t("Spesa spalmata su {n} mesi.", { n: m }) : t("Ammortamento rimosso.");
    });
  };

  const category = item.category ? categoryByName.get(item.category.toLowerCase()) : undefined;
  const meta = [fmtDate(item.date), item.account].filter(Boolean).join(" · ");
  const spent = -(item.amount_eur ?? item.amount);
  const extra: [string, string][] = [
    ...(item.counterparty && item.counterparty !== item.merchant ? ([[t("Controparte"), item.counterparty]] as [string, string][]) : []),
    ...(item.reconciled ? ([["PayPal", item.reconciled]] as [string, string][]) : []),
  ];

  return (
    <ResponsiveDialog open={!!tx} onClose={onClose} title={title} description={meta}>
      <div className="flex flex-col gap-6 pb-2">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <CategoryIcon category={category} className="size-10 text-2xl" />
            <div className="flex min-w-0 flex-col">
              <div className={cn("tabular text-3xl font-semibold tracking-tight", item.amount > 0 && "text-positive")}>{amountIn(item.amount, item.currency)}</div>
              {inEuro(item.currency, item.amount_eur) && <div className="tabular text-sm text-muted-foreground">{inEuro(item.currency, item.amount_eur)}</div>}
            </div>
          </div>
          {(item.description || extra.length > 0) && (
            <div className="flex flex-col gap-1.5 rounded-xl bg-muted/60 px-3 py-2.5 text-xs text-muted-foreground">
              {extra.map(([k, v]) => (
                <div key={k} className="flex gap-2">
                  <span className="shrink-0">{k}</span>
                  <span className="min-w-0 break-words text-foreground/80">{v}</span>
                </div>
              ))}
              {item.description && <p className="font-mono leading-relaxed break-words">{item.description}</p>}
            </div>
          )}
        </div>

        <Field label={t("Categoria")} note={item.category && item.categorized_by ? (BY[item.categorized_by] ?? item.categorized_by) : undefined}>
          <div className="flex gap-2">
            <CategoryPicker value={cat} onChange={setCat} allowNone ariaLabel={t("Categoria")} className="flex-1" />
            {catDirty && (
              <Button disabled={busy !== null} onClick={applyCategory}>
                {busy === "cat" && <Loader2 className="animate-spin" />}
                {t("Applica")}
              </Button>
            )}
          </div>
          {canRule && (
            <FutureSwitch
              id="learn"
              checked={learn}
              onChange={setLearn}
              title={t("Anche per i prossimi di «{merchant}»", { merchant: item.merchant })}
              hint={t("Crea una regola: vale anche per quelli passati ancora da categorizzare.")}
            />
          )}
        </Field>

        <Field label={t("Tag")}>
          {item.tags.length > 0 && <TagChips tags={item.tags} onRemove={removeTag} />}
          <TagAdd suggestions={tagSuggestions.filter((s) => !item.tags.includes(s))} onAdd={addTag} disabled={busy !== null} />
          {canRule && (
            <FutureSwitch id="tagrule" checked={tagRule} onChange={setTagRule} title={t("Tagga anche i prossimi di «{merchant}»", { merchant: item.merchant })} hint={t("Vale per i tag che aggiungi da ora.")} />
          )}
        </Field>

        {item.amount < 0 && (
          <Field label={t("Ammortamento, in mesi")} note={busy === "amort" ? <Loader2 className="size-3.5 animate-spin" aria-label={t("Salvataggio…")} /> : undefined}>
            <ToggleGroup type="single" variant="outline" size="sm" value={String(months)} onValueChange={pickMonths} disabled={busy !== null} aria-label={t("Mesi di ammortamento")} className="w-full">
              {MONTHS.map((m) => (
                <ToggleGroupItem key={m} value={String(m)} className="flex-1 tabular" aria-label={m ? t("{n} mesi", { n: m }) : t("Nessuno")}>
                  {m || t("Nessuno")}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
            <p className="text-xs text-muted-foreground">
              {months > 1
                ? t("Pesa {amount} al mese sul budget per {n} mesi.", { amount: euro(spent / months), n: months })
                : t("Una spesa grande può pesare 1/N al mese sul budget invece che tutta nel mese in cui l'hai fatta.")}
            </p>
          </Field>
        )}
      </div>
    </ResponsiveDialog>
  );
}
