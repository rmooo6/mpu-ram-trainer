import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { Save, RefreshCw, CheckCircle2 } from "lucide-react";
import api, { formatApiError } from "@/lib/api";
import { useApp } from "@/contexts/AppContext";
import { t, T } from "@/lib/i18n";
import MicButton from "@/components/MicButton";
import EvaluationCard from "@/components/EvaluationCard";
import Disclaimer from "@/components/Disclaimer";

export default function Training() {
    const { lang, user } = useApp();
    const { id } = useParams();
    const navigate = useNavigate();
    const [q, setQ] = useState(null);
    const [text, setText] = useState("");
    const [result, setResult] = useState(null);
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        api.get(`/questions/${id}`)
            .then((r) => setQ(r.data))
            .catch(() => navigate("/app/library"));
    }, [id, navigate]);

    const evalOnly = async () => {
        if (!text.trim()) return;
        setBusy(true);
        try {
            const { data } = await api.post("/answers/evaluate", {
                question_id: id,
                answer_text: text,
                language: lang || "de",
            });
            setResult(data);
        } catch (e) {
            toast.error(formatApiError(e));
        } finally {
            setBusy(false);
        }
    };

    const saveAndEval = async () => {
        if (!user) {
            toast.error(t("requiresLogin", lang));
            return;
        }
        if (!text.trim()) return;
        setBusy(true);
        try {
            const { data } = await api.post("/answers", {
                question_id: id,
                answer_text: text,
                language: lang || "de",
            });
            setResult(data);
            toast.success(t("saved", lang));
        } catch (e) {
            toast.error(formatApiError(e));
        } finally {
            setBusy(false);
        }
    };

    const reset = () => {
        setText("");
        setResult(null);
    };

    if (!q)
        return <div className="text-sm text-slate-500">…</div>;

    const struct = T.answerStructureItems[lang === "ar" ? "ar" : "de"];

    return (
        <div className="space-y-5" data-testid="training-screen">
            <button
                onClick={() => navigate(-1)}
                className="text-sm text-slate-500 hover:text-slate-700"
            >
                ← {t("back", lang)}
            </button>

            <div className="mpu-card space-y-3">
                <h1 className="text-2xl font-semibold leading-tight text-slate-900">
                    {lang === "ar" ? q.question_ar : q.question_de}
                </h1>
                <p className="text-base text-slate-500">
                    {lang === "ar" ? q.question_de : q.question_ar}
                </p>
                <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                        {t("answerStructure", lang)}
                    </p>
                    <ol className="mt-2 list-decimal space-y-0.5 ps-5 text-sm text-blue-900">
                        {struct.map((s, i) => (
                            <li key={i}>{s}</li>
                        ))}
                    </ol>
                </div>
            </div>

            <div className="mpu-card space-y-3">
                <textarea
                    data-testid="answer-textarea"
                    className="mpu-textarea !min-h-[180px]"
                    placeholder={t("answerHere", lang)}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                />
                <div className="flex flex-wrap items-center gap-3">
                    <MicButton
                        onTranscript={(s) =>
                            setText((prev) => (prev ? `${prev} ${s}` : s))
                        }
                    />
                    <div className="flex flex-wrap gap-2">
                        <button
                            data-testid="evaluate-button"
                            onClick={evalOnly}
                            disabled={busy || !text.trim()}
                            className="mpu-btn-accent"
                        >
                            <CheckCircle2 size={18} className="me-2" />
                            {t("evaluate", lang)}
                        </button>
                        {user && (
                            <button
                                data-testid="save-answer-button"
                                onClick={saveAndEval}
                                disabled={busy || !text.trim()}
                                className="mpu-btn-primary"
                            >
                                <Save size={16} className="me-2" />
                                {t("save", lang)} + {t("evaluate", lang)}
                            </button>
                        )}
                        <button
                            data-testid="try-again-button"
                            onClick={reset}
                            className="mpu-btn-ghost"
                        >
                            <RefreshCw size={14} className="me-2" />
                            {t("tryAgain", lang)}
                        </button>
                    </div>
                </div>
            </div>

            {result && <EvaluationCard result={result} />}
            <Disclaimer compact />
        </div>
    );
}
