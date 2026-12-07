import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Button                                                              */
/* ------------------------------------------------------------------ */

type ButtonVariant = "primary" | "secondary" | "ghost" | "link";
type ButtonSize = "sm" | "md" | "lg";

const BUTTON_BASE =
  "inline-flex items-center justify-center gap-2 rounded-full font-medium transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-60";

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-brand text-card hover:bg-brand-hover",
  secondary: "border border-line text-ink hover:border-line-strong",
  ghost: "text-secondary hover:text-ink",
  link: "text-river hover:text-ink p-0 rounded-none",
};

const BUTTON_SIZES: Record<ButtonSize, string> = {
  sm: "px-4 py-1.5 text-xs",
  md: "px-5 py-2.5 text-sm",
  lg: "px-6 py-3 text-base",
};

export function buttonClass(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  className?: string
): string {
  return cn(BUTTON_BASE, BUTTON_VARIANTS[variant], BUTTON_SIZES[size], className);
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ComponentProps<"button"> & { variant?: ButtonVariant; size?: ButtonSize }) {
  return <button className={buttonClass(variant, size, className)} {...props} />;
}

/* ------------------------------------------------------------------ */
/* Layout primitives                                                   */
/* ------------------------------------------------------------------ */

export function Section({
  className,
  children,
  ...props
}: ComponentProps<"section">) {
  return (
    <section className={cn("mx-auto w-full max-w-6xl px-6 py-16 md:py-24", className)} {...props}>
      {children}
    </section>
  );
}

export function Eyebrow({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <p className={cn("font-mono text-[11px] tracking-[0.18em] text-muted uppercase", className)}>
      {children}
    </p>
  );
}

export function SectionHeading({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <h2
      className={cn(
        "mt-3 max-w-2xl font-display text-3xl font-medium leading-tight text-ink sm:text-4xl",
        className
      )}
    >
      {children}
    </h2>
  );
}

export function Lead({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn("mt-4 max-w-2xl text-base leading-relaxed text-secondary", className)}>
      {children}
    </p>
  );
}

/* ------------------------------------------------------------------ */
/* Card                                                               */
/* ------------------------------------------------------------------ */

export function Card({ className, children, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("rounded-xl border border-line bg-surface p-6 shadow-soft", className)}
      {...props}
    >
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Badge                                                              */
/* ------------------------------------------------------------------ */

type BadgeTone = "neutral" | "accent" | "brand" | "safe" | "clay";

const BADGE_TONES: Record<BadgeTone, string> = {
  neutral: "border-line text-muted",
  accent: "border-contour/40 text-contour",
  brand: "border-brand/40 text-brand",
  safe: "border-safe/40 text-safe",
  clay: "border-clay/40 text-clay",
};

export function Badge({
  tone = "neutral",
  className,
  children,
}: {
  tone?: BadgeTone;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[10px] tracking-[0.12em] uppercase",
        BADGE_TONES[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Disclosure                                                         */
/* ------------------------------------------------------------------ */

/**
 * The paid/sponsored disclosure box. Every monetized surface renders one of
 * these — placement and affiliate labels are a compliance requirement, not a
 * design flourish.
 */
export function Disclosure({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "text-[11px] leading-relaxed text-muted",
        className
      )}
    >
      {children}
    </p>
  );
}

/* ------------------------------------------------------------------ */
/* Data table (guides, admin)                                          */
/* ------------------------------------------------------------------ */

export function DataTable({
  caption,
  columns,
  rows,
  note,
}: {
  caption: string;
  columns: string[];
  rows: string[][];
  note?: string;
}) {
  return (
    <figure className="my-8">
      <div className="overflow-x-auto rounded-xl border border-line">
        <table className="w-full border-collapse text-left text-sm">
          <caption className="border-b border-line bg-paper/60 px-4 py-3 text-left font-display text-base font-medium text-ink">
            {caption}
          </caption>
          <thead>
            <tr className="border-b border-line bg-paper/40">
              {columns.map((col) => (
                <th
                  key={col}
                  scope="col"
                  className="whitespace-nowrap px-4 py-2.5 font-mono text-[10px] tracking-[0.14em] text-muted uppercase"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className="border-b border-line last:border-0">
                {row.map((cell, j) => (
                  <td
                    key={j}
                    className={cn(
                      "px-4 py-2.5 align-top leading-relaxed",
                      j === 0 ? "font-medium text-ink" : "text-secondary"
                    )}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {note && (
        <figcaption className="mt-2 text-[11px] leading-relaxed text-muted">
          {note}
        </figcaption>
      )}
    </figure>
  );
}
