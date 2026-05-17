import { useState } from "react";
import { toast } from "sonner";
import { Play, ChevronRight, Flag } from "lucide-react";
import api, { formatApiError } from "@/lib/api";
import { useApp } from "@/contexts/AppContext";
import { t } from "@/lib/i18n";
import MicButton from "@/components/MicButton";
import Disclaimer from "@/components/Disclaimer";

export default function Simulation() {
    const { lang } = useApp();
    const [count, setCount] = useState(10);
    const [session, setSession] = useState(null);
    const [idx, setIdx] = useState(0);
    const [answers, setAnswers] = useState({});
    const [result, setResult] = useState(null);
    const [busy, setBusy] = useState(false);

    const start = async () => {
        setBusy(true);
        try {
            const { data } = await api.post("/simulation/start", { count });
            setSession(data);
            setIdx(0);
            setAnswers({});
            setResult(null);
        } catch (e) {
            toast.error(formatApiError(e));
        } finally {
            setBusy(false);
        }
    };

    const finish = async () => {
        setBusy(true);
        try {
            const payload = {
                session_id: session.session_id,
                language: lang || "de",
                answers: session.questions.map((q) => ({
                    question_id: q.id,
                    answer_text: answers[q.id] || "",
                })),
            };
            const { data } = await api.post("/simulation/submit", payload);
            setResult(data);
        } catch (e) {
            toast.error(formatApiError(e));
        } finally {
            setBusy(false);
        }
    };

    if (result) {
        const elementsTotal = result.elements_total || {};
        const sorted = Object.entries(elementsTotal).sort(
            (a, b) => b[1] - a[1],
        );
        const strong = sorted.slice(0, 2);
        const weak = sorted.slice(-2).reverse();

        return (
            <div className="space-y-5" data-testid="sim-result-screen">
                <h1 className="text-2xl font-bold text-slate-900">
                    {t("simSummary", lang)}
                </h1>
                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="mpu-card">
                        <p className="text-sm font-semibold text-emerald-700">
                            {t("strongestAreas", lang)}
                        </p>
                        <ul className="mt-2 space-y-1.5">
                            {strong.map(([k, v]) => (
                                <li
                                    key={k}
                                    className="rounded-xl border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-sm text-emerald-800"
                                >
                                    {k} · {v}×
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="mpu-card">
                        <p className="text-sm font-semibold text-rose-700">
                            {t("weakestAreas", lang)}
                        </p>
                        <ul className="mt-2 space-y-1.5">
                            {weak.map(([k, v]) => (
                                <li
                                    key={k}
                                    className="rounded-xl border border-rose-100 bg-rose-50 px-3 py-1.5 text-sm text-rose-800"
                                >
                                    {k} · {v}×
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
                <div className="mpu-card">
                    <p className="text-sm font-semibold text-slate-700">
                        {t("dangerousPhrases", lang)}
                    </p>
                    <p className="mt-1 text-2xl font-bold text-slate-900">
                        {result.dangerous_phrases_count}
                    </p>
                </div>
                <button
                    onClick={() => {
                        setSession(null);
                        setResult(null);
                    }}
                    data-testid="sim-restart"
                    className="mpu-btn-primary"
                >
                    {t("simStart", lang)}
                </button>
                <Disclaimer compact />
            </div>
        );
    }

    if (session) {
        const q = session.questions[idx];
        const total = session.questions.length;
        return (
            <div className="space-y-5" data-testid="sim-active-screen">
                <div className="flex items-center justify-between text-sm text-slate-500">
                    <span>
                        {idx + 1} / {total}
                    </span>
                    <div className="h-1.5 w-32 overflow-hidden rounded-full bg-slate-100">
                        <div
                            className="h-full bg-blue-500 transition-all"
                            style={{ width: `${((idx + 1) / total) * 100}%` }}
                        />
                    </div>
                </div>
                <div className="mpu-card space-y-3">
                    <h2 className="text-xl font-semibold leading-tight text-slate-900">
                        {lang === "ar" ? q.question_ar : q.question_de}
                    </h2>
                    <textarea
                        data-testid="sim-answer-input"
                        className="mpu-textarea"
                        placeholder={t("answerHere", lang)}
                        value={answers[q.id] || ""}
                        onChange={(e) =>
                            setAnswers((p) => ({ ...p, [q.id]: e.target.value }))
                        }
                    />
                    <div className="flex items-center gap-3">
                        <MicButton
                            onTranscript={(s) =>
                                setAnswers((p) => ({
                                    ...p,
                                    [q.id]: (p[q.id] || "")
                                        ? `${p[q.id]} ${s}`
                                        : s,
                                }))
                            }
                        />
                        {idx < total - 1 ? (
                            <button
                                data-testid="sim-next"
                                onClick={() => setIdx((i) => i + 1)}
                                className="mpu-btn-primary"
                            >
                                {t("next", lang)}
                                <ChevronRight
                                    size={16}
                                    className="ms-1.5 rtl:rotate-180"
                                />
                            </button>
                        ) : (
                            <button
                                data-testid="sim-finish"
                                onClick={finish}
                                disabled={busy}
                                className="mpu-btn-accent"
                            >
                                <Flag size={16} className="me-2" />
                                {t("simFinish", lang)}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-5" data-testid="sim-start-screen">
            <h1 className="text-2xl font-bold text-slate-900">
                {t("simulation", lang)}
            </h1>
            <p className="text-sm text-slate-500">{t("simIntro", lang)}</p>
            <div className="mpu-card space-y-4">
                <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                        {t("simQuestionCount", lang)}
                    </label>
                    <select
                        data-testid="sim-count"
                        className="mpu-input"
                        value={count}
                        onChange={(e) => setCount(parseInt(e.target.value))}
                    >
                        {[5, 10, 15, 20].map((n) => (
                            <option key={n} value={n}>
                                {n}
                            </option>
                        ))}
                    </select>
                </div>
                <button
                    data-testid="sim-start-button"
                    onClick={start}
                    disabled={busy}
                    className="mpu-btn-primary"
                >
                    <Play size={16} className="me-2" />
                    {t("simStart", lang)}
                </button>
            </div>
            <Disclaimer compact />
        </div>
    );
}
