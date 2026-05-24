import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Pill, Section } from "@/components/ui/primitives";
import { CATEGORY_LABELS, SPECIALTIES, fmtNum, fmtSAR, groupSum, totalForItem, totalForSpecialty, type CostItem } from "@/data/specialties";

export const Route = createFileRoute("/specialties")({
  head: () => ({
    meta: [
      { title: "جداول التكاليف الجراحية | منظومة التكلفة الجراحية" },
      { name: "description", content: "تفصيل دقيق للمستهلكات والأجهزة والفرق الجراحية لكل تخصص جراحي." },
    ],
  }),
  component: SpecialtiesPage,
});

const TYPE_TONE: Record<CostItem["type"], "medical" | "gold" | "muted" | "success" | "warning"> = {
  consumable: "medical",
  reusable: "gold",
  device: "warning",
  sterilization: "muted",
  or: "muted",
  staff: "success",
};

function SpecialtiesPage() {
  const [activeId, setActiveId] = useState(SPECIALTIES[0].id);
  const active = useMemo(() => SPECIALTIES.find((s) => s.id === activeId)!, [activeId]);
  const total = totalForSpecialty(active);

  const groups = (["consumable", "reusable", "device", "sterilization", "or", "staff"] as const).map((t) => ({
    type: t,
    label: CATEGORY_LABELS[t],
    sum: groupSum(active, t),
    items: active.items.filter((i) => i.type === t),
  }));

  return (
    <AppShell>
      <div className="grid grid-cols-12 gap-6">
        {/* Specialty selector */}
        <aside className="col-span-12 lg:col-span-3">
          <div className="bg-card border border-border rounded-2xl shadow-card overflow-hidden sticky top-24">
            <div className="px-4 py-3 border-b border-border bg-secondary/50">
              <div className="text-xs font-semibold text-muted-foreground">التخصصات الجراحية</div>
            </div>
            <div className="p-2 space-y-1 max-h-[70vh] overflow-y-auto">
              {SPECIALTIES.map((s) => {
                const t = totalForSpecialty(s);
                const isActive = s.id === activeId;
                return (
                  <button
                    key={s.id}
                    onClick={() => setActiveId(s.id)}
                    className={[
                      "w-full text-start flex items-center gap-3 px-3 py-2.5 rounded-lg transition",
                      isActive ? "bg-navy-gradient text-white shadow-elegant" : "hover:bg-secondary",
                    ].join(" ")}
                  >
                    <span className="text-lg">{s.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold truncate">{s.name}</div>
                      <div className={`text-[11px] num ${isActive ? "text-white/70" : "text-muted-foreground"}`}>{fmtSAR(t)} / حالة</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Detail */}
        <div className="col-span-12 lg:col-span-9 space-y-6">
          <div className="rounded-2xl bg-medical-gradient text-medical-foreground p-6 shadow-elegant">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="text-xs uppercase tracking-widest opacity-80">{active.nameEn}</div>
                <h2 className="font-display text-2xl md:text-3xl font-bold mt-1 flex items-center gap-3">
                  <span className="text-3xl">{active.icon}</span>
                  {active.name}
                </h2>
                <div className="text-sm opacity-90 mt-2">
                  متوسط مدة العملية: <span className="font-bold num">{active.avgDurationMin} دقيقة</span> • متوسط
                  المستفيدين شهرياً: <span className="font-bold num">{fmtNum(active.monthlyBeneficiaries)}</span>
                </div>
              </div>
              <div className="bg-white/10 border border-white/20 rounded-xl px-5 py-4 backdrop-blur">
                <div className="text-xs opacity-80">تكلفة المستفيد للحالة الواحدة</div>
                <div className="font-display text-3xl font-extrabold num mt-1">{fmtSAR(total)}</div>
              </div>
            </div>
          </div>

          {/* Category summary cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
            {groups.map((g) => (
              <div key={g.type} className="bg-card border border-border rounded-xl p-4">
                <div className="text-[11px] text-muted-foreground">{g.label}</div>
                <div className="text-lg font-bold num mt-1">{fmtSAR(g.sum)}</div>
                <div className="text-[11px] mt-1.5">
                  <Pill tone={TYPE_TONE[g.type]}>{Math.round((g.sum / total) * 100)}%</Pill>
                </div>
              </div>
            ))}
          </div>

          {/* Itemized table */}
          <Section title="التفصيل التشغيلي للتكاليف" subtitle="كل بند يساهم في احتساب تكلفة المستفيد">
            <div className="bg-card border border-border rounded-2xl shadow-card overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-secondary/60 text-secondary-foreground text-xs">
                    <th className="text-start font-semibold px-4 py-3">البند</th>
                    <th className="text-start font-semibold px-4 py-3">الفئة</th>
                    <th className="text-end font-semibold px-4 py-3">الكمية</th>
                    <th className="text-end font-semibold px-4 py-3">سعر الوحدة</th>
                    <th className="text-end font-semibold px-4 py-3">الإجمالي</th>
                  </tr>
                </thead>
                <tbody>
                  {active.items.map((it, idx) => (
                    <tr key={idx} className="border-t border-border hover:bg-secondary/30 transition">
                      <td className="px-4 py-3 font-medium">{it.name}</td>
                      <td className="px-4 py-3"><Pill tone={TYPE_TONE[it.type]}>{CATEGORY_LABELS[it.type]}</Pill></td>
                      <td className="px-4 py-3 text-end num">{fmtNum(it.qty)} {it.unit}</td>
                      <td className="px-4 py-3 text-end num text-muted-foreground">{fmtSAR(it.unitCost)}</td>
                      <td className="px-4 py-3 text-end num font-bold">{fmtSAR(totalForItem(it))}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-navy-gradient text-white">
                    <td className="px-4 py-3 font-bold" colSpan={4}>إجمالي تكلفة المستفيد</td>
                    <td className="px-4 py-3 text-end font-display font-extrabold text-lg num">{fmtSAR(total)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </Section>
        </div>
      </div>
    </AppShell>
  );
}
