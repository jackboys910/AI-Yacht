"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { locales, localeLabels, type Locale } from "@/i18n/config";
import type { Localized } from "@/lib/content/types";
import { useAdmin } from "./i18n";

/**
 * The form controls every admin screen is built from.
 *
 * Since 28.11.2026 (plan item 6.9) every form is filled in English only, by
 * the owner as well as by organizers: there is no language switch on any
 * form, and the Russian half of a text is written by machine when the record
 * is saved (lib/translate.ts). Typing in a field empties its Russian half, so
 * a changed text is translated afresh instead of standing beside a
 * translation of what it used to say. The preview keeps its EN/RU switch —
 * that one is for looking at the result, not for filling anything in.
 *
 * What follows describes the two-language mode the components still support
 * (`single={false}`), which no form uses now.
 *
 * The piece that matters is how two languages are handled. §7.2 asks for EN and
 * RU tabs on each text field; a tab strip repeated above forty fields would be
 * unusable on the trip form, so the switch is made once per form and every
 * localized field follows it — the same two tabs, shared.
 *
 * What a per-field tab strip would have shown at a glance is shown instead
 * under each input: the other language's current text, greyed, or a warning
 * that it is empty. That is strictly more information than a tab, because a
 * gap is visible without switching to find it — and gaps are what blocks
 * publication under А-03.
 *
 * These tabs are about the content, not about the panel. ТЗ v4 §6 makes the
 * interface itself switchable too, and the two are independent: a trip has to
 * be filled in for both languages whichever one the buttons are written in. So
 * the tabs carry a caption saying what they switch — without it, two identical
 * EN/RU pairs on one screen are a trap.
 */

const FormLocaleContext = createContext<{
  locale: Locale;
  /** Set where the form lets a field send the switch to the other language. */
  go?: (locale: Locale) => void;
  /** True where the form is about one language and must not mention another. */
  single?: boolean;
}>({ locale: "en", single: true });

export const useFormLocale = () => useContext(FormLocaleContext).locale;

/**
 * The value a localized field gets when its text changes.
 *
 * In one-language mode the other languages are emptied: the Russian half was
 * a translation of the text that has just changed, and an empty half is what
 * tells lib/translate.ts to translate it again on save.
 */
function useNextLocalized() {
  const { locale, single } = useContext(FormLocaleContext);
  return <T,>(value: Localized<T>, next: T, empty: T): Localized<T> =>
    single
      ? ({ ...Object.fromEntries(locales.map((l) => [l, empty])), [locale]: next } as Localized<T>)
      : { ...value, [locale]: next };
}

export function FormLocaleProvider({
  locale = "en",
  onLocale,
  single = true,
  children,
}: {
  locale?: Locale;
  /** The form's own setter, so the line under a field can reach the tabs. */
  onLocale?: (locale: Locale) => void;
  /**
   * One language only — the default, and what every form uses (27–28.11.2026).
   * Organizers are English-speaking and were being asked, field by field,
   * for a Russian text many of them cannot write; then the owner asked for
   * the Russian tabs to go for him too, since the translation is made when
   * the record is saved. The second language is simply not shown.
   */
  single?: boolean;
  children: ReactNode;
}) {
  const value = useMemo(() => ({ locale, go: onLocale, single }), [locale, onLocale, single]);
  return <FormLocaleContext.Provider value={value}>{children}</FormLocaleContext.Provider>;
}

/** The one content-language switch per form. A dot marks a language with gaps. */
export function LocaleTabs({
  value,
  onChange,
  incomplete = [],
  tone = "light",
}: {
  value: Locale;
  onChange: (locale: Locale) => void;
  incomplete?: Locale[];
  /** "dark" for the preview bar, where the surroundings are already dark. */
  tone?: "light" | "dark";
}) {
  const { t } = useAdmin();
  const dark = tone === "dark";

  return (
    <div className="flex items-center gap-2">
      <span
        className={`text-[10px] uppercase leading-tight tracking-[0.16em] ${
          dark ? "text-white/50" : "text-muted-foreground"
        }`}
      >
        {t.field.contentLanguage}
      </span>
      <div
        role="group"
        aria-label={t.field.contentLanguage}
        title={t.field.contentLanguageHint}
        className={`inline-flex h-10 items-stretch rounded-full border p-[3px] text-xs font-semibold tracking-[0.08em] ${
          dark ? "border-white/25" : "border-border"
        }`}
      >
        {locales.map((locale) => (
          <button
            key={locale}
            type="button"
            onClick={() => onChange(locale)}
            aria-pressed={locale === value}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 leading-none transition ${
              locale === value
                ? "bg-[color:var(--gold)] text-[color:var(--gold-foreground)]"
                : dark
                  ? "text-white/60 hover:text-white"
                  : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {localeLabels[locale]}
            {incomplete.includes(locale) && (
              <span
                aria-label={t.field.hasGaps}
                className="h-1.5 w-1.5 rounded-full bg-amber-500"
              />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

const inputClass =
  "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-base outline-none transition focus:border-[color:var(--ring)] focus:ring-2 focus:ring-[color:var(--ring)]/25 disabled:opacity-60";

function Label({
  htmlFor,
  children,
  required,
}: {
  htmlFor: string;
  children: ReactNode;
  required?: boolean;
}) {
  return (
    <label htmlFor={htmlFor} className="block text-sm font-medium">
      {children}
      {required && <span className="ml-1 text-[color:var(--teal)]">*</span>}
    </label>
  );
}

function Hint({ children }: { children: ReactNode }) {
  return <p className="mt-1 text-xs text-muted-foreground">{children}</p>;
}

/**
 * What the field says in the language the form is not currently showing.
 *
 * It is also the way there. The switch itself is one per form, at the top,
 * which on a telephone is several screens above the field being filled: the
 * manager who met «RU: not filled in» under a title he had just typed had no
 * way of telling what it wanted from him. So the line is a button — it moves
 * the whole form to that language and puts the cursor in this same field,
 * which is both the answer to "what is this" and the thing to do about it.
 *
 * The field keeps its `id` across the switch, so the element under the cursor
 * is the one the manager was already looking at; only the text in it changes.
 */
function OtherLocale({
  locale,
  field,
  text,
  optional,
}: {
  locale: Locale;
  /** The input's id, to put the cursor back after the switch. */
  field: string;
  /** The other language's text, or how much of it there is. Empty: nothing. */
  text: string;
  /** True where an empty field is an ordinary answer, not a gap to fill. */
  optional?: boolean;
}) {
  const { t } = useAdmin();
  const { go, single } = useContext(FormLocaleContext);
  const filled = text.trim().length > 0;
  // This form is about one language; the other one is not shown at all.
  if (single) return null;
  // Nothing to say: the other language is empty and that is allowed.
  if (!filled && optional) return null;

  const line = (
    <>
      <span className="font-semibold">{localeLabels[locale]}:</span>{" "}
      {filled ? text : t.field.empty}
      {!filled && go && <span className="ml-1 underline">{t.field.fillOther}</span>}
    </>
  );
  const tone = filled ? "text-muted-foreground" : "text-amber-600";

  if (!go) {
    return (
      <p className={`mt-1 truncate text-xs ${tone}`} title={filled ? text : undefined}>
        {line}
      </p>
    );
  }

  return (
    <button
      type="button"
      // py-1 -mb-1: the row is small text, and a target under 24px high is
      // one a thumb misses. The padding is taken back from the margin so the
      // spacing under the field does not change.
      className={`-mb-1 mt-1 block w-full truncate py-1 text-left text-xs ${tone} hover:underline`}
      title={filled ? text : t.field.fillOtherHint}
      onClick={() => {
        go(locale);
        // After the switch, not during it: the input only holds the other
        // language's text once React has painted it.
        requestAnimationFrame(() => {
          const box = document.getElementById(field);
          if (box instanceof HTMLInputElement || box instanceof HTMLTextAreaElement) box.focus();
        });
      }}
    >
      {line}
    </button>
  );
}

export function TextInput({
  id,
  label,
  value,
  onChange,
  hint,
  placeholder,
  required,
  type = "text",
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: ReactNode;
  placeholder?: string;
  required?: boolean;
  type?: "text" | "url" | "email" | "number";
}) {
  return (
    <div>
      <Label htmlFor={id} required={required}>
        {label}
      </Label>
      <input
        id={id}
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className={`mt-1.5 ${inputClass}`}
      />
      {hint && <Hint>{hint}</Hint>}
    </div>
  );
}

export function LocalizedInput({
  id,
  label,
  value,
  onChange,
  hint,
  placeholder,
  required,
  optional,
}: {
  id: string;
  label: string;
  value: Localized<string>;
  onChange: (value: Localized<string>) => void;
  hint?: ReactNode;
  placeholder?: string;
  required?: boolean;
  /** Where leaving it empty is a legitimate answer — see OtherLocale. */
  optional?: boolean;
}) {
  const locale = useFormLocale();
  const nextValue = useNextLocalized();
  const other = locales.find((l) => l !== locale)!;

  return (
    <div>
      <Label htmlFor={id} required={required}>
        {label}
      </Label>
      <input
        id={id}
        type="text"
        lang={locale}
        value={value[locale]}
        placeholder={placeholder}
        onChange={(event) => onChange(nextValue(value, event.target.value, ""))}
        className={`mt-1.5 ${inputClass}`}
      />
      <OtherLocale locale={other} field={id} text={value[other]} optional={optional} />
      {hint && <Hint>{hint}</Hint>}
    </div>
  );
}

export function LocalizedTextarea({
  id,
  label,
  value,
  onChange,
  hint,
  rows = 4,
  required,
  optional,
}: {
  id: string;
  label: string;
  value: Localized<string>;
  onChange: (value: Localized<string>) => void;
  hint?: ReactNode;
  rows?: number;
  required?: boolean;
  /** Where leaving it empty is a legitimate answer — see OtherLocale. */
  optional?: boolean;
}) {
  const locale = useFormLocale();
  const nextValue = useNextLocalized();
  const other = locales.find((l) => l !== locale)!;

  return (
    <div>
      <Label htmlFor={id} required={required}>
        {label}
      </Label>
      <textarea
        id={id}
        rows={rows}
        lang={locale}
        value={value[locale]}
        onChange={(event) => onChange(nextValue(value, event.target.value, ""))}
        className={`mt-1.5 ${inputClass} resize-y`}
      />
      <OtherLocale locale={other} field={id} text={value[other]} optional={optional} />
      {hint && <Hint>{hint}</Hint>}
    </div>
  );
}

/**
 * A bullet list, edited as one item per line.
 *
 * "What's included", the paragraphs of "The place", the points of "Is this trip
 * for you?" are all short lists, and a textarea is far quicker to fill and to
 * reorder than a stack of single-line inputs with buttons beside each — on a
 * phone especially. Blank lines are dropped, so a stray newline costs nothing.
 *
 * The two languages are independent lists: a translation may legitimately need
 * a different number of lines.
 */
export function LocalizedLines({
  id,
  label,
  value,
  onChange,
  hint,
  rows = 5,
  placeholder,
  optional,
}: {
  id: string;
  label: string;
  value: Localized<string[]>;
  onChange: (value: Localized<string[]>) => void;
  hint?: ReactNode;
  rows?: number;
  placeholder?: string;
  /** Where leaving it empty is a legitimate answer — see OtherLocale. */
  optional?: boolean;
}) {
  const { t } = useAdmin();
  const locale = useFormLocale();
  const nextValue = useNextLocalized();
  const other = locales.find((l) => l !== locale)!;
  const otherCount = value[other].filter((line) => line.trim()).length;

  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <textarea
        id={id}
        rows={rows}
        lang={locale}
        placeholder={placeholder}
        value={value[locale].join("\n")}
        onChange={(event) =>
          onChange(
            nextValue(
              value,
              event.target.value.split("\n").filter((line) => line.trim()),
              [] as string[],
            ),
          )
        }
        className={`mt-1.5 ${inputClass} resize-y`}
      />
      <OtherLocale
        locale={other}
        field={id}
        text={otherCount ? t.field.lineCount(otherCount) : ""}
        optional={optional}
      />
      {hint && <Hint>{hint}</Hint>}
    </div>
  );
}

export function NumberInput({
  id,
  label,
  value,
  onChange,
  hint,
  min = 0,
  required,
}: {
  id: string;
  label: string;
  value: number | undefined;
  onChange: (value: number | undefined) => void;
  hint?: ReactNode;
  min?: number;
  required?: boolean;
}) {
  return (
    <div>
      <Label htmlFor={id} required={required}>
        {label}
      </Label>
      <input
        id={id}
        type="number"
        min={min}
        value={value ?? ""}
        onChange={(event) => {
          const raw = event.target.value;
          onChange(raw === "" ? undefined : Number(raw));
        }}
        className={`mt-1.5 ${inputClass}`}
      />
      {hint && <Hint>{hint}</Hint>}
    </div>
  );
}

export function Select<T extends string>({
  id,
  label,
  value,
  options,
  onChange,
  hint,
  required,
}: {
  id: string;
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  hint?: ReactNode;
  required?: boolean;
}) {
  return (
    <div>
      <Label htmlFor={id} required={required}>
        {label}
      </Label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value as T)}
        className={`mt-1.5 ${inputClass}`}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {hint && <Hint>{hint}</Hint>}
    </div>
  );
}

export function Checkbox({
  id,
  label,
  checked,
  onChange,
  hint,
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  hint?: ReactNode;
}) {
  return (
    <div className="flex gap-3">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-0.5 h-5 w-5 shrink-0 accent-[color:var(--teal)]"
      />
      <div className="min-w-0">
        <label htmlFor={id} className="text-sm font-medium">
          {label}
        </label>
        {hint && <Hint>{hint}</Hint>}
      </div>
    </div>
  );
}

/**
 * A list of problems that stops a save, or one that stops a publish.
 *
 * Takes finished text: a validation problem arrives bilingual from the module
 * that found it, a failed request arrives in one language only, and resolving
 * that at the call site keeps this component from having to know the difference.
 */
export function Problems({ items }: { items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div
      role="alert"
      className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"
    >
      <ul className="list-disc space-y-1 pl-5">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

export function PrimaryButton({
  children,
  disabled,
  onClick,
  type = "button",
}: {
  children: ReactNode;
  disabled?: boolean;
  onClick?: () => void;
  type?: "button" | "submit";
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className="inline-flex max-w-full items-center justify-center text-center rounded-full bg-[color:var(--gold)] px-5 py-2.5 text-sm font-semibold text-[color:var(--gold-foreground)] transition hover:brightness-95 disabled:opacity-60"
    >
      {children}
    </button>
  );
}

export function SecondaryButton({
  children,
  disabled,
  onClick,
  tone = "normal",
}: {
  children: ReactNode;
  disabled?: boolean;
  onClick?: () => void;
  tone?: "normal" | "danger";
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex max-w-full items-center justify-center text-center rounded-full border px-5 py-2.5 text-sm font-medium transition disabled:opacity-60 ${
        tone === "danger"
          ? "border-red-300 text-red-700 hover:border-red-500"
          : "border-border text-foreground hover:border-foreground"
      }`}
    >
      {children}
    </button>
  );
}
