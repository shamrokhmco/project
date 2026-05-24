import { Link, Outlet, useLocation, useNavigate } from "@tanstack/react-router";
import { LayoutDashboard, Stethoscope, Users, Cpu, CalendarRange, HeartHandshake, Menu, X, Calculator, Eye, Shield, LogIn, LogOut } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

const NAV = [
  { to: "/", label: "اللوحة التنفيذية", icon: LayoutDashboard },
  { to: "/admin", label: "لوحة تحكم المسؤول", icon: Shield },
  { to: "/calculator", label: "حاسبة التكلفة التفاعلية", icon: Calculator },
  { to: "/specialties", label: "جداول التكاليف الجراحية", icon: Stethoscope },
  { to: "/analytics", label: "تحليلات المستفيدين", icon: Users },
  { to: "/visitors", label: "زوار الموقع", icon: Eye },
  { to: "/devices", label: "إدارة الأجهزة والأصول", icon: Cpu },
  { to: "/campaigns", label: "تخطيط الحملات", icon: CalendarRange },
  { to: "/impact", label: "مركز أثر التبرعات", icon: HeartHandshake },
] as const;

function SidebarContent({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <>
      <div className="px-6 py-6 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="size-11 rounded-xl bg-gold-gradient grid place-items-center text-[color:var(--gold-foreground)] font-bold text-lg shadow-elegant">
            ج
          </div>
          <div>
            <div className="font-display text-base font-bold leading-tight">منظومة التكلفة الجراحية</div>
            <div className="text-[11px] text-sidebar-foreground/60 mt-0.5">Surgical Operational Intelligence</div>
          </div>
        </div>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV.map(({ to, label, icon: Icon }) => {
          const active = pathname === to;
          return (
            <Link
              key={to}
              to={to}
              onClick={onNavigate}
              className={[
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors",
                active
                  ? "bg-sidebar-accent text-white border border-sidebar-border shadow-elegant"
                  : "text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-white",
              ].join(" ")}
            >
              <Icon className="size-4 shrink-0" />
              <span className="font-medium">{label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="p-4 m-3 rounded-xl bg-sidebar-accent/60 border border-sidebar-border">
        <div className="text-xs text-sidebar-foreground/70">جمعية الرعاية الجراحية</div>
        <div className="text-sm font-semibold mt-1">حملة الموسم • 2026</div>
        <div className="mt-3 h-1.5 rounded-full bg-sidebar-border overflow-hidden">
          <div className="h-full w-[68%] bg-gold-gradient" />
        </div>
        <div className="flex justify-between text-[11px] mt-1.5 text-sidebar-foreground/70 num">
          <span>68%</span>
          <span>من السعة المخططة</span>
        </div>
      </div>
    </>
  );
}

export function AppShell({ children }: { children?: ReactNode }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const { user, isAdmin } = useAuth();
  const currentLabel = NAV.find((n) => n.to === pathname)?.label ?? "اللوحة التنفيذية";
  const initials = (user?.user_metadata?.full_name || user?.email || "ضيف").slice(0, 2);

  async function logout() {
    await supabase.auth.signOut();
    navigate({ to: "/auth" });
  }

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-72 shrink-0 bg-sidebar text-sidebar-foreground border-l border-sidebar-border flex-col">
        <SidebarContent pathname={pathname} />
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="lg:hidden fixed inset-0 z-40">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <aside className="absolute top-0 bottom-0 right-0 w-[82%] max-w-xs bg-sidebar text-sidebar-foreground border-l border-sidebar-border flex flex-col shadow-elegant">
            <button
              onClick={() => setOpen(false)}
              className="absolute top-3 left-3 size-9 rounded-lg bg-sidebar-accent grid place-items-center text-white"
              aria-label="إغلاق"
            >
              <X className="size-4" />
            </button>
            <SidebarContent pathname={pathname} onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}

      <main className="flex-1 min-w-0">
        <header className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b border-border">
          <div className="flex items-center justify-between gap-3 px-4 md:px-8 py-3 md:py-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => setOpen(true)}
                className="lg:hidden size-9 rounded-lg bg-secondary text-secondary-foreground grid place-items-center shrink-0"
                aria-label="القائمة"
              >
                <Menu className="size-5" />
              </button>
              <div className="min-w-0">
                <div className="text-[10px] md:text-xs text-muted-foreground truncate">منظومة الذكاء التشغيلي الجراحي</div>
                <h1 className="font-display text-base md:text-lg font-bold truncate">{currentLabel}</h1>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary text-secondary-foreground text-xs">
                <span className="size-2 rounded-full bg-success" />
                البيانات محدّثة لحظياً
              </div>
              {user ? (
                <div className="flex items-center gap-2">
                  {isAdmin && (
                    <Link to="/admin" className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs border border-[color:var(--gold)]/30 text-[color:var(--gold)] bg-[color:var(--gold)]/10">
                      <Shield className="size-3" /> مدير
                    </Link>
                  )}
                  <div className="size-9 rounded-full bg-navy-gradient grid place-items-center text-white text-sm font-semibold" title={user.email ?? ""}>
                    {initials}
                  </div>
                  <button onClick={logout} title="تسجيل الخروج"
                    className="size-9 rounded-md border border-border hover:bg-muted grid place-items-center">
                    <LogOut className="size-4" />
                  </button>
                </div>
              ) : (
                <Link to="/auth" className="inline-flex items-center gap-1.5 px-3 h-9 rounded-md bg-primary text-primary-foreground text-sm font-semibold">
                  <LogIn className="size-4" /> دخول
                </Link>
              )}
            </div>
          </div>
        </header>
        <div className="p-4 md:p-8">{children ?? <Outlet />}</div>
      </main>
    </div>
  );
}
