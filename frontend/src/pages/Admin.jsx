import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import api, { formatApiError } from "@/lib/api";
import { useApp } from "@/contexts/AppContext";
import { t } from "@/lib/i18n";

const empty = {
    category_code: "start",
    question_de: "",
    question_ar: "",
    difficulty: "medium",
    example_answer_de: "",
    example_answer_ar: "",
    active: true,
};

export default function Admin() {
    const { lang, user } = useApp();
    const [tab, setTab] = useState("questions");
    const [questions, setQuestions] = useState([]);
    const [categories, setCategories] = useState([]);
    const [form, setForm] = useState(empty);
    const [stats, setStats] = useState(null);
    const [busy, setBusy] = useState(false);

    const refresh = () => {
        Promise.all([
            api.get("/questions", { params: { active: false } }),
            api.get("/categories"),
        ]).then(([q, c]) => {
            setQuestions(q.data);
            setCategories(c.data);
        });
        api.get("/admin/stats")
            .then((r) => setStats(r.data))
            .catch(() => {});
    };

    useEffect(refresh, []);

    if (!user || user.role !== "admin") {
        return (
            <div className="mpu-card text-center" data-testid="admin-blocked">
                {lang === "ar"
                    ? "هذه الصفحة للمسؤولين فقط."
                    : "Diese Seite ist nur für Administratoren."}
            </div>
        );
    }

    const create = async () => {
        setBusy(true);
        try {
            await api.post("/questions", form);
            toast.success(t("saved", lang));
            setForm(empty);
            refresh();
        } catch (e) {
            toast.error(formatApiError(e));
        } finally {
            setBusy(false);
        }
    };

    const toggleActive = async (q) => {
        await api.patch(`/questions/${q.id}`, { active: !q.active });
        refresh();
    };

    const del = async (q) => {
        if (!window.confirm("Delete?")) return;
        await api.delete(`/questions/${q.id}`);
        refresh();
    };

    return (
        <div className="space-y-5" data-testid="admin-screen">
            <h1 className="text-2xl font-bold text-slate-900">
                {t("admin", lang)}
            </h1>
            <div className="flex gap-2">
                <button
                    onClick={() => setTab("questions")}
                    data-testid="admin-tab-questions"
                    className={`mpu-btn-ghost ${tab === "questions" ? "!bg-slate-900 !text-white !border-slate-900" : ""}`}
                >
                    {t("adminQuestions", lang)}
                </button>
                <button
                    onClick={() => setTab("stats")}
                    data-testid="admin-tab-stats"
                    className={`mpu-btn-ghost ${tab === "stats" ? "!bg-slate-900 !text-white !border-slate-900" : ""}`}
                >
                    {t("adminStats", lang)}
                </button>
            </div>

            {tab === "questions" && (
                <>
                    <div className="mpu-card space-y-3">
                        <p className="text-sm font-semibold text-slate-700">
                            {lang === "ar" ? "إضافة سؤال" : "Frage hinzufügen"}
                        </p>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <select
                                data-testid="admin-q-category"
                                className="mpu-input"
                                value={form.category_code}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        category_code: e.target.value,
                                    })
                                }
                            >
                                {categories.map((c) => (
                                    <option key={c.code} value={c.code}>
                                        {c.name_de} / {c.name_ar}
                                    </option>
                                ))}
                            </select>
                            <select
                                data-testid="admin-q-difficulty"
                                className="mpu-input"
                                value={form.difficulty}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        difficulty: e.target.value,
                                    })
                                }
                            >
                                {["easy", "medium", "hard"].map((d) => (
                                    <option key={d} value={d}>
                                        {d}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <input
                            placeholder={t("questionDe", lang)}
                            data-testid="admin-q-de"
                            className="mpu-input"
                            value={form.question_de}
                            onChange={(e) =>
                                setForm({ ...form, question_de: e.target.value })
                            }
                        />
                        <input
                            placeholder={t("questionAr", lang)}
                            dir="rtl"
                            data-testid="admin-q-ar"
                            className="mpu-input"
                            value={form.question_ar}
                            onChange={(e) =>
                                setForm({ ...form, question_ar: e.target.value })
                            }
                        />
                        <button
                            onClick={create}
                            disabled={
                                busy ||
                                !form.question_de.trim() ||
                                !form.question_ar.trim()
                            }
                            data-testid="admin-q-create"
                            className="mpu-btn-primary"
                        >
                            <Plus size={16} className="me-2" />
                            {t("add", lang)}
                        </button>
                    </div>

                    <div className="space-y-2">
                        {questions.map((q) => (
                            <div
                                key={q.id}
                                data-testid={`admin-q-${q.id}`}
                                className="mpu-card flex items-start justify-between gap-3"
                            >
                                <div className="min-w-0">
                                    <p className="text-sm font-semibold text-slate-900 truncate">
                                        {q.question_de}
                                    </p>
                                    <p className="text-xs text-slate-500 truncate">
                                        {q.question_ar}
                                    </p>
                                    <div className="mt-1.5 flex gap-1.5">
                                        <span className="mpu-chip">
                                            {q.category_code}
                                        </span>
                                        <span className="mpu-chip">
                                            {q.difficulty}
                                        </span>
                                        <span
                                            className={`mpu-chip ${q.active ? "level-good" : "level-weak"}`}
                                        >
                                            {q.active ? "active" : "inactive"}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex flex-col gap-1.5 shrink-0">
                                    <button
                                        onClick={() => toggleActive(q)}
                                        className="mpu-btn-ghost !min-h-0 !py-1 !px-3 !text-xs"
                                    >
                                        {q.active ? "deactivate" : "activate"}
                                    </button>
                                    <button
                                        onClick={() => del(q)}
                                        className="text-rose-500 hover:text-rose-600 self-end"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            )}

            {tab === "stats" && stats && (
                <div className="grid gap-3 sm:grid-cols-3">
                    <div className="mpu-card">
                        <p className="text-xs text-slate-500">
                            {t("totalUsers", lang)}
                        </p>
                        <p className="mt-1 text-3xl font-bold">{stats.users}</p>
                    </div>
                    <div className="mpu-card">
                        <p className="text-xs text-slate-500">
                            {t("totalAnswers", lang)}
                        </p>
                        <p className="mt-1 text-3xl font-bold">{stats.answers}</p>
                    </div>
                    <div className="mpu-card">
                        <p className="text-xs text-slate-500">
                            {t("activeQuestions", lang)}
                        </p>
                        <p className="mt-1 text-3xl font-bold">
                            {stats.active_questions}
                        </p>
                    </div>
                    <div className="mpu-card sm:col-span-3">
                        <p className="text-sm font-semibold text-slate-700">
                            {t("topDangerous", lang)}
                        </p>
                        <ul className="mt-2 space-y-1">
                            {stats.common_dangerous_phrases?.length ? (
                                stats.common_dangerous_phrases.map((p, i) => (
                                    <li
                                        key={i}
                                        className="rounded-xl border border-amber-100 bg-amber-50 px-3 py-1.5 text-sm text-amber-800"
                                    >
                                        «{p.phrase}» — {p.count}×
                                    </li>
                                ))
                            ) : (
                                <li className="text-sm text-slate-400">—</li>
                            )}
                        </ul>
                    </div>
                </div>
            )}
        </div>
    );
}
