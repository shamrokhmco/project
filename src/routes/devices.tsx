import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/layout/AppShell";
import { Pill, Section, StatCard } from "@/components/ui/primitives";
import { fmtSAR } from "@/data/specialties";
import { Cpu, CheckCircle2, AlertTriangle } from "lucide-react";

export const Route = createFileRoute("/devices")({
  head: () => ({
    meta: [
      { title: "إدارة الأجهزة والأصول | منظومة التكلفة الجراحية" },
      { name: "description", content: "مقارنة استئجار الأجهزة مقابل التملّك، وأثر الأدوات القابلة لإعادة الاستخدام على التكلفة." },
    ],
  }),
  component: DevicesPage,
});

type Device = {
  name: string; specialty: string; purchase: number; rentPerHr: number; hoursPerMonth: number; life: number; status: "متاح" | "صيانة" | "ممتلئ";
};

const DEVICES: Device[] = [
  { name: "مجهر جراحي عصبي", specialty: "المخ والأعصاب", purchase: 480000, rentPerHr: 380, hoursPerMonth: 72, life: 8, status: "متاح" },
  { name: "نظام الملاحة الجراحية", specialty: "المخ والأعصاب", purchase: 720000, rentPerHr: 420, hoursPerMonth: 60, life: 7, status: "ممتلئ" },
  { name: "جهاز فاكو لجراحة العيون", specialty: "العيون", purchase: 220000, rentPerHr: 480, hoursPerMonth: 110, life: 6, status: "متاح" },
  { name: "نظام دريل عظام", specialty: "العظام", purchase: 145000, rentPerHr: 280, hoursPerMonth: 95, life: 6, status: "متاح" },
  { name: "جهاز أشعة C-Arm", specialty: "العظام", purchase: 360000, rentPerHr: 380, hoursPerMonth: 80, life: 8, status: "صيانة" },
  { name: "برج تنظير البطن", specialty: "النساء / العامة", purchase: 280000, rentPerHr: 360, hoursPerMonth: 140, life: 6, status: "متاح" },
  { name: "نظام منظار FESS", specialty: "الأنف والأذن", purchase: 195000, rentPerHr: 320, hoursPerMonth: 100, life: 6, status: "متاح" },
  { name: "جهاز القلب والرئة الصناعي", specialty: "القلب", purchase: 1450000, rentPerHr: 980, hoursPerMonth: 50, life: 10, status: "ممتلئ" },
];

function DevicesPage() {
  const totalPurchase = DEVICES.reduce((a, d) => a + d.purchase, 0);
  const totalRentMonthly = DEVICES.reduce((a, d) => a + d.rentPerHr * d.hoursPerMonth, 0);
  const totalRentLife = DEVICES.reduce((a, d) => a + d.rentPerHr * d.hoursPerMonth * 12 * d.life, 0);
  const savings = totalRentLife - totalPurchase;

  return (
    <AppShell>
      <div className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard label="تكلفة التملّك الإجمالية" value={fmtSAR(totalPurchase)} accent="navy" icon={<Cpu className="size-5" />} />
          <StatCard label="إيجار شهري بديل" value={fmtSAR(totalRentMonthly)} accent="medical" icon={<Cpu className="size-5" />} />
          <StatCard label="إيجار طوال العمر الافتراضي" value={fmtSAR(totalRentLife)} accent="gold" icon={<Cpu className="size-5" />} />
          <StatCard label="وفر متوقّع بالتملّك" value={fmtSAR(savings)} hint="على مدى العمر الافتراضي" accent="success" icon={<CheckCircle2 className="size-5" />} />
        </div>

        <Section title="مقارنة التملّك مقابل الاستئجار" subtitle="تحليل ذكي يحدّد القرار الأمثل لكل جهاز">
          <div className="bg-card border border-border rounded-2xl shadow-card overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-secondary/60 text-xs">
                  <th className="text-start px-4 py-3 font-semibold">الجهاز</th>
                  <th className="text-start px-4 py-3 font-semibold">التخصص</th>
                  <th className="text-end px-4 py-3 font-semibold">سعر التملّك</th>
                  <th className="text-end px-4 py-3 font-semibold">إيجار / ساعة</th>
                  <th className="text-end px-4 py-3 font-semibold">الاستخدام الشهري</th>
                  <th className="text-end px-4 py-3 font-semibold">القرار الموصى به</th>
                  <th className="text-end px-4 py-3 font-semibold">الحالة</th>
                </tr>
              </thead>
              <tbody>
                {DEVICES.map((d) => {
                  const rentLife = d.rentPerHr * d.hoursPerMonth * 12 * d.life;
                  const buy = rentLife > d.purchase * 1.15;
                  return (
                    <tr key={d.name} className="border-t border-border hover:bg-secondary/30 transition">
                      <td className="px-4 py-3 font-semibold">{d.name}</td>
                      <td className="px-4 py-3 text-muted-foreground">{d.specialty}</td>
                      <td className="px-4 py-3 text-end num">{fmtSAR(d.purchase)}</td>
                      <td className="px-4 py-3 text-end num">{fmtSAR(d.rentPerHr)}</td>
                      <td className="px-4 py-3 text-end num">{d.hoursPerMonth} ساعة</td>
                      <td className="px-4 py-3 text-end">
                        <Pill tone={buy ? "success" : "gold"}>{buy ? "تملّك" : "استئجار"}</Pill>
                      </td>
                      <td className="px-4 py-3 text-end">
                        <Pill tone={d.status === "صيانة" ? "warning" : d.status === "ممتلئ" ? "medical" : "muted"}>
                          {d.status === "صيانة" && <AlertTriangle className="size-3" />}
                          {d.status}
                        </Pill>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Section>

        <Section title="فرص خفض الهدر" subtitle="مبادرات تشغيلية تُحسّن تكلفة المستفيد دون التأثير على الجودة">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { t: "تحسين دورة التعقيم", d: "تجميع الجداول الجراحية لتقليل دورات التعقيم اليومية بنسبة 22%.", save: 84000 },
              { t: "إعادة استخدام الأدوات الدقيقة", d: "اعتماد أدوات قابلة لإعادة الاستخدام بدل المستهلكات في 3 تخصصات.", save: 156000 },
              { t: "شراء المستهلكات بالجملة", d: "اتفاقيات إطار طويلة المدى مع مورّدين معتمدين لخفض الأسعار 12%.", save: 220000 },
            ].map((x) => (
              <div key={x.t} className="bg-card border border-border rounded-2xl shadow-card p-5">
                <div className="font-display font-bold">{x.t}</div>
                <p className="text-sm text-muted-foreground mt-2">{x.d}</p>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">وفر تقديري سنوي</span>
                  <span className="font-bold num text-[color:var(--success)]">{fmtSAR(x.save)}</span>
                </div>
              </div>
            ))}
          </div>
        </Section>
      </div>
    </AppShell>
  );
}
