import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Pill, Section, StatCard } from "@/components/ui/primitives";
import {
  CATALOG,
  CATEGORY_AR,
  fmtSAR,
  type CatalogCategory,
  type CatalogItem,
} from "@/data/catalog";
import { SPECIALTIES, type CostItem } from "@/data/specialties";
import { Calculator, Plus, Trash2, Users, Wallet, Search, Package, Stethoscope } from "lucide-react";

export const Route = createFileRoute("/calculator")({
  head: () => ({
    meta: [
      { title: "حاسبة تكلفة المستفيد | مستهلكات وأصول وإيجار فقط" },
      { name: "description", content: "احسب نصيب كل مستفيد من المواد الجراحية والمستهلكات والزراعات والأصول وإيجار الأجهزة فقط، بدون تكاليف تشغيل أو فرق طبية." },
    ],
  }),
  component: CalculatorPage,
});

type Kind = "consumable" | "implant" | "asset" | "rental";

const KIND_AR: Record<Kind, string> = {
  consumable: "مستهلك",
  implant: "زرعة / شبكة",
  asset: "أصل / أداة",
  rental: "إيجار جهاز",
};

const KIND_TONE: Record<Kind, "medical" | "gold" | "success" | "muted"> = {
  consumable: "medical",
  implant: "gold",
  asset: "success",
  rental: "muted",
};

type Row = {
  id: string;
  name: string;
  unit: string;
  qty: number; // كمية لكل مستفيد
  unitCost: number; // سعر الوحدة
  kind: Kind;
  category?: CatalogCategory;
};

const fmtNum = (n: number) =>
  new Intl.NumberFormat("ar-SA", { maximumFractionDigits: 0 }).format(Math.round(n));

// تحويل بنود التخصص إلى صفوف الحاسبة (مع تجاهل التشغيل والفريق الطبي)
const mapCostItemToKind = (t: CostItem["type"]): Kind | null => {
  if (t === "consumable" || t === "sterilization") return "consumable";
  if (t === "reusable") return "asset";
  if (t === "device") return "rental";
  return null; // or / staff => مستبعد
};

const buildRowsFromSpecialty = (specialtyId: string): Row[] => {
  const sp = SPECIALTIES.find((s) => s.id === specialtyId);
  if (!sp) return [];
  return sp.items
    .map((it): Row | null => {
      const kind = mapCostItemToKind(it.type);
      if (!kind) return null;
      return {
        id: crypto.randomUUID(),
        name: it.name,
        unit: it.unit,
        qty: it.qty,
        unitCost: it.unitCost,
        kind,
      };
    })
    .filter((r): r is Row => r !== null);
};

function CalculatorPage() {
  const [projectName, setProjectName] = useState("حملة جراحية - الموسم 2026");
  const [beneficiaries, setBeneficiaries] = useState(100);
  const [specialtyId, setSpecialtyId] = useState<string>(SPECIALTIES[0].id);
  const [rows, setRows] = useState<Row[]>(() => buildRowsFromSpecialty(SPECIALTIES[0].id));

  const [showCatalog, setShowCatalog] = useState(false);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState<CatalogCategory | "all">("all");
  const [addKind, setAddKind] = useState<Kind>("consumable");

  const loadSpecialty = (id: string) => {
    setSpecialtyId(id);
    setRows(buildRowsFromSpecialty(id));
  };

  const updateRow = (id: string, patch: Partial<Row>) =>
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  const removeRow = (id: string) => setRows((rs) => rs.filter((r) => r.id !== id));
  const addBlank = () =>
    setRows((rs) => [
      ...rs,
      { id: crypto.randomUUID(), name: "بند جديد", unit: "قطعة", qty: 1, unitCost: 0, kind: "consumable" },
    ]);
  const addFromCatalog = (it: CatalogItem) =>
    setRows((rs) => [
      ...rs,
      {
        id: crypto.randomUUID(),
        name: it.name,
        unit: it.unit,
        qty: 1,
        unitCost: it.avgPrice,
        category: it.category,
        kind: addKind,
      },
    ]);

  // حسابات: لا غرفة عمليات، لا فريق، لا مصاريف عامة
  const perCaseByKind = useMemo(() => {
    const out: Record<Kind, number> = { consumable: 0, implant: 0, asset: 0, rental: 0 };
    rows.forEach((r) => {
      out[r.kind] += r.qty * r.unitCost;
    });
    return out;
  }, [rows]);

  const costPerBeneficiary = useMemo(
    () => rows.reduce((s, r) => s + r.qty * r.unitCost, 0),
    [rows],
  );
  const totalCost = costPerBeneficiary * beneficiaries;

  const filteredCatalog = useMemo(() => {
    const q = search.trim();
    return CATALOG.filter(
      (i) =>
        (catFilter === "all" || i.category === catFilter) &&
        (q === "" || i.name.includes(q) || (i.brand ?? "").toLowerCase().includes(q.toLowerCase())),
    ).slice(0, 60);
  }, [search, catFilter]);

  const currentSpecialty = SPECIALTIES.find((s) => s.id === specialtyId);

  return (
    <AppShell>
      <div className="space-y-6">
        {/* عنوان */}
        <div className="rounded-2xl bg-navy-gradient text-white p-6 shadow-elegant">
          <div className="flex items-center gap-3 mb-2">
            <div className="size-10 rounded-xl bg-white/10 grid place-items-center"><Calculator className="size-5" /></div>
            <div>
              <div className="text-xs uppercase tracking-widest opacity-75">Per-Beneficiary Cost</div>
              <h1 className="font-display text-2xl md:text-3xl font-bold mt-0.5">حاسبة تكلفة المستفيد الجراحي</h1>
            </div>
          </div>
          <p className="text-sm text-white/85 max-w-2xl">
            احسب نصيب كل مستفيد من <b>المستهلكات الطبية</b>، <b>الزراعات والشبكات</b>، <b>الأصول والأدوات</b>، و<b>إيجار الأجهزة</b> فقط — بدون تكاليف تشغيل غرفة العمليات أو أجور الفريق الطبي.
          </p>
        </div>

        {/* بطاقات النتائج */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="تكلفة المستفيد الواحد"
            value={fmtSAR(costPerBeneficiary)}
            hint="مواد + زرعات + أصول + إيجار"
            accent="medical"
            icon={<Wallet className="size-5" />}
          />
          <StatCard
            label="إجمالي تكلفة المشروع"
            value={fmtSAR(totalCost)}
            hint={`${fmtNum(beneficiaries)} مستفيد`}
            accent="navy"
            icon={<Users className="size-5" />}
          />
          <StatCard
            label="المستهلكات + الزراعات"
            value={fmtSAR(perCaseByKind.consumable + perCaseByKind.implant)}
            hint="لكل حالة"
            accent="gold"
            icon={<Package className="size-5" />}
          />
          <StatCard
            label="الأصول + الإيجار"
            value={fmtSAR(perCaseByKind.asset + perCaseByKind.rental)}
            hint="لكل حالة"
            accent="success"
            icon={<Stethoscope className="size-5" />}
          />
        </div>

        {/* معطيات المشروع */}
        <Section title="معطيات الحساب" subtitle="أدخل الاسم، عدد المستفيدين، والتخصص الجراحي">
          <div className="bg-card border border-border rounded-2xl p-5 shadow-card grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-1">
              <label className="text-[11px] font-semibold text-muted-foreground block mb-1.5">اسم المشروع</label>
              <input className="input-base" value={projectName} onChange={(e) => setProjectName(e.target.value)} />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-muted-foreground block mb-1.5">عدد المستفيدين</label>
              <input
                type="number" min={1}
                className="input-base text-end num"
                value={beneficiaries}
                onChange={(e) => setBeneficiaries(Number(e.target.value) || 0)}
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-muted-foreground block mb-1.5">التخصص الجراحي (يُحمّل البنود تلقائياً)</label>
              <select
                className="input-base"
                value={specialtyId}
                onChange={(e) => loadSpecialty(e.target.value)}
              >
                {SPECIALTIES.map((s) => (
                  <option key={s.id} value={s.id}>{s.icon} {s.name}</option>
                ))}
              </select>
            </div>
          </div>
          {currentSpecialty && (
            <div className="text-xs text-muted-foreground">
              تم تحميل {rows.length} بند من حزمة <b>{currentSpecialty.name}</b> — يمكنك تعديل الكميات والأسعار أو إضافة بنود من قاعدة الأسعار.
            </div>
          )}
        </Section>

        {/* بنود التكلفة */}
        <Section
          title="بنود التكلفة لكل مستفيد"
          subtitle="مستهلكات • زرعات • أصول • إيجار — فقط"
          action={
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => setShowCatalog((v) => !v)}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-medical-gradient text-white text-sm font-semibold shadow-elegant"
              >
                <Package className="size-4" />
                قاعدة الأسعار ({CATALOG.length})
              </button>
              <button
                onClick={addBlank}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-secondary text-secondary-foreground text-sm font-semibold border border-border"
              >
                <Plus className="size-4" /> بند جديد
              </button>
            </div>
          }
        >
          {showCatalog && (
            <div className="bg-card border border-border rounded-2xl p-4 shadow-card space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="size-4 absolute top-1/2 -translate-y-1/2 start-3 text-muted-foreground" />
                  <input
                    placeholder="ابحث عن منتج أو علامة تجارية..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="input-base ps-10"
                  />
                </div>
                <select
                  value={catFilter}
                  onChange={(e) => setCatFilter(e.target.value as CatalogCategory | "all")}
                  className="input-base w-auto"
                >
                  <option value="all">كل الفئات</option>
                  {Object.entries(CATEGORY_AR).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
                <select
                  value={addKind}
                  onChange={(e) => setAddKind(e.target.value as Kind)}
                  className="input-base w-auto"
                  title="نوع البند عند الإضافة"
                >
                  {(Object.keys(KIND_AR) as Kind[]).map((k) => (
                    <option key={k} value={k}>إضافة كـ: {KIND_AR[k]}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2 max-h-[420px] overflow-y-auto">
                {filteredCatalog.map((it) => (
                  <div key={it.id} className="border border-border rounded-xl p-3 flex items-center gap-3 hover:bg-secondary/40 transition">
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold truncate">{it.name}</div>
                      <div className="text-[11px] text-muted-foreground mt-0.5 flex items-center gap-2 flex-wrap">
                        <span>{CATEGORY_AR[it.category]}</span>
                        {it.brand && <span>• {it.brand}</span>}
                        <Pill tone={it.quality === "ممتازة" ? "gold" : it.quality === "عالية" ? "success" : "muted"}>{it.quality}</Pill>
                      </div>
                      <div className="text-sm font-bold num mt-1">{fmtSAR(it.avgPrice)} / {it.unit}</div>
                    </div>
                    <button
                      onClick={() => addFromCatalog(it)}
                      className="size-8 rounded-lg bg-gold-gradient text-[color:var(--gold-foreground)] grid place-items-center shadow-elegant shrink-0"
                      aria-label="إضافة"
                    >
                      <Plus className="size-4" />
                    </button>
                  </div>
                ))}
                {filteredCatalog.length === 0 && (
                  <div className="col-span-full text-center text-sm text-muted-foreground py-8">لا توجد نتائج</div>
                )}
              </div>
            </div>
          )}

          <div className="bg-card border border-border rounded-2xl shadow-card overflow-x-auto">
            <table className="w-full text-sm min-w-[820px]">
              <thead>
                <tr className="bg-secondary/60 text-secondary-foreground text-xs">
                  <th className="text-start font-semibold px-3 py-3">البند</th>
                  <th className="text-start font-semibold px-3 py-3">النوع</th>
                  <th className="text-start font-semibold px-3 py-3">الوحدة</th>
                  <th className="text-end font-semibold px-3 py-3">الكمية/مستفيد</th>
                  <th className="text-end font-semibold px-3 py-3">سعر الوحدة</th>
                  <th className="text-end font-semibold px-3 py-3">إجمالي/مستفيد</th>
                  <th className="text-end font-semibold px-3 py-3">إجمالي المشروع</th>
                  <th className="px-2 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const perCase = r.qty * r.unitCost;
                  return (
                    <tr key={r.id} className="border-t border-border">
                      <td className="px-3 py-2">
                        <input className="input-base" value={r.name} onChange={(e) => updateRow(r.id, { name: e.target.value })} />
                      </td>
                      <td className="px-3 py-2">
                        <select
                          className="input-base w-32"
                          value={r.kind}
                          onChange={(e) => updateRow(r.id, { kind: e.target.value as Kind })}
                        >
                          {(Object.keys(KIND_AR) as Kind[]).map((k) => (
                            <option key={k} value={k}>{KIND_AR[k]}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-3 py-2">
                        <input className="input-base w-24" value={r.unit} onChange={(e) => updateRow(r.id, { unit: e.target.value })} />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="number" min={0} step={0.5}
                          className="input-base w-24 text-end num"
                          value={r.qty}
                          onChange={(e) => updateRow(r.id, { qty: Number(e.target.value) || 0 })}
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="number" min={0} step={1}
                          className="input-base w-28 text-end num"
                          value={r.unitCost}
                          onChange={(e) => updateRow(r.id, { unitCost: Number(e.target.value) || 0 })}
                        />
                      </td>
                      <td className="px-3 py-2 text-end num font-bold">{fmtSAR(perCase)}</td>
                      <td className="px-3 py-2 text-end num text-muted-foreground">{fmtSAR(perCase * beneficiaries)}</td>
                      <td className="px-2 py-2">
                        <button onClick={() => removeRow(r.id)} className="size-8 rounded-lg text-destructive hover:bg-destructive/10 grid place-items-center">
                          <Trash2 className="size-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {rows.length === 0 && (
                  <tr><td colSpan={8} className="text-center text-sm text-muted-foreground py-8">لا توجد بنود — اختر تخصصاً أو أضف بنداً</td></tr>
                )}
              </tbody>
              <tfoot>
                {(Object.keys(KIND_AR) as Kind[]).map((k) => (
                  perCaseByKind[k] > 0 && (
                    <tr key={k} className="bg-secondary/40 border-t border-border">
                      <td className="px-3 py-2 font-semibold" colSpan={5}>
                        <span className="inline-flex items-center gap-2">
                          <Pill tone={KIND_TONE[k]}>{KIND_AR[k]}</Pill>
                          إجمالي
                        </span>
                      </td>
                      <td className="px-3 py-2 text-end font-bold num">{fmtSAR(perCaseByKind[k])}</td>
                      <td className="px-3 py-2 text-end num text-muted-foreground">{fmtSAR(perCaseByKind[k] * beneficiaries)}</td>
                      <td></td>
                    </tr>
                  )
                ))}
                <tr className="bg-navy-gradient text-white">
                  <td className="px-3 py-3 font-bold" colSpan={5}>تكلفة المستفيد الواحد • إجمالي المشروع</td>
                  <td className="px-3 py-3 text-end font-display font-extrabold text-lg num">{fmtSAR(costPerBeneficiary)}</td>
                  <td className="px-3 py-3 text-end font-display font-extrabold text-lg num">{fmtSAR(totalCost)}</td>
                  <td></td>
                </tr>
              </tfoot>
            </table>
          </div>
        </Section>
      </div>

      <style>{`
        .input-base {
          width: 100%;
          padding: 0.5rem 0.75rem;
          border-radius: 0.5rem;
          border: 1px solid var(--border);
          background: var(--background);
          color: var(--foreground);
          font-size: 0.875rem;
          outline: none;
          transition: border-color .15s, box-shadow .15s;
        }
        .input-base:focus {
          border-color: var(--medical);
          box-shadow: 0 0 0 3px color-mix(in oklab, var(--medical) 20%, transparent);
        }
      `}</style>
    </AppShell>
  );
}
