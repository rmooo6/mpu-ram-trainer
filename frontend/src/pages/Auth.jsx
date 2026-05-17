import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useApp } from "@/contexts/AppContext";
import { t } from "@/lib/i18n";
import { formatApiError } from "@/lib/api";

export default function Auth() {
    const { lang, login, register, enableGuest } = useApp();
    const navigate = useNavigate();
    const [mode, setMode] = useState("login");
    const [form, setForm] = useState({ email: "", password: "", name: "" });
    const [loading, setLoading] = useState(false);

    const submit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (mode === "login") {
                await login(form.email, form.password);
            } else {
                await register(form.email, form.password, form.name, lang);
            }
            navigate("/app");
        } catch (err) {
            toast.error(formatApiError(err));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen px-4 py-12" data-testid="auth-screen">
            <div className="mx-auto max-w-md space-y-6">
                <div className="text-center">
                    <h1 className="text-3xl font-bold text-slate-900">
                        {mode === "login"
                            ? t("login", lang || "de")
                            : t("register", lang || "de")}
                    </h1>
                    <p className="mt-2 text-sm text-slate-500">
                        {lang === "ar"
                            ? "احفظ تقدمك، إجاباتك، ويومياتك بأمان."
                            : "Speichern Sie Ihre Antworten und Ihren Fortschritt sicher."}
                    </p>
                </div>

                <form onSubmit={submit} className="mpu-card space-y-4">
                    {mode === "register" && (
                        <div>
                            <label className="mb-1 block text-sm font-medium text-slate-700">
                                {t("name", lang || "de")}
                            </label>
                            <input
                                data-testid="auth-name"
                                className="mpu-input"
                                value={form.name}
                                onChange={(e) =>
                                    setForm({ ...form, name: e.target.value })
                                }
                            />
                        </div>
                    )}
                    <div>
                        <label className="mb-1 block text-sm font-medium text-slate-700">
                            {t("email", lang || "de")}
                        </label>
                        <input
                            data-testid="auth-email"
                            type="email"
                            required
                            className="mpu-input"
                            value={form.email}
                            onChange={(e) =>
                                setForm({ ...form, email: e.target.value })
                            }
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-sm font-medium text-slate-700">
                            {t("password", lang || "de")}
                        </label>
                        <input
                            data-testid="auth-password"
                            type="password"
                            required
                            minLength={6}
                            className="mpu-input"
                            value={form.password}
                            onChange={(e) =>
                                setForm({ ...form, password: e.target.value })
                            }
                        />
                    </div>
                    <button
                        type="submit"
                        data-testid="auth-submit"
                        disabled={loading}
                        className="mpu-btn-primary w-full"
                    >
                        {loading
                            ? "…"
                            : mode === "login"
                              ? t("login", lang || "de")
                              : t("register", lang || "de")}
                    </button>
                </form>

                <div className="flex flex-col items-center gap-2 text-sm">
                    <button
                        data-testid="auth-switch-mode"
                        onClick={() =>
                            setMode(mode === "login" ? "register" : "login")
                        }
                        className="text-blue-600 hover:underline"
                    >
                        {mode === "login"
                            ? lang === "ar"
                                ? "ليس لديك حساب؟ سجّل الآن"
                                : "Noch kein Konto? Jetzt erstellen"
                            : lang === "ar"
                              ? "لديك حساب؟ تسجيل الدخول"
                              : "Schon registriert? Anmelden"}
                    </button>
                    <button
                        data-testid="auth-go-guest"
                        onClick={() => {
                            enableGuest();
                            navigate("/app");
                        }}
                        className="text-slate-500 hover:underline"
                    >
                        {t("continueAsGuest", lang || "de")}
                    </button>
                </div>
            </div>
        </div>
    );
}
