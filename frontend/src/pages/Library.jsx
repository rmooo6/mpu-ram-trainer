import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "@/lib/api";
import { useApp } from "@/contexts/AppContext";
import { t } from "@/lib/i18n";

export default function Library() {
    const { lang } = useApp();
    const [categories, setCategories] = useState([]);
    const [questions, setQuestions] = useState([]);
    const [active, setActive] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        Promise.all([api.get("/categories"), api.get("/questions")])
            .then(([c, q]) => {
                setCategories(c.data);
                setQuestions(q.data);
                if (c.data[0]) setActive(c.data[0].code);
            })
            .catch(() => {});
    }, []);

    const filtered = questions.filter((q) => q.category_code === active);

    return (
        <div className="space-y-5" data-testid="library-screen">
            <h1 className="text-2xl font-bold text-slate-900">
                {t("library", lang)}
            </h1>

            <div className="-mx-4 overflow-x-auto px-4">
                <div className="flex gap-2 pb-2">
                    {categories.map((c) => (
                        <button
                            key={c.code}
                            data-testid={`category-${c.code}`}
                            onClick={() => setActive(c.code)}
                            className={`whitespace-nowrap rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
                                active === c.code
                                    ? "border-slate-900 bg-slate-900 text-white"
                                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                            }`}
                        >
                            {lang === "ar" ? c.name_ar : c.name_de}
                        </button>
                    ))}
                </div>
            </div>

            <div className="space-y-2.5">
                {filtered.map((q) => (
                    <button
                        key={q.id}
                        data-testid={`question-card-${q.id}`}
                        onClick={() => navigate(`/app/train/${q.id}`)}
                        className="mpu-card flex w-full items-center justify-between gap-3 text-start transition-all hover:border-blue-200"
                    >
                        <div className="min-w-0">
                            <p className="truncate text-base font-semibold text-slate-900">
                                {lang === "ar" ? q.question_ar : q.question_de}
                            </p>
                            <p className="mt-0.5 truncate text-xs text-slate-500">
                                {lang === "ar" ? q.question_de : q.question_ar}
                            </p>
                            <div className="mt-2 flex gap-1.5">
                                <span className="mpu-chip">
                                    {t(`difficulties.${q.difficulty}`, lang)}
                                </span>
                            </div>
                        </div>
                        <span className="shrink-0 rotate-0 rtl:rotate-180 text-slate-400">
                            →
                        </span>
                    </button>
                ))}
                {filtered.length === 0 && (
                    <p className="text-sm text-slate-500">—</p>
                )}
            </div>
        </div>
    );
}
