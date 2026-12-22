// How a category looks: its emoji on its own (or its initial on a quiet tile); its color is a small dot.
// The class strings are spelled out in full so Tailwind sees them.
import type { CategoryKind, CategoryView } from "./types";
import { cn } from "./utils";
import { LANG, t } from "./i18n";
import { EN } from "./en";

export const COLORS = ["slate", "red", "orange", "amber", "lime", "green", "teal", "sky", "blue", "indigo", "violet", "pink"] as const;
export type CategoryColor = (typeof COLORS)[number];

/** Solid swatch, for the color picker and chart bars. */
export const SWATCH: Record<CategoryColor, string> = {
  slate: "bg-slate-500",
  red: "bg-red-500",
  orange: "bg-orange-500",
  amber: "bg-amber-500",
  lime: "bg-lime-500",
  green: "bg-green-500",
  teal: "bg-teal-500",
  sky: "bg-sky-500",
  blue: "bg-blue-500",
  indigo: "bg-indigo-500",
  violet: "bg-violet-500",
  pink: "bg-pink-500",
};

export const COLOR_LABEL: Record<CategoryColor, string> = {
  slate: t("Grigio"),
  red: t("Rosso"),
  orange: t("Arancione"),
  amber: t("Ambra"),
  lime: t("Lime"),
  green: t("Verde"),
  teal: t("Verde acqua"),
  sky: t("Celeste"),
  blue: t("Blu"),
  indigo: t("Indaco"),
  violet: t("Viola"),
  pink: t("Rosa"),
};

export const KIND_LABEL: Record<CategoryKind, string> = {
  expense: t("Spese"),
  income: t("Entrate"),
  transfer: t("Giroconti"),
  saving: t("Risparmio"),
};

export const KIND_HINT: Record<CategoryKind, string> = {
  expense: t("Contano nel budget e nel «disponibile»."),
  income: t("Stipendio, rimborsi e altre entrate."),
  transfer: t("Movimenti tra i tuoi conti: esclusi da entrate e uscite."),
  saving: t("Soldi messi da parte o investiti: non sono spese."),
};

/** How a category name reads: the default categories are stored in Italian (rules and budgets
 * refer to them by name), so in English they show translated; names the user chose show as typed. */
export function catName(name: string): string {
  return LANG === "en" ? (EN[`cat|${name}`] ?? name) : name;
}

export const KINDS: CategoryKind[] = ["expense", "income", "transfer", "saving"];

/** A stable color for categories without one, so every category is recognizable. */
export function colorOf(c: Pick<CategoryView, "name" | "color"> | undefined): CategoryColor {
  if (c?.color && (COLORS as readonly string[]).includes(c.color)) return c.color as CategoryColor;
  const name = c?.name ?? "";
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return COLORS[h % COLORS.length] ?? "slate";
}

export function CategoryIcon({ category, className }: { category: Pick<CategoryView, "name" | "color" | "icon"> | undefined; className?: string }) {
  const icon = category?.icon;
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-xl leading-none",
        !icon && "bg-muted text-sm font-medium text-muted-foreground",
        className,
      )}
    >
      {icon ?? (category ? category.name.slice(0, 1).toUpperCase() : "?")}
    </span>
  );
}

/** The category's color as a small dot: the one place it shows outside the picker. */
export function CategoryDot({ category, className }: { category: Pick<CategoryView, "name" | "color"> | undefined; className?: string }) {
  return <span aria-hidden="true" className={cn("inline-block size-2 shrink-0 rounded-full", category ? SWATCH[colorOf(category)] : "bg-warning", className)} />;
}

/** Suggested emojis for the icon picker (any emoji can be typed too). */
export const EMOJI = [
  "🛒", "🍽️", "☕", "🍕", "🚆", "🚗", "⛽", "🅿️", "✈️", "🏠", "🔑", "💡", "📱", "🔁", "💊", "🏋️", "💇", "👕", "💻", "🛍️",
  "🎬", "🎮", "🎵", "📚", "🧸", "🐾", "🎁", "🤝", "🛡️", "🧾", "🏦", "💶", "💼", "📦", "💰", "↩️", "📈", "➕", "🔄", "🐷",
  "🚲", "🏖️", "⚽", "🍷", "🧹", "🔧", "🌱", "❤️", "⭐", "🎓",
];
