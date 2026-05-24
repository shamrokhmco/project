import { createFileRoute, Navigate, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import {
  Shield, Users, UserPlus, Trash2, Search, Pencil, Settings,
  Database, Activity, Lock, CheckCircle2, XCircle, Crown, LogOut, Loader2,
} from "lucide-react";
import { useAuth, type AppRole } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import {
  listUsers, updateUserRole, updateUserStatus, updateUserProfile,
  deleteUser, createUser,
} from "@/lib/admin.functions";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "لوحة تحكم المسؤول — منظومة التكلفة الجراحية" },
      { name: "description", content: "إدارة المستخدمين والصلاحيات والإعدادات العامة للنظام." },
    ],
  }),
  component: AdminPage,
});

const ROLE_AR: Record<AppRole, string> = {
  super_admin: "مدير عام", admin: "مشرف", editor: "محرر", viewer: "مشاهد",
};
const ROLE_COLORS: Record<AppRole, string> = {
  super_admin: "bg-[color:var(--gold)]/15 text-[color:var(--gold)] border-[color:var(--gold)]/30",
  admin: "bg-primary/15 text-primary border-primary/30",
  editor: "bg-success/15 text-success border-success/30",
  viewer: "bg-muted text-muted-foreground border-border",
};
const DEPARTMENTS = ["الإدارة التنفيذية", "المالية", "العمليات الجراحية", "تقنية المعلومات", "الموارد البشرية", "التسويق"];

type UserRow = {
  id: string; full_name: string; email: string; department: string;
  status: string; created_at: string; roles: string[];
};

function AdminPage() {
  const { loading, user, isAdmin, isSuperAdmin } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }
  if (!user) return <Navigate to="/auth" />;
  if (!isAdmin) return <NotAuthorized />;

  return <AdminContent isSuperAdmin={isSuperAdmin} currentUserId={user.id} />;
}

function NotAuthorized() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen grid place-items-center p-4">
      <div className="max-w-sm text-center bg-card border border-border rounded-2xl p-6">
        <Lock className="size-10 text-destructive mx-auto" />
        <h2 className="font-display text-lg font-bold mt-3">الوصول مرفوض</h2>
        <p className="text-sm text-muted-foreground mt-1">لا تملك صلاحية الوصول إلى لوحة المسؤول.</p>
        <button onClick={() => navigate({ to: "/" })}
          className="mt-4 h-10 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-semibold">
          العودة للرئيسية
        </button>
      </div>
    </div>
  );
}

function AdminContent({ isSuperAdmin, currentUserId }: { isSuperAdmin: boolean; currentUserId: string }) {
  const qc = useQueryClient();
  const list = useServerFn(listUsers);
  const upRole = useServerFn(updateUserRole);
  const upStatus = useServerFn(updateUserStatus);
  const upProfile = useServerFn(updateUserProfile);
  const del = useServerFn(deleteUser);
  const create = useServerFn(createUser);

  const { data: users = [], isLoading, error } = useQuery({
    queryKey: ["admin", "users"],
    queryFn: () => list({}),
  });

  const invalidate = () => qc.invalidateQueries({ queryKey: ["admin", "users"] });

  const mRole = useMutation({
    mutationFn: (v: { userId: string; role: AppRole }) => upRole({ data: v }),
    onSuccess: invalidate,
  });
  const mStatus = useMutation({
    mutationFn: (v: { userId: string; status: "active" | "suspended" }) => upStatus({ data: v }),
    onSuccess: invalidate,
  });
  const mProfile = useMutation({
    mutationFn: (v: { userId: string; full_name: string; department: string }) =>
      upProfile({ data: v }),
    onSuccess: invalidate,
  });
  const mDelete = useMutation({
    mutationFn: (userId: string) => del({ data: { userId } }),
    onSuccess: invalidate,
  });
  const mCreate = useMutation({
    mutationFn: (v: { email: string; password: string; full_name: string; department: string; role: AppRole }) =>
      create({ data: v }),
    onSuccess: invalidate,
  });

  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<AppRole | "all">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "suspended">("all");
  const [editing, setEditing] = useState<UserRow | null>(null);
  const [showNew, setShowNew] = useState(false);

  const filtered = useMemo(() => {
    return (users as UserRow[]).filter((u) => {
      const primary = (u.roles[0] ?? "viewer") as AppRole;
      if (roleFilter !== "all" && primary !== roleFilter) return false;
      if (statusFilter !== "all" && u.status !== statusFilter) return false;
      if (query) {
        const q = query.toLowerCase();
        return u.full_name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.department.toLowerCase().includes(q);
      }
      return true;
    });
  }, [users, query, roleFilter, statusFilter]);

  const stats = useMemo(() => ({
    total: users.length,
    active: (users as UserRow[]).filter((u) => u.status === "active").length,
    admins: (users as UserRow[]).filter((u) => u.roles.includes("super_admin") || u.roles.includes("admin")).length,
    suspended: (users as UserRow[]).filter((u) => u.status === "suspended").length,
  }), [users]);

  async function handleLogout() {
    await supabase.auth.signOut();
    window.location.href = "/auth";
  }

  return (
    <div className="space-y-6 p-4 md:p-8 max-w-7xl mx-auto" dir="rtl">
      {/* Hero */}
      <div className="rounded-2xl border border-border bg-gradient-to-l from-primary/10 via-card to-card p-5 md:p-7">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-start gap-4">
            <div className="size-12 rounded-xl bg-navy-gradient grid place-items-center text-white shadow-elegant">
              <Shield className="size-6" />
            </div>
            <div>
              <h2 className="font-display text-xl md:text-2xl font-bold">لوحة تحكم المسؤول</h2>
              <p className="text-sm text-muted-foreground mt-1 max-w-xl">
                إدارة كاملة للمستخدمين، الأدوار، الصلاحيات، وإعدادات النظام.
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setShowNew(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-gold-gradient text-[color:var(--gold-foreground)] font-semibold shadow-elegant hover:opacity-95">
              <UserPlus className="size-4" /> إضافة مستخدم
            </button>
            <button onClick={handleLogout}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-border hover:bg-muted text-sm">
              <LogOut className="size-4" /> خروج
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <StatCard label="إجمالي المستخدمين" value={stats.total} icon={<Users className="size-5" />} />
        <StatCard label="نشطون" value={stats.active} icon={<Activity className="size-5" />} tone="success" />
        <StatCard label="المشرفون" value={stats.admins} icon={<Crown className="size-5" />} tone="gold" />
        <StatCard label="موقوفون" value={stats.suspended} icon={<Lock className="size-5" />} tone="danger" />
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-border bg-card p-3 md:p-4 flex flex-wrap gap-2 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="size-4 absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="بحث بالاسم، البريد، أو القسم..."
            className="w-full h-10 rounded-lg border border-border bg-background pr-9 pl-3 text-sm outline-none focus:border-primary" />
        </div>
        <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value as AppRole | "all")}
          className="h-10 rounded-lg border border-border bg-background px-3 text-sm">
          <option value="all">كل الأدوار</option>
          {(Object.keys(ROLE_AR) as AppRole[]).map((r) => <option key={r} value={r}>{ROLE_AR[r]}</option>)}
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as any)}
          className="h-10 rounded-lg border border-border bg-background px-3 text-sm">
          <option value="all">كل الحالات</option>
          <option value="active">نشط</option>
          <option value="suspended">موقوف</option>
        </select>
      </div>

      {/* Users table */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="px-4 md:px-5 py-3 border-b border-border flex items-center justify-between">
          <div className="font-semibold">المستخدمون ({filtered.length})</div>
          {isLoading && <Loader2 className="size-4 animate-spin text-muted-foreground" />}
        </div>
        {error && <div className="p-4 text-sm text-destructive">{String((error as Error).message)}</div>}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-muted-foreground">
              <tr className="text-right">
                <th className="px-4 py-3 font-medium">المستخدم</th>
                <th className="px-4 py-3 font-medium">القسم</th>
                <th className="px-4 py-3 font-medium">الدور</th>
                <th className="px-4 py-3 font-medium">الحالة</th>
                <th className="px-4 py-3 font-medium text-left">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {(filtered as UserRow[]).map((u) => {
                const primary = (u.roles[0] ?? "viewer") as AppRole;
                return (
                  <tr key={u.id} className="border-t border-border hover:bg-muted/20">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="size-9 rounded-full bg-navy-gradient grid place-items-center text-white text-xs font-semibold">
                          {(u.full_name || u.email).slice(0, 2)}
                        </div>
                        <div className="min-w-0">
                          <div className="font-medium truncate">{u.full_name || "—"}</div>
                          <div className="text-xs text-muted-foreground truncate">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{u.department || "—"}</td>
                    <td className="px-4 py-3">
                      <select
                        value={primary}
                        disabled={!isSuperAdmin}
                        onChange={(e) => mRole.mutate({ userId: u.id, role: e.target.value as AppRole })}
                        className={`px-2 py-1 rounded-md text-xs border outline-none ${ROLE_COLORS[primary]}`}
                      >
                        {(Object.keys(ROLE_AR) as AppRole[]).map((r) => (
                          <option key={r} value={r}>{ROLE_AR[r]}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      {u.status === "active" ? (
                        <span className="inline-flex items-center gap-1 text-xs text-success">
                          <CheckCircle2 className="size-3.5" /> نشط
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs text-destructive">
                          <XCircle className="size-3.5" /> موقوف
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 justify-end">
                        <button onClick={() => setEditing(u)} title="تعديل"
                          className="size-8 rounded-md border border-border hover:bg-muted grid place-items-center">
                          <Pencil className="size-3.5" />
                        </button>
                        <button
                          onClick={() => mStatus.mutate({ userId: u.id, status: u.status === "active" ? "suspended" : "active" })}
                          title="تبديل الحالة"
                          className="size-8 rounded-md border border-border hover:bg-muted grid place-items-center">
                          <Lock className="size-3.5" />
                        </button>
                        {isSuperAdmin && u.id !== currentUserId && (
                          <button
                            onClick={() => { if (confirm(`حذف ${u.email}؟`)) mDelete.mutate(u.id); }}
                            title="حذف"
                            className="size-8 rounded-md border border-destructive/30 text-destructive hover:bg-destructive/10 grid place-items-center">
                            <Trash2 className="size-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && !isLoading && (
                <tr><td colSpan={5} className="px-4 py-10 text-center text-muted-foreground">لا توجد نتائج</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Permissions matrix */}
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="flex items-center gap-2 mb-4">
          <Shield className="size-5 text-primary" />
          <h3 className="font-display text-lg font-bold">مصفوفة الصلاحيات</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-muted-foreground">
              <tr className="text-right border-b border-border">
                <th className="py-2 font-medium">الصلاحية</th>
                {(Object.keys(ROLE_AR) as AppRole[]).map((r) => (
                  <th key={r} className="py-2 font-medium text-center">{ROLE_AR[r]}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                { name: "عرض البيانات", perms: [true, true, true, true] },
                { name: "تعديل البنود والأسعار", perms: [true, true, true, false] },
                { name: "إدارة الأجهزة والأصول", perms: [true, true, true, false] },
                { name: "إدارة الحملات", perms: [true, true, false, false] },
                { name: "إدارة المستخدمين", perms: [true, true, false, false] },
                { name: "تعيين الأدوار", perms: [true, false, false, false] },
                { name: "حذف المستخدمين", perms: [true, false, false, false] },
              ].map((row) => (
                <tr key={row.name} className="border-b border-border/60">
                  <td className="py-2.5">{row.name}</td>
                  {row.perms.map((ok, i) => (
                    <td key={i} className="py-2.5 text-center">
                      {ok ? <CheckCircle2 className="size-4 text-success inline" /> : <XCircle className="size-4 text-muted-foreground/40 inline" />}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* System info */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Settings className="size-5 text-primary" />
            <h3 className="font-display text-lg font-bold">معلومات النظام</h3>
          </div>
          <div className="space-y-2.5 text-sm">
            <StatRow label="مستخدمون مسجّلون" value={`${users.length} مستخدم`} />
            <StatRow label="قاعدة البنود" value="10,286 بند" />
            <StatRow label="حالة قاعدة البيانات" value="تعمل بشكل طبيعي" />
            <StatRow label="نسخ احتياطية تلقائية" value="مفعّلة" />
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Database className="size-5 text-primary" />
            <h3 className="font-display text-lg font-bold">حسابك</h3>
          </div>
          <div className="space-y-2.5 text-sm">
            <StatRow label="المعرّف" value={currentUserId.slice(0, 8) + "..."} />
            <StatRow label="نوع الحساب" value={isSuperAdmin ? "مدير عام" : "مشرف"} />
          </div>
        </div>
      </div>

      {(editing || showNew) && (
        <UserModal
          initial={editing ?? undefined}
          isSuperAdmin={isSuperAdmin}
          onClose={() => { setEditing(null); setShowNew(false); }}
          onSubmit={async (form) => {
            if (editing) {
              await mProfile.mutateAsync({ userId: editing.id, full_name: form.full_name, department: form.department });
              if (isSuperAdmin && form.role !== (editing.roles[0] ?? "viewer")) {
                await mRole.mutateAsync({ userId: editing.id, role: form.role });
              }
            } else {
              await mCreate.mutateAsync({
                email: form.email, password: form.password,
                full_name: form.full_name, department: form.department, role: form.role,
              });
            }
            setEditing(null); setShowNew(false);
          }}
        />
      )}
    </div>
  );
}

function StatCard({ label, value, icon, tone = "default" }: {
  label: string; value: number; icon: React.ReactNode;
  tone?: "default" | "success" | "gold" | "danger";
}) {
  const colors = {
    default: "text-primary bg-primary/10",
    success: "text-success bg-success/10",
    gold: "text-[color:var(--gold)] bg-[color:var(--gold)]/10",
    danger: "text-destructive bg-destructive/10",
  };
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-center justify-between">
        <div className="text-xs text-muted-foreground">{label}</div>
        <div className={`size-9 rounded-lg grid place-items-center ${colors[tone]}`}>{icon}</div>
      </div>
      <div className="font-display text-2xl font-bold mt-2 num">{value.toLocaleString("ar-SA")}</div>
    </div>
  );
}

function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-border/60 last:border-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}

function UserModal({ initial, isSuperAdmin, onClose, onSubmit }: {
  initial?: UserRow; isSuperAdmin: boolean;
  onClose: () => void;
  onSubmit: (form: { email: string; password: string; full_name: string; department: string; role: AppRole }) => Promise<void>;
}) {
  const [form, setForm] = useState({
    email: initial?.email ?? "",
    password: "",
    full_name: initial?.full_name ?? "",
    department: initial?.department ?? DEPARTMENTS[0],
    role: ((initial?.roles[0] ?? "viewer") as AppRole),
  });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function submit() {
    setBusy(true); setErr(null);
    try { await onSubmit(form); }
    catch (e: any) { setErr(String(e?.message ?? e)); }
    finally { setBusy(false); }
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4 bg-black/60" onClick={onClose}>
      <div className="bg-card border border-border rounded-2xl w-full max-w-lg p-5 md:p-6 shadow-elegant" onClick={(e) => e.stopPropagation()}>
        <h3 className="font-display text-lg font-bold mb-4">
          {initial ? "تعديل مستخدم" : "إضافة مستخدم جديد"}
        </h3>
        <div className="space-y-3">
          <Field label="الاسم الكامل">
            <input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              className="w-full h-10 rounded-lg border border-border bg-background px-3 text-sm" />
          </Field>
          <Field label="البريد الإلكتروني">
            <input type="email" disabled={!!initial} value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full h-10 rounded-lg border border-border bg-background px-3 text-sm disabled:opacity-60" />
          </Field>
          {!initial && (
            <Field label="كلمة المرور المبدئية">
              <input type="password" value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full h-10 rounded-lg border border-border bg-background px-3 text-sm" />
            </Field>
          )}
          <div className="grid grid-cols-2 gap-3">
            <Field label="القسم">
              <input value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}
                list="dept-list"
                className="w-full h-10 rounded-lg border border-border bg-background px-3 text-sm" />
              <datalist id="dept-list">
                {DEPARTMENTS.map((d) => <option key={d} value={d} />)}
              </datalist>
            </Field>
            <Field label="الدور">
              <select value={form.role} disabled={!isSuperAdmin && !!initial}
                onChange={(e) => setForm({ ...form, role: e.target.value as AppRole })}
                className="w-full h-10 rounded-lg border border-border bg-background px-3 text-sm disabled:opacity-60">
                {(Object.keys(ROLE_AR) as AppRole[]).map((r) => <option key={r} value={r}>{ROLE_AR[r]}</option>)}
              </select>
            </Field>
          </div>
        </div>
        {err && <div className="mt-3 text-sm text-destructive bg-destructive/10 border border-destructive/30 rounded-lg p-2.5">{err}</div>}
        <div className="flex justify-end gap-2 mt-5">
          <button onClick={onClose} className="px-4 h-10 rounded-lg border border-border text-sm">إلغاء</button>
          <button onClick={submit} disabled={busy}
            className="px-4 h-10 rounded-lg bg-primary text-primary-foreground text-sm font-semibold disabled:opacity-60">
            {busy ? "جارٍ الحفظ..." : "حفظ"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-xs text-muted-foreground mb-1.5">{label}</span>
      {children}
    </label>
  );
}
