import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Pill, Section, StatCard } from "@/components/ui/primitives";
import { SPECIALTIES, fmtNum, fmtSAR, totalForSpecialty } from "@/data/specialties";
import { HeartHandshake, Sparkles, TrendingUp } from "lucide-react";

export const Route = createFileRoute("/impact")({
  head: () => ({
    meta: [
      { title: "مركز أثر التبرعات | منظومة التكلفة الجراحية" },
      { name: "description", content: "حوّل كل تبرع إلى عدد مستفيدين متوقّع عبر التخصصات الجراحية المختلفة." },
    ],
  }),
  component: ImpactPage,
});

const PRESETS = [50_000, 250_000, 1_000_000, 5_000_000];

function ImpactPage() {
  const [donation, setDonation] = useState(500_000);

  const rows = useMemo(() => {
    return SPECIALTIES.map((sp) => {
      const cost = totalForSpecialty(sp);
      const beneficiaries = Math.floor(donation / cost);
      return { sp, cost, beneficiaries };
    }).sort((a, b) => b.beneficiaries - a.beneficiaries);
  }, [donation]);

  const blended = rows.reduce((a, r) => a + r.beneficiaries, 0);
  const cheapest = rows[0];

  return (
    <AppShell>
      <div className="space-y-8">
        {/* Donation hero */}
        <div className="rounded-3xl bg-navy-gradient text-white p-8 shadow-elegant relative overflow-hidden">
          <div className="absolute -right-20 -bottom-20 size-80 rounded-full bg-gold-gradient opacity-20 blur-3xl" />
          <div className="relative">
            <div className="text-xs uppercase tracking-widest text-white/60 flex items-center gap-2">
              <Sparkles className="size-4" /> أثر التبرع
            </div>
            <h2 className="font-display text-3xl md:text-4xl font-extrabold mt-2">
              تبرّعك يُترجم إلى <span className="text-[color:var(--gold)]">{fmtNum(cheapest.beneficiaries)}</span> مستفيد
              {cheapest && <> في <span className="text-[color:var(--gold)]">{cheapest.sp.name}</span></>}.
            </h2>
            <p className="text-white/75 mt-2 text-sm">حدّد قيمة تبرعك وشاهد التوزيع المتوقّع على عشر تخصصات جراحية.</p>

            <div className="mt-6 max-w-2xl">
              <div className="flex gap-2 flex-wrap">
                {PRESETS.map((p) => (
                  <button
                    key={p}
                    onClick={() => setDonation(p)}
                    className={[
                      "px-4 py-2 rounded-xl text-sm font-semibold transition border",
                      donation === p
                        ? "bg-gold-gradient text-[color:var(--gold-foreground)] border-transparent"
                        : "bg-white/5 text-white/85 border-white/15 hover:bg-white/10",
                    ].join(" ")}
                  >
                    {fmtSAR(p)}
                  </button>
                ))}
              </div>
              <div className="mt-4">
                <input
                  type="range"
                  min={10_000}
                  max={10_000_000}
                  step={10_000}
                  value={donation}
                  onChange={(e) => setDonation(Number(e.target.value))}
                  className="w-full accent-[color:var(--gold)]"
                />
                <div className="flex items-center justify-between mt-2">
                  <span className="text-white/60 text-xs num">10,000</span>
                  <span className="font-display text-2xl font-extrabold num">{fmtSAR(donation)}</span>
                  <span className="text-white/60 text-xs num">10,000,000</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatCard label="مجموع المستفيدين عبر التخصصات" value={fmtNum(blended)} hint="إذا وُزّع التبرع بالتساوي" accent="medical" icon={<HeartHandshake className="size-5" />} />
          <StatCard label="أعلى أثر ممكن" value={`${fmtNum(cheapest.beneficiaries)} مستفيد`} hint={cheapest.sp.name} accent="gold" icon={<TrendingUp className="size-5" />} />
          <StatCard label="متوسط تكلفة المستفيد" value={fmtSAR(donation / Math.max(1, blended))} hint="مرجَّحة على كل التخصصات" accent="navy" icon={<HeartHandshake className="size-5" />} />
        </div>

        <Section title="تحويل التبرّع إلى أثر جراحي" subtitle="عدد المستفيدين المحتمل لكل تخصص بناءً على قيمة التبرع">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {rows.map(({ sp, cost, beneficiaries }) => (
              <div key={sp.id} className="bg-card border border-border rounded-2xl shadow-card p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{sp.icon}</span>
                    <div>
                      <div className="font-semibold text-sm">{sp.name}</div>
                      <div className="text-[11px] text-muted-foreground num">تكلفة الحالة: {fmtSAR(cost)}</div>
                    </div>
                  </div>
                  <Pill tone={beneficiaries > 20 ? "success" : beneficiaries > 5 ? "gold" : "muted"}>
                    {beneficiaries > 20 ? "أثر عالٍ" : beneficiaries > 5 ? "أثر متوسط" : "أثر مركّز"}
                  </Pill>
                </div>
                <div className="mt-5 flex items-baseline gap-2">
                  <div className="font-display text-3xl font-extrabold num">{fmtNum(beneficiaries)}</div>
                  <div className="text-sm text-muted-foreground">مستفيد محتمل</div>
                </div>
              </div>
            ))}
          </div>
        </Section>
      </div>
    </AppShell>
  );
}
