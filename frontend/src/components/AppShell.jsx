import { NavLink, useNavigate } from "react-router-dom";
import {
    LayoutDashboard,
    BookOpen,
    Play,
    NotebookPen,
    ShieldCheck,
    User2,
    LogOut,
    LogIn,
    Settings,
    Globe,
} from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { t } from "@/lib/i18n";

const nav = [
    { to: "/app", icon: LayoutDashboard, key: "dashboard", end: true, testid: "nav-dashboard" },
    { to: "/app/case", icon: User2, key: "myCase", testid: "nav-case" },
    { to: "/app/library", icon: BookOpen, key: "library", testid: "nav-library" },
    { to: "/app/simulation", icon: Play, key: "simulation", testid: "nav-simulation" },
    { to: "/app/diary", icon: NotebookPen, key: "diary", testid: "nav-diary" },
    { to: "/app/prevention", icon: ShieldCheck, key: "prevention", testid: "nav-prevention" },
];

export default function AppShell({ children }) {
    const { lang, setLang, user, logout, guest } = useApp();
    const navigate = useNavigate();

    return (
        <div className="min-h-screen pb-24 sm:pb-8">
            <header className="sticky top-0 z-30 border-b border-slate-100 bg-white/80 backdrop-blur">
                <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
                    <button
                        data-testid="brand-home"
                        onClick={() => navigate("/app")}
                        className="flex items-center gap-2"
                    >
                        <div className="grid h-9 w-9 place-items-center rounded-xl bg-slate-900 text-white font-bold">
                            R
                        </div>
                        <div className="text-start">
                            <p className="text-sm font-semibold leading-tight text-slate-900">
                                {t("appName", lang)}
                            </p>
                            <p className="text-[11px] text-slate-500 leading-tight">
                                {t("tagline", lang)}
                            </p>
                        </div>
                    </button>

                    <div className="flex items-center gap-2">
                        <button
                            data-testid="lang-toggle"
                            onClick={() => setLang(lang === "ar" ? "de" : "ar")}
                            className="mpu-btn-ghost gap-1.5 !min-h-[40px] !py-1.5"
                        >
                            <Globe size={16} />
                            <span>{lang === "ar" ? "DE" : "AR"}</span>
                        </button>
                        {user?.role === "admin" && (
                            <button
                                data-testid="nav-admin"
                                onClick={() => navigate("/app/admin")}
                                className="mpu-btn-ghost !min-h-[40px] !py-1.5"
                            >
                                <Settings size={16} />
                            </button>
                        )}
                        {user ? (
                            <button
                                data-testid="logout-button"
                                onClick={async () => {
                                    await logout();
                                    navigate("/");
                                }}
                                className="mpu-btn-ghost !min-h-[40px] !py-1.5"
                                title={t("logout", lang)}
                            >
                                <LogOut size={16} />
                            </button>
                        ) : (
                            <button
                                data-testid="login-button"
                                onClick={() => navigate("/auth")}
                                className="mpu-btn-primary !min-h-[40px] !px-4 !py-1.5 !text-sm"
                            >
                                <LogIn size={14} className="me-1.5" />
                                {t("login", lang)}
                            </button>
                        )}
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-4 py-6">
                {guest && !user && (
                    <div
                        data-testid="guest-notice"
                        className="mb-4 rounded-2xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-800"
                    >
                        {t("guestNotice", lang)}
                    </div>
                )}
                {children}
            </main>

            <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-100 bg-white/95 backdrop-blur sm:hidden">
                <div className="mx-auto flex max-w-6xl items-center justify-between px-2 py-2">
                    {nav.map((item) => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            end={item.end}
                            data-testid={item.testid}
                            className={({ isActive }) =>
                                `flex flex-1 flex-col items-center gap-0.5 rounded-xl px-2 py-1.5 text-[11px] font-medium transition-colors ${
                                    isActive
                                        ? "text-blue-600"
                                        : "text-slate-500 hover:text-slate-700"
                                }`
                            }
                        >
                            <item.icon size={20} />
                            <span>{t(item.key, lang)}</span>
                        </NavLink>
                    ))}
                </div>
            </nav>

            <aside className="fixed bottom-6 start-6 z-20 hidden sm:block">
                <div className="rounded-3xl border border-slate-100 bg-white/95 p-2 shadow-sm">
                    {nav.map((item) => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            end={item.end}
                            data-testid={`${item.testid}-desktop`}
                            className={({ isActive }) =>
                                `flex items-center gap-3 rounded-2xl px-3 py-2 text-sm font-medium transition-colors ${
                                    isActive
                                        ? "bg-slate-900 text-white"
                                        : "text-slate-600 hover:bg-slate-50"
                                }`
                            }
                        >
                            <item.icon size={18} />
                            <span>{t(item.key, lang)}</span>
                        </NavLink>
                    ))}
                </div>
            </aside>
        </div>
    );
}
