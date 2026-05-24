import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/layout/AppShell";
import { Bar, Section, StatCard } from "@/components/ui/primitives";
import { SPECIALTIES, fmtNum, fmtSAR, groupSum, totalForSpecialty } from "@/data/specialties";
import { Users, Gauge, Layers } from "lucide-react";

export const Route = createFileRoute("/analytics")({
  head: () => ({
    meta: [
      { title: "تحليلات المستفيدين | منظومة التكلفة الجراحية" },
      { name: "description", content: "تحليل تكلفة المستفيد، الكفاءة التشغيلية، وتوزيع الكلفة عبر التخصصات." },
    ],
  }),
  component: AnalyticsPage,
});

function AnalyticsPage() {
  const data = SPECIALTIES.map((s) => {
    const total = totalForSpecialty(s);
    const monthly = total * s.monthlyBeneficiaries;
    const consumablesRatio = groupSum(s, "consumable") / total;
    return { sp: s, total, monthly, consumablesRatio };
  });

  const totalBen = data.reduce((a, r) => a + r.sp.monthlyBeneficiaries, 0);
  const totalSpend = data.reduce((a, r) => a + r.monthly, 0);
  const avg = totalSpend / totalBen;
  const cheapest = [...data].sort((a, b) => a.total - b.total)[0];
  const costliest = [...data].sort((a, b) => b.total - a.total)[0];
  const maxTotal = Math.max(...data.map((d) => d.total));

  return (
    <AppShell>
      <div className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard label="متوسط تكلفة المستفيد" value={fmtSAR(avg)} accent="medical" icon={<Gauge className="size-5" />} />
          <StatCard label="إجمالي المستفيدين / شهر" value={fmtNum(totalBen)} accent="navy" icon={<Users className="size-5" />} />
          <StatCard label="أعلى تكلفة للحالة" value={`${cheapest ? "" : ""}${fmtSAR(costliest.total)}`} hint={costliest.sp.name} accent="gold" icon={<Layers className="size-5" />} />
          <StatCard label="أدنى تكلفة للحالة" value={fmtSAR(cheapest.total)} hint={cheapest.sp.name} accent="success" icon={<Gauge className="size-5" />} />
        </div>

        <Section title="مقارنة كلفة المستفيد عبر التخصصات" subtitle="كل عمود يمثّل تكلفة المريض الواحد للحالة">
          <div className="bg-card border border-border rounded-2xl shadow-card p-6 space-y-4">
            {data
              .sort((a, b) => b.total - a.total)
              .map(({ sp, total }) => (
                <div key={sp.id} className="grid grid-cols-12 gap-4 items-center">
                  <div className="col-span-5 md:col-span-3 flex items-center gap-2">
                    <span>{sp.icon}</span>
                    <span className="text-sm font-semibold truncate">{sp.name}</span>
                  </div>
                  <div className="col-span-5 md:col-span-7"><Bar value={total} max={maxTotal} tone="gold" /></div>
                  <div className="col-span-2 text-end font-bold num text-sm">{fmtSAR(total)}</div>
                </div>
              ))}
          </div>
        </Section>

        <Section title="كفاءة الإنفاق التشغيلي" subtitle="نسبة المستهلكات إلى الكلفة الإجمالية — كلما انخفضت تحسّنت الكفاءة">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {data.map(({ sp, consumablesRatio, total, monthly }) => {
              const efficiency = Math.max(0, Math.round((1 - consumablesRatio) * 100));
              return (
                <div key={sp.id} className="bg-card border border-border rounded-2xl shadow-card p-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{sp.icon}</span>
                      <div className="font-semibold text-sm">{sp.name}</div>
                    </div>
                    <div className="text-xs num text-muted-foreground">{fmtSAR(total)}</div>
                  </div>
                  <div className="mt-4">
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-muted-foreground">كفاءة الاستخدام</span>
                      <span className="font-bold num">{efficiency}%</span>
                    </div>
                    <Bar value={efficiency} max={100} tone="medical" />
                  </div>
                  <div className="mt-3 text-xs text-muted-foreground">
                    إنفاق شهري متوقّع: <span className="font-bold num text-foreground">{fmtSAR(monthly)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </Section>
      </div>
    </AppShell>
  );
}
