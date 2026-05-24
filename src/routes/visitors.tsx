import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/layout/AppShell";
import { Section, StatCard } from "@/components/ui/primitives";
import { Users, Globe, Eye, Clock } from "lucide-react";
import { useMemo } from "react";

export const Route = createFileRoute("/visitors")({
  head: () => ({
    meta: [
      { title: "زوار الموقع | منظومة التكلفة الجراحية" },
      { name: "description", content: "قائمة الزوار الذين دخلوا الموقع مع تفاصيل الجلسة والموقع الجغرافي." },
    ],
  }),
  component: VisitorsPage,
});

type Visitor = {
  id: string;
  name: string;
  email: string;
  country: string;
  city: string;
  device: "Desktop" | "Mobile" | "Tablet";
  browser: string;
  page: string;
  enteredAt: string;
  durationMin: number;
  status: "نشط" | "غادر";
};

const COUNTRIES = [
  { c: "السعودية", cities: ["الرياض", "جدة", "الدمام", "مكة", "المدينة", "أبها"] },
  { c: "الإمارات", cities: ["دبي", "أبوظبي", "الشارقة"] },
  { c: "الكويت", cities: ["مدينة الكويت", "حولي"] },
  { c: "قطر", cities: ["الدوحة"] },
  { c: "البحرين", cities: ["المنامة"] },
  { c: "عُمان", cities: ["مسقط", "صلالة"] },
  { c: "مصر", cities: ["القاهرة", "الإسكندرية"] },
  { c: "الأردن", cities: ["عمّان"] },
];

const NAMES = [
  "أحمد العتيبي", "فاطمة الزهراني", "خالد القحطاني", "نورة السبيعي", "محمد الشهري",
  "سارة الغامدي", "عبدالله الدوسري", "ريم الحربي", "سلمان المطيري", "هند العسيري",
  "يوسف القرني", "لينا الرشيد", "بدر التميمي", "منى الحازمي", "طارق البلوي",
  "أمل النعيمي", "ماجد الفيفي", "روان الصاعدي", "فيصل العنزي", "دانه الشمري",
];

const PAGES = [
  { p: "/", label: "الرئيسية" },
  { p: "/calculator", label: "حاسبة التكلفة" },
  { p: "/specialties", label: "جداول التخصصات" },
  { p: "/analytics", label: "تحليلات المستفيدين" },
  { p: "/devices", label: "إدارة الأجهزة" },
  { p: "/campaigns", label: "تخطيط الحملات" },
  { p: "/impact", label: "أثر التبرعات" },
];

const BROWSERS = ["Chrome", "Safari", "Edge", "Firefox", "Samsung"];
const DEVICES: Visitor["device"][] = ["Desktop", "Mobile", "Mobile", "Mobile", "Tablet"];

function rand<T>(arr: T[], seed: number): T {
  return arr[seed % arr.length];
}

function generate(): Visitor[] {
  const out: Visitor[] = [];
  const now = Date.now();
  for (let i = 0; i < 48; i++) {
    const country = rand(COUNTRIES, i * 7 + 3);
    const name = rand(NAMES, i * 11 + 5);
    const page = rand(PAGES, i * 13 + 2);
    const minutesAgo = Math.floor((i * 17 + 4) % 720);
    const dur = ((i * 23 + 11) % 28) + 1;
    const active = minutesAgo < 8;
    const t = new Date(now - minutesAgo * 60_000);
    out.push({
      id: `V-${(10248 + i).toString()}`,
      name,
      email: `user${1000 + i}@mail.com`,
      country: country.c,
      city: rand(country.cities, i * 5 + 1),
      device: rand(DEVICES, i * 3 + 2),
      browser: rand(BROWSERS, i * 9 + 1),
      page: page.label,
      enteredAt: t.toLocaleString("ar-SA", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" }),
      durationMin: dur,
      status: active ? "نشط" : "غادر",
    });
  }
  return out;
}

function VisitorsPage() {
  const visitors = useMemo(() => generate(), []);
  const active = visitors.filter((v) => v.status === "نشط").length;
  const countries = new Set(visitors.map((v) => v.country)).size;
  const avgDur = Math.round(visitors.reduce((a, v) => a + v.durationMin, 0) / visitors.length);

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold">زوار الموقع</h1>
          <p className="text-sm text-muted-foreground mt-1">
            قائمة بالأشخاص الذين دخلوا الموقع، تشمل الموقع الجغرافي، الجهاز، والصفحة التي يتصفحونها.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          <StatCard label="إجمالي الزوار اليوم" value={visitors.length.toString()} icon={<Users className="size-5" />} />
          <StatCard label="زوار نشطون الآن" value={active.toString()} accent="success" icon={<Eye className="size-5" />} />
          <StatCard label="عدد الدول" value={countries.toString()} accent="gold" icon={<Globe className="size-5" />} />
          <StatCard label="متوسط مدة الجلسة" value={`${avgDur} د`} accent="navy" icon={<Clock className="size-5" />} />
        </div>

        <Section title="سجل الزوار" subtitle="آخر الزيارات مرتبة من الأحدث">
          <div className="overflow-x-auto -mx-4 md:mx-0">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-right text-xs text-muted-foreground border-b border-border">
                  <th className="px-3 py-2 font-medium">#</th>
                  <th className="px-3 py-2 font-medium">الزائر</th>
                  <th className="px-3 py-2 font-medium">الموقع</th>
                  <th className="px-3 py-2 font-medium">الجهاز / المتصفح</th>
                  <th className="px-3 py-2 font-medium">الصفحة</th>
                  <th className="px-3 py-2 font-medium">وقت الدخول</th>
                  <th className="px-3 py-2 font-medium">المدة</th>
                  <th className="px-3 py-2 font-medium">الحالة</th>
                </tr>
              </thead>
              <tbody>
                {visitors.map((v) => (
                  <tr key={v.id} className="border-b border-border/60 hover:bg-secondary/40">
                    <td className="px-3 py-2.5 text-xs text-muted-foreground num">{v.id}</td>
                    <td className="px-3 py-2.5">
                      <div className="font-medium">{v.name}</div>
                      <div className="text-[11px] text-muted-foreground">{v.email}</div>
                    </td>
                    <td className="px-3 py-2.5">
                      <div>{v.city}</div>
                      <div className="text-[11px] text-muted-foreground">{v.country}</div>
                    </td>
                    <td className="px-3 py-2.5">
                      <div>{v.device}</div>
                      <div className="text-[11px] text-muted-foreground">{v.browser}</div>
                    </td>
                    <td className="px-3 py-2.5">{v.page}</td>
                    <td className="px-3 py-2.5 num text-xs">{v.enteredAt}</td>
                    <td className="px-3 py-2.5 num">{v.durationMin} د</td>
                    <td className="px-3 py-2.5">
                      <span
                        className={[
                          "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium",
                          v.status === "نشط"
                            ? "bg-success/15 text-success"
                            : "bg-secondary text-muted-foreground",
                        ].join(" ")}
                      >
                        <span
                          className={[
                            "size-1.5 rounded-full",
                            v.status === "نشط" ? "bg-success animate-pulse" : "bg-muted-foreground",
                          ].join(" ")}
                        />
                        {v.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      </div>
    </AppShell>
  );
}
