import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Shield, Mail, Lock, User as UserIcon, Building2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "تسجيل الدخول | منظومة التكلفة الجراحية" },
      { name: "description", content: "تسجيل الدخول أو إنشاء حساب جديد." },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [department, setDepartment] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/admin" });
    });
  }, [navigate]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null); setInfo(null); setLoading(true);
    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        navigate({ to: "/admin" });
      } else {
        const { error } = await supabase.auth.signUp({
          email, password,
          options: {
            emailRedirectTo: `${window.location.origin}/admin`,
            data: { full_name: fullName, department },
          },
        });
        if (error) throw error;
        setInfo("تم إنشاء الحساب بنجاح. تحقق من بريدك لتأكيد الحساب ثم سجّل الدخول.");
        setMode("login");
      }
    } catch (err: any) {
      const msg = String(err?.message ?? err);
      if (msg.includes("Invalid login")) setError("بيانات الدخول غير صحيحة.");
      else if (msg.includes("already registered")) setError("البريد مسجل مسبقاً.");
      else setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div dir="rtl" className="min-h-screen grid place-items-center bg-background p-4">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-6">
          <div className="size-14 rounded-2xl bg-navy-gradient grid place-items-center text-white shadow-elegant">
            <Shield className="size-7" />
          </div>
          <h1 className="font-display text-2xl font-bold mt-4">منظومة التكلفة الجراحية</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {mode === "login" ? "سجّل الدخول للمتابعة" : "أنشئ حساباً جديداً"}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-elegant">
          <div className="flex gap-2 p-1 rounded-lg bg-muted mb-5">
            {(["login", "signup"] as const).map((m) => (
              <button key={m} type="button" onClick={() => { setMode(m); setError(null); setInfo(null); }}
                className={`flex-1 h-9 rounded-md text-sm font-medium transition ${mode === m ? "bg-card shadow text-foreground" : "text-muted-foreground"}`}>
                {m === "login" ? "دخول" : "تسجيل جديد"}
              </button>
            ))}
          </div>

          <form onSubmit={onSubmit} className="space-y-3">
            {mode === "signup" && (
              <>
                <InputRow icon={<UserIcon className="size-4" />} placeholder="الاسم الكامل"
                  value={fullName} onChange={setFullName} required />
                <InputRow icon={<Building2 className="size-4" />} placeholder="القسم (اختياري)"
                  value={department} onChange={setDepartment} />
              </>
            )}
            <InputRow icon={<Mail className="size-4" />} type="email" placeholder="البريد الإلكتروني"
              value={email} onChange={setEmail} required />
            <InputRow icon={<Lock className="size-4" />} type="password" placeholder="كلمة المرور (٦ أحرف أو أكثر)"
              value={password} onChange={setPassword} required minLength={6} />

            {error && <div className="text-sm text-destructive bg-destructive/10 border border-destructive/30 rounded-lg p-2.5">{error}</div>}
            {info && <div className="text-sm text-success bg-success/10 border border-success/30 rounded-lg p-2.5">{info}</div>}

            <button type="submit" disabled={loading}
              className="w-full h-11 rounded-lg bg-gold-gradient text-[color:var(--gold-foreground)] font-semibold shadow-elegant disabled:opacity-60">
              {loading ? "جارٍ التنفيذ..." : mode === "login" ? "تسجيل الدخول" : "إنشاء الحساب"}
            </button>
          </form>

          <p className="text-xs text-muted-foreground text-center mt-4">
            أول مستخدم يسجّل في النظام يصبح مديراً عاماً تلقائياً.
          </p>
        </div>

        <div className="text-center mt-4">
          <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">العودة للرئيسية</Link>
        </div>
      </div>
    </div>
  );
}

function InputRow({ icon, value, onChange, ...rest }: {
  icon: React.ReactNode; value: string; onChange: (v: string) => void;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">) {
  return (
    <div className="relative">
      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">{icon}</span>
      <input {...rest} value={value} onChange={(e) => onChange(e.target.value)}
        className="w-full h-11 rounded-lg border border-border bg-background pr-10 pl-3 text-sm outline-none focus:border-primary" />
    </div>
  );
}
