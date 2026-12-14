import * as React from "react";
import Link from "next/link";
import { ChevronRight, Star } from "lucide-react";
import { cn, formatPrice } from "@/lib/utils";

export function Badge({
  className,
  tone = "neutral",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { tone?: "neutral" | "accent" | "dark" | "success" | "outline" | "danger" }) {
  const tones = {
    neutral: "bg-sand text-ink",
    accent: "bg-accent text-white",
    dark: "bg-ink text-cream",
    success: "bg-success-soft text-success",
    danger: "bg-danger-soft text-danger",
    outline: "border border-line-strong text-ink bg-paper",
  };
  return (
    <span
      className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide", tones[tone], className)}
      {...props}
    />
  );
}

export function Rating({ value, count, size = 14, className }: { value: number; count?: number; size?: number; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-[13px] text-muted", className)}>
      <span className="flex" aria-label={`Reyting: 5 dan ${value.toFixed(1)}`}>
        {[1, 2, 3, 4, 5].map((i) => (
          <Star
            key={i}
            width={size}
            height={size}
            className={i <= Math.round(value) ? "fill-gold text-gold" : "fill-line text-line"}
            aria-hidden
          />
        ))}
      </span>
      <span className="font-semibold text-ink">{value.toFixed(1)}</span>
      {count !== undefined && <span>({count})</span>}
    </span>
  );
}

export function Price({ price, compareAt, className, size = "md" }: { price: number; compareAt?: number; className?: string; size?: "sm" | "md" | "lg" }) {
  const sizes = { sm: "text-[14px]", md: "text-[16px]", lg: "text-[28px]" };
  return (
    <span className={cn("inline-flex flex-wrap items-baseline gap-x-2", className)}>
      <span className={cn("font-bold tracking-tight text-ink", sizes[size], compareAt && "text-accent")}>{formatPrice(price)}</span>
      {compareAt && compareAt > price && (
        <span className={cn("text-muted line-through", size === "lg" ? "text-[16px]" : "text-[12.5px]")}>{formatPrice(compareAt)}</span>
      )}
    </span>
  );
}

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Navigatsiya yoʻli" className="mb-6 overflow-x-auto no-scrollbar">
      <ol className="flex items-center gap-1.5 whitespace-nowrap text-[13px] text-muted">
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight className="size-3.5" aria-hidden />}
            {it.href ? (
              <Link href={it.href} className="hover:text-ink">
                {it.label}
              </Link>
            ) : (
              <span className="text-ink" aria-current="page">
                {it.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between", className)}>
      <div className="max-w-2xl">
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h2 className="text-[28px] leading-tight sm:text-[36px]">{title}</h2>
        {description && <p className="mt-2 text-[15px] text-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center rounded-[var(--radius-card)] border border-dashed border-line-strong bg-paper/60 px-6 py-16 text-center", className)}>
      {icon && <div className="mb-5 grid size-14 place-items-center rounded-full bg-sand text-ink [&_svg]:size-6">{icon}</div>}
      <h3 className="text-[22px]">{title}</h3>
      {description && <p className="mt-2 max-w-md text-[14.5px] text-muted">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton rounded-lg", className)} />;
}

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-[var(--radius-card)] border border-line bg-paper", className)} {...props} />;
}
