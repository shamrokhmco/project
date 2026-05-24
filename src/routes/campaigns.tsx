import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Bar, Pill, Section, StatCard } from "@/components/ui/primitives";
import { SPECIALTIES, fmtNum, fmtSAR, totalForSpecialty } from "@/data/specialties";
import { CalendarRange, Target, Users } from "lucide-react";

export const Route = createFileRoute("/campaigns")({
  head: () => ({
    meta: [
      { title: "تخطيط الحملات الجراحية | منظومة التكلفة الجراحية" },
      { name: "description", content: "محاكاة سعة الحملة الجراحية الخيرية بناءً على الميزانية والتخصصات المختارة." },
    ],
  }),
  component: CampaignsPage,
});

function CampaignsPage() {
  const [budget, setBudget] = useState(2_500_000);
  const [selected, setSelected] = useState<Record<string, number>>(
    Object.fromEntries(SPECIALTIES.map((s) => [s.id, Math.round(s.monthlyBeneficiaries / 2)])),
  );

  const breakdown = useMemo(() => {
    return SPECIALTIES.map((sp) => {
      const cost = totalForSpecialty(sp);
      const count = selected[sp.id] ?? 0;
      return { sp, cost, count, total: cost * count };
    });
  }, [selected]);

  const totalCost = breakdown.reduce((a, b) => a + b.total, 0);
  const totalBen = breakdown.reduce((a, b) => a + b.count, 0);
  const remaining = budget - totalCost;
  const utilisation = budget > 0 ? Math.min(100, (totalCost / budget) * 100) : 0;
  const maxRow = Math.max(...breakdown.map((b) => b.total), 1);

  return (
    <AppShell>
      <div className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard label="ميزانية الحملة" value={fmtSAR(budget)} accent="gold" icon={<Target className="size-5" />} />
          <StatCard label="إجمالي المستفيدين المخطّطين" value={fmtNum(totalBen)} accent="navy" icon={<Users className="size-5" />} />
          <StatCard label="الإنفاق المتوقّع" value={fmtSAR(totalCost)} accent="medical" icon={<CalendarRange className="size-5" />} />
          <StatCard
            label={remaining >= 0 ? "المتبقّي من الميزانية" : "تجاوز الميزانية"}
            value={fmtSAR(Math.abs(remaining))}
            accent={remaining >= 0 ? "success" : "gold"}
            icon={<Target className="size-5" />}
          />
        </div>

        <div className="bg-card border border-border rounded-2xl shadow-card p-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <div className="font-display font-bold text-lg">إعدادات محاكاة الحملة</div>
              <div className="text-sm text-muted-foreground mt-1">عدّل الميزانية وحدّد عدد المستفيدين المستهدف لكل تخصص</div>
            </div>
            <Pill tone={utilisation > 100 ? "warning" : "medical"}>استخدام الميزانية: {Math.round(utilisation)}%</Pill>
          </div>

          <div className="mt-5">
            <label className="text-xs text-muted-foreground">الميزانية الإجمالية (ر.س)</label>
            <input
              type="range"
              min={500000}
              max={10_000_000}
              step={100000}
              value={budget}
              onChange={(e) => setBudget(Number(e.target.value))}
              className="w-full mt-2 accent-[color:var(--medical)]"
            />
            <div className="flex justify-between text-[11px] text-muted-foreground num mt-1">
              <span>500,000</span>
              <span className="font-bold text-foreground">{fmtSAR(budget)}</span>
              <span>10,000,000</span>
            </div>
            <div className="mt-4 h-2 rounded-full bg-secondary overflow-hidden">
              <div
                className={utilisation > 100 ? "h-full bg-[color:var(--destructive)]" : "h-full bg-medical-gradient"}
                style={{ width: `${Math.min(100, utilisation)}%` }}
              />
            </div>
          </div>
        </div>

        <Section title="توزيع الحملة على التخصصات" subtitle="حدّد عدد المستفيدين المستهدف في كل تخصص">
          <div className="bg-card border border-border rounded-2xl shadow-card divide-y divide-border">
            {breakdown.map(({ sp, cost, count, total }) => (
              <div key={sp.id} className="grid grid-cols-12 gap-4 items-center p-4">
                <div className="col-span-12 md:col-span-3 flex items-center gap-3">
                  <span className="text-xl">{sp.icon}</span>
                  <div>
                    <div className="font-semibold text-sm">{sp.name}</div>
                    <div className="text-[11px] text-muted-foreground num">{fmtSAR(cost)} / حالة</div>
                  </div>
                </div>
                <div className="col-span-7 md:col-span-5">
                  <input
                    type="range"
                    min={0}
                    max={Math.max(50, sp.monthlyBeneficiaries * 3)}
                    value={count}
                    onChange={(e) => setSelected((p) => ({ ...p, [sp.id]: Number(e.target.value) }))}
                    className="w-full accent-[color:var(--gold)]"
                  />
                  <Bar value={total} max={maxRow} tone="gold" />
                </div>
                <div className="col-span-2 md:col-span-2 text-end">
                  <div className="text-xs text-muted-foreground">المستفيدون</div>
                  <div className="font-bold num">{fmtNum(count)}</div>
                </div>
                <div className="col-span-3 md:col-span-2 text-end">
                  <div className="text-xs text-muted-foreground">الإجمالي</div>
                  <div className="font-bold num">{fmtSAR(total)}</div>
                </div>
              </div>
            ))}
          </div>
        </Section>
      </div>
    </AppShell>
  );
}
