import type { ReactNode } from "react";

export function StatCard({
  label,
  value,
  hint,
  accent = "medical",
  icon,
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  accent?: "medical" | "gold" | "navy" | "success";
  icon?: ReactNode;
}) {
  const accentClass = {
    medical: "bg-medical-gradient text-medical-foreground",
    gold: "bg-gold-gradient text-[color:var(--gold-foreground)]",
    navy: "bg-navy-gradient text-white",
    success: "bg-[color:var(--success)] text-white",
  }[accent];

  return (
    <div className="bg-card rounded-2xl border border-border shadow-card p-5 flex items-start gap-4">
      <div className={`size-11 rounded-xl grid place-items-center shadow-elegant ${accentClass}`}>{icon}</div>
      <div className="min-w-0 flex-1">
        <div className="text-xs text-muted-foreground">{label}</div>
        <div className="text-2xl font-bold mt-1 num text-foreground tracking-tight">{value}</div>
        {hint && <div className="text-xs text-muted-foreground mt-1">{hint}</div>}
      </div>
    </div>
  );
}

export function Section({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="space-y-4">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <h2 className="font-display text-xl font-bold">{title}</h2>
          {subtitle && <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function Pill({ children, tone = "medical" }: { children: ReactNode; tone?: "medical" | "gold" | "muted" | "success" | "warning" }) {
  const toneClass = {
    medical: "bg-[color:var(--medical)]/10 text-[color:var(--medical)] border-[color:var(--medical)]/20",
    gold: "bg-[color:var(--gold)]/15 text-[color:oklch(0.4_0.1_75)] border-[color:var(--gold)]/30",
    muted: "bg-secondary text-secondary-foreground border-border",
    success: "bg-[color:var(--success)]/10 text-[color:var(--success)] border-[color:var(--success)]/20",
    warning: "bg-[color:var(--warning)]/15 text-[color:oklch(0.45_0.12_70)] border-[color:var(--warning)]/30",
  }[tone];
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border ${toneClass}`}>
      {children}
    </span>
  );
}

export function Bar({ value, max, tone = "medical" }: { value: number; max: number; tone?: "medical" | "gold" | "success" }) {
  const pct = max === 0 ? 0 : Math.min(100, (value / max) * 100);
  const toneClass = {
    medical: "bg-medical-gradient",
    gold: "bg-gold-gradient",
    success: "bg-[color:var(--success)]",
  }[tone];
  return (
    <div className="h-2 rounded-full bg-secondary overflow-hidden">
      <div className={`h-full ${toneClass}`} style={{ width: `${pct}%` }} />
    </div>
  );
}
