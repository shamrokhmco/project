export type CostItem = {
  name: string;
  qty: number;
  unit: string;
  unitCost: number; // SAR
  type: "consumable" | "reusable" | "device" | "sterilization" | "or" | "staff";
};

export type Specialty = {
  id: string;
  name: string; // Arabic
  nameEn: string;
  icon: string; // emoji
  avgDurationMin: number;
  monthlyBeneficiaries: number;
  items: CostItem[];
};

const c = (name: string, qty: number, unit: string, unitCost: number): CostItem => ({ name, qty, unit, unitCost, type: "consumable" });
const r = (name: string, qty: number, unit: string, unitCost: number): CostItem => ({ name, qty, unit, unitCost, type: "reusable" });
const d = (name: string, qty: number, unit: string, unitCost: number): CostItem => ({ name, qty, unit, unitCost, type: "device" });
const s = (qty: number, unitCost: number): CostItem => ({ name: "تعقيم الأدوات", qty, unit: "دورة", unitCost, type: "sterilization" });
const or = (qty: number, unitCost: number): CostItem => ({ name: "إيجار غرفة العمليات", qty, unit: "ساعة", unitCost, type: "or" });
const st = (qty: number, unitCost: number): CostItem => ({ name: "تخصيص الفريق الجراحي", qty, unit: "ساعة", unitCost, type: "staff" });

export const SPECIALTIES: Specialty[] = [
  {
    id: "neuro",
    name: "جراحة المخ والأعصاب",
    nameEn: "Neurosurgery",
    icon: "🧠",
    avgDurationMin: 240,
    monthlyBeneficiaries: 18,
    items: [
      c("خيوط جراحية دقيقة", 6, "علبة", 95),
      c("شفرات حادة عالية الدقة", 8, "قطعة", 120),
      c("مادة إيقاف النزيف", 2, "قطعة", 480),
      c("شاش معقم", 20, "قطعة", 12),
      c("قفازات جراحية", 8, "زوج", 18),
      c("ستائر معقمة كاملة", 1, "طقم", 320),
      d("مجهر جراحي", 4, "ساعة", 380),
      d("نظام الملاحة الجراحية", 4, "ساعة", 420),
      d("نظام التفريز العصبي", 4, "ساعة", 260),
      r("طقم جراحة الأعصاب", 1, "طقم", 180),
      s(1, 220),
      or(4, 480),
      st(4, 620),
    ],
  },
  {
    id: "general",
    name: "الجراحة العامة",
    nameEn: "General Surgery",
    icon: "🩺",
    avgDurationMin: 120,
    monthlyBeneficiaries: 60,
    items: [
      c("خيوط جراحية", 5, "علبة", 60),
      c("شبكة فتق", 1, "قطعة", 420),
      c("ستائر معقمة", 1, "طقم", 180),
      c("قفازات جراحية", 6, "زوج", 18),
      c("طقم جراحة استهلاكي", 1, "طقم", 240),
      d("جهاز كي كهربائي", 2, "ساعة", 140),
      r("طقم جراحة عامة", 1, "طقم", 90),
      s(1, 180),
      or(2, 420),
      st(2, 540),
    ],
  },
  {
    id: "ortho",
    name: "جراحة العظام",
    nameEn: "Orthopedic Surgery",
    icon: "🦴",
    avgDurationMin: 150,
    monthlyBeneficiaries: 40,
    items: [
      c("شرائح ومسامير تثبيت", 1, "طقم", 1850),
      c("طعوم عظمية", 1, "وحدة", 720),
      c("خيوط جراحية", 4, "علبة", 60),
      c("ستائر معقمة", 1, "طقم", 220),
      c("قفازات", 8, "زوج", 18),
      d("نظام دريل عظام", 3, "ساعة", 280),
      d("جهاز أشعة C-Arm", 1, "إجراء", 380),
      r("طقم تثبيت داخلي", 1, "طقم", 220),
      s(1, 200),
      or(2.5, 440),
      st(2.5, 580),
    ],
  },
  {
    id: "ent",
    name: "جراحة الأنف والأذن والحنجرة",
    nameEn: "ENT Surgery",
    icon: "👂",
    avgDurationMin: 90,
    monthlyBeneficiaries: 55,
    items: [
      c("بوريات دوارة", 3, "قطعة", 140),
      c("خيوط جراحية", 3, "علبة", 55),
      c("شاش وتعبئة أنفية", 6, "قطعة", 22),
      c("ستائر معقمة", 1, "طقم", 160),
      c("قفازات", 4, "زوج", 18),
      d("نظام منظار FESS", 1.5, "ساعة", 320),
      d("جهاز شفط جراحي", 1.5, "ساعة", 110),
      r("طقم منظار الجيوب", 1, "طقم", 160),
      s(1, 170),
      or(1.5, 400),
      st(1.5, 500),
    ],
  },
  {
    id: "ophth",
    name: "طب وجراحة العيون",
    nameEn: "Ophthalmology",
    icon: "👁️",
    avgDurationMin: 30,
    monthlyBeneficiaries: 180,
    items: [
      c("عدسة داخل العين IOL", 1, "قطعة", 380),
      c("مواد لزجة بصرية", 1, "قطعة", 220),
      c("شفرات Phaco", 1, "قطعة", 90),
      c("قطرات معقمة", 3, "زجاجة", 35),
      c("ستائر عيون", 1, "طقم", 90),
      d("جهاز فاكو", 0.5, "ساعة", 480),
      d("مجهر جراحة العيون", 0.5, "ساعة", 260),
      r("طقم جراحة عيون دقيق", 1, "طقم", 70),
      s(1, 120),
      or(0.5, 360),
      st(0.5, 460),
    ],
  },
  {
    id: "uro",
    name: "جراحة المسالك البولية",
    nameEn: "Urology",
    icon: "💧",
    avgDurationMin: 90,
    monthlyBeneficiaries: 45,
    items: [
      c("قسطرة بولية", 2, "قطعة", 65),
      c("سلة استخراج الحصى", 1, "قطعة", 520),
      c("خيوط جراحية", 3, "علبة", 60),
      c("ستائر معقمة", 1, "طقم", 170),
      c("قفازات", 5, "زوج", 18),
      d("منظار مسالك", 1.5, "ساعة", 290),
      d("جهاز تفتيت الحصى", 1, "إجراء", 380),
      r("طقم مناظير المسالك", 1, "طقم", 140),
      s(1, 160),
      or(1.5, 400),
      st(1.5, 500),
    ],
  },
  {
    id: "plastic",
    name: "الجراحة التجميلية والترميمية",
    nameEn: "Plastic Surgery",
    icon: "✨",
    avgDurationMin: 120,
    monthlyBeneficiaries: 25,
    items: [
      c("خيوط جراحية تجميلية", 8, "علبة", 85),
      c("طعوم جلدية", 1, "وحدة", 540),
      c("ضمادات سيليكون", 4, "قطعة", 95),
      c("ستائر معقمة", 1, "طقم", 200),
      c("قفازات", 6, "زوج", 18),
      d("جهاز كي ثنائي القطب", 2, "ساعة", 160),
      r("طقم جراحة تجميلية دقيق", 1, "طقم", 150),
      s(1, 180),
      or(2, 420),
      st(2, 540),
    ],
  },
  {
    id: "pediatric",
    name: "جراحة الأطفال",
    nameEn: "Pediatric Surgery",
    icon: "🧒",
    avgDurationMin: 90,
    monthlyBeneficiaries: 35,
    items: [
      c("خيوط جراحية دقيقة", 4, "علبة", 75),
      c("شبكة فتق أطفال", 1, "قطعة", 320),
      c("ستائر معقمة صغيرة", 1, "طقم", 160),
      c("قفازات", 5, "زوج", 18),
      c("أدوات تخدير أطفال", 1, "طقم", 180),
      d("جهاز كي كهربائي", 1.5, "ساعة", 140),
      r("طقم جراحة أطفال", 1, "طقم", 120),
      s(1, 170),
      or(1.5, 420),
      st(1.5, 560),
    ],
  },
  {
    id: "gyn",
    name: "جراحة النساء والولادة",
    nameEn: "Gynecology",
    icon: "🌸",
    avgDurationMin: 90,
    monthlyBeneficiaries: 50,
    items: [
      c("خيوط جراحية", 4, "علبة", 60),
      c("طقم مناظير استهلاكي", 1, "طقم", 480),
      c("ستائر معقمة", 1, "طقم", 180),
      c("قفازات", 5, "زوج", 18),
      d("برج تنظير البطن", 1.5, "ساعة", 360),
      r("طقم جراحة نسائية", 1, "طقم", 140),
      s(1, 180),
      or(1.5, 420),
      st(1.5, 540),
    ],
  },
  {
    id: "cardiac",
    name: "جراحة القلب",
    nameEn: "Cardiac Surgery",
    icon: "❤️",
    avgDurationMin: 300,
    monthlyBeneficiaries: 8,
    items: [
      c("صمام قلب صناعي", 1, "قطعة", 9800),
      c("طعوم وعائية", 2, "قطعة", 1200),
      c("خيوط قلبية دقيقة", 10, "علبة", 140),
      c("ستائر معقمة كاملة", 1, "طقم", 380),
      c("قفازات", 10, "زوج", 20),
      d("جهاز القلب والرئة الصناعي", 5, "ساعة", 980),
      d("جهاز ECMO", 5, "ساعة", 720),
      d("مجهر جراحة القلب", 5, "ساعة", 320),
      r("طقم جراحة القلب", 1, "طقم", 380),
      s(1, 280),
      or(5, 620),
      st(5, 820),
    ],
  },
];

export const totalForItem = (i: CostItem) => i.qty * i.unitCost;
export const totalForSpecialty = (sp: Specialty) =>
  sp.items.reduce((sum, i) => sum + totalForItem(i), 0);

export const groupSum = (sp: Specialty, type: CostItem["type"]) =>
  sp.items.filter((i) => i.type === type).reduce((sum, i) => sum + totalForItem(i), 0);

export const CATEGORY_LABELS: Record<CostItem["type"], string> = {
  consumable: "المستهلكات",
  reusable: "الأدوات القابلة لإعادة الاستخدام",
  device: "تشغيل الأجهزة",
  sterilization: "التعقيم",
  or: "غرفة العمليات",
  staff: "الفريق الجراحي",
};

export const fmtSAR = (n: number) =>
  new Intl.NumberFormat("ar-SA", { maximumFractionDigits: 0 }).format(Math.round(n)) + " ر.س";

export const fmtNum = (n: number) =>
  new Intl.NumberFormat("ar-SA", { maximumFractionDigits: 0 }).format(Math.round(n));
