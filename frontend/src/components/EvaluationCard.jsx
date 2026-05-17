import { useApp } from "@/contexts/AppContext";
import { t } from "@/lib/i18n";

const levelClass = {
    weak: "level-weak",
    medium: "level-medium",
    good: "level-good",
    strong: "level-strong",
};

export default function EvaluationCard({ result }) {
    const { lang } = useApp();
    if (!result) return null;
    const lvl = result.level || "weak";

    const labelFor = (item) =>
        lang === "ar" ? item.label_ar : item.label_de;
    const phraseFor = (item) =>
        lang === "ar" && item.lang === "de"
            ? item.phrase
            : lang === "de" && item.lang === "ar"
              ? item.phrase
              : item.phrase;

    return (
        <div
            data-testid="evaluation-card"
            className="mpu-card animate-fade-up space-y-5"
        >
            <div className="flex items-center justify-between gap-3">
                <h3 className="text-xl font-semibold text-slate-900">
                    {lang === "ar" ? "تقييم تدريبي" : "Trainings-Auswertung"}
                </h3>
                <span
                    data-testid="evaluation-level"
                    className={`mpu-chip border ${levelClass[lvl]}`}
                >
                    {t(`levels.${lvl}`, lang)}
                </span>
            </div>

            <p className="text-xs text-slate-500" data-testid="evaluation-no-percentage-note">
                {t("noPercentageNote", lang)}
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
                <div>
                    <p className="mb-2 text-sm font-semibold text-emerald-700">
                        {t("strengths", lang)}
                    </p>
                    {result.elements_found?.length ? (
                        <ul className="space-y-1.5" data-testid="evaluation-strengths">
                            {result.elements_found.map((el) => (
                                <li
                                    key={el.key}
                                    className="rounded-xl border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-sm text-emerald-800"
                                >
                                    {labelFor(el)}
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-sm text-slate-400">—</p>
                    )}
                </div>
                <div>
                    <p className="mb-2 text-sm font-semibold text-rose-700">
                        {t("missing", lang)}
                    </p>
                    {result.elements_missing?.length ? (
                        <ul className="space-y-1.5" data-testid="evaluation-missing">
                            {result.elements_missing.map((el) => (
                                <li
                                    key={el.key}
                                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-700"
                                >
                                    {labelFor(el)}
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-sm text-slate-400">—</p>
                    )}
                </div>
            </div>

            {result.dangerous_phrases_used?.length > 0 && (
                <div>
                    <p className="mb-2 text-sm font-semibold text-amber-700">
                        {t("dangerousPhrases", lang)}
                    </p>
                    <ul className="space-y-1.5" data-testid="evaluation-dangerous">
                        {result.dangerous_phrases_used.map((p, i) => (
                            <li
                                key={i}
                                className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-sm text-amber-800"
                            >
                                «{phraseFor(p)}»
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {result.warnings?.length > 0 && (
                <div>
                    <p className="mb-2 text-sm font-semibold text-amber-700">
                        {t("warnings", lang)}
                    </p>
                    <ul className="space-y-1.5" data-testid="evaluation-warnings">
                        {result.warnings.map((w, i) => (
                            <li
                                key={i}
                                className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-sm text-amber-800"
                            >
                                {lang === "ar" ? w.ar : w.de}
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {result.improvement_tips?.length > 0 && (
                <div>
                    <p className="mb-2 text-sm font-semibold text-blue-700">
                        {t("improvementTips", lang)}
                    </p>
                    <ul className="space-y-1.5" data-testid="evaluation-tips">
                        {result.improvement_tips.map((tip, i) => (
                            <li
                                key={i}
                                className="rounded-xl border border-blue-100 bg-blue-50 px-3 py-1.5 text-sm text-blue-800"
                            >
                                {lang === "ar" ? tip.ar : tip.de}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}
