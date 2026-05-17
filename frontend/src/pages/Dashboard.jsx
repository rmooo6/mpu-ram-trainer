import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Calendar, AlertTriangle, Play, BookOpen } from "lucide-react";
import api from "@/lib/api";
import { useApp } from "@/contexts/AppContext";
import { t } from "@/lib/i18n";
import Disclaimer from "@/components/Disclaimer";

function daysUntil(dateStr) {
    if (!dateStr) return null;
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return null;
    const ms = d.getTime() - Date.now();
    return Math.ceil(ms / 86400000);
}

export default function Dashboard() {
    const { lang, user } = useApp();
    const [stats, setStats] = useState({ answered: 0 });
    const [caseData, setCaseData] = useState({});
    const navigate = useNavigate();

    useEffect(() => {
        if (!user) return;
        api.get("/answers")
            .then((r) => setStats({ answered: r.data.length, items: r.data }))
            .catch(() => {});
        api.get("/cases/me")
            .then((r) => setCaseData(r.data || {}))
            .catch(() => {});
    }, [user]);

    const levelCounts = (stats.items || []).reduce((acc, a) => {
        acc[a.level_training] = (acc[a.level_training] || 0) + 1;
        return acc;
    }, {});

    const trainingLevel = (() => {
        if (!stats.items || stats.items.length === 0) return null;
        const order = ["strong", "good", "medium", "weak"];
        for (const k of order) if ((levelCounts[k] || 0) > 0) return k;
        return null;
    })();

    const tiles = [
        {
            key: "mpu",
            label: t("mpuDate", lang),
            date: caseData.mpu_date,
        },
        {
            key: "fb",
            label: t("fahrverbotEnd", lang),
            date: caseData.fahrverbot_end_date,
        },
        {
            key: "gd",
            label: t("gutachtenDeadline", lang),
            date: caseData.gutachten_deadline,
        },
    ];

    return (
        <div className="space-y-5" data-testid="dashboard-screen">
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                    {t("dashboardWelcome", lang)}
                    {user?.name ? `, ${user.name}` : ""}
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                    {t("tagline", lang)}
                </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div className="mpu-card" data-testid="tile-answered">
                    <p className="text-xs text-slate-500">
                        {t("answeredQuestions", lang)}
                    </p>
                    <p className="mt-1 text-3xl font-bold text-slate-900">
                        {stats.answered}
                    </p>
                </div>
                <div className="mpu-card" data-testid="tile-level">
                    <p className="text-xs text-slate-500">
                        {t("trainingLevel", lang)}
                    </p>
                    <p className="mt-1 text-lg font-semibold text-slate-900">
                        {trainingLevel
                            ? t(`levels.${trainingLevel}`, lang)
                            : "—"}
                    </p>
                </div>
                <div className="mpu-card col-span-2 sm:col-span-1" data-testid="tile-streak">
                    <p className="text-xs text-slate-500">
                        {lang === "ar" ? "أيام التدريب" : "Trainingstage"}
                    </p>
                    <p className="mt-1 text-3xl font-bold text-slate-900">
                        {new Set(
                            (stats.items || []).map((a) =>
                                (a.created_at || "").slice(0, 10),
                            ),
                        ).size}
                    </p>
                </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
                {tiles.map((t0) => {
                    const d = daysUntil(t0.date);
                    return (
                        <div className="mpu-card" key={t0.key}>
                            <div className="mb-2 flex items-center gap-2 text-xs text-slate-500">
                                <Calendar size={14} />
                                <span>{t0.label}</span>
                            </div>
                            {t0.date ? (
                                <>
                                    <p className="text-lg font-semibold text-slate-900">
                                        {t0.date}
                                    </p>
                                    {d != null && (
                                        <p
                                            className={`mt-1 text-xs font-medium ${
                                                d < 14
                                                    ? "text-rose-600"
                                                    : d < 60
                                                      ? "text-amber-600"
                                                      : "text-slate-500"
                                            }`}
                                        >
                                            {d > 0
                                                ? lang === "ar"
                                                    ? `${d} يوم متبقٍ`
                                                    : `${d} Tage übrig`
                                                : lang === "ar"
                                                  ? "اليوم"
                                                  : "Heute / vorbei"}
                                        </p>
                                    )}
                                </>
                            ) : (
                                <button
                                    onClick={() => navigate("/app/case")}
                                    className="mt-1 text-sm text-blue-600 hover:underline"
                                >
                                    {lang === "ar" ? "أضف التاريخ" : "Datum eintragen"}
                                </button>
                            )}
                        </div>
                    );
                })}
            </div>

            <div className="rounded-3xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 flex gap-3 items-start">
                <AlertTriangle size={18} className="mt-0.5 shrink-0" />
                <p>{t("warningLastWeek", lang)}</p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
                <button
                    data-testid="cta-daily-training"
                    onClick={() => navigate("/app/library")}
                    className="mpu-card text-start hover:border-blue-200 transition-colors"
                >
                    <div className="flex items-center gap-3">
                        <div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-600">
                            <BookOpen size={18} />
                        </div>
                        <div>
                            <p className="text-base font-semibold text-slate-900">
                                {t("startDailyTraining", lang)}
                            </p>
                            <p className="text-xs text-slate-500">
                                {lang === "ar"
                                    ? "اختر سؤالًا وابدأ التدريب"
                                    : "Wählen Sie eine Frage und trainieren Sie"}
                            </p>
                        </div>
                    </div>
                </button>
                <button
                    data-testid="cta-simulation"
                    onClick={() => navigate("/app/simulation")}
                    className="mpu-card text-start hover:border-blue-200 transition-colors"
                >
                    <div className="flex items-center gap-3">
                        <div className="grid h-10 w-10 place-items-center rounded-xl bg-slate-900 text-white">
                            <Play size={18} />
                        </div>
                        <div>
                            <p className="text-base font-semibold text-slate-900">
                                {t("simulation", lang)}
                            </p>
                            <p className="text-xs text-slate-500">
                                {lang === "ar"
                                    ? "محاكاة 10–20 سؤال متتالي"
                                    : "10–20 Fragen in Folge"}
                            </p>
                        </div>
                    </div>
                </button>
            </div>

            <Disclaimer compact />
        </div>
    );
}
