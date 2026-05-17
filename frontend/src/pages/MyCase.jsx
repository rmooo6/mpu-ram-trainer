import { useEffect, useState } from "react";
import { toast } from "sonner";
import api, { formatApiError } from "@/lib/api";
import { useApp } from "@/contexts/AppContext";
import { t } from "@/lib/i18n";

const reasons = ["alcohol", "drugs", "points", "speeding", "aggression", "other"];
const strategies = ["abstinenz", "kontrolliert", "not_decided"];

export default function MyCase() {
    const { lang, user } = useApp();
    const [data, setData] = useState({
        mpu_reason: "alcohol",
        violations_count: 0,
        atemalkohol_mg_l: "",
        blutalkohol_promille: "",
        fahrverbot: false,
        fahrverbot_end_date: "",
        entziehung: false,
        gutachten_deadline: "",
        mpu_date: "",
        strategy: "not_decided",
        notes: "",
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!user) return;
        api.get("/cases/me").then((r) => {
            if (r.data && Object.keys(r.data).length)
                setData((prev) => ({ ...prev, ...r.data }));
        });
    }, [user]);

    const update = (k, v) => setData((p) => ({ ...p, [k]: v }));

    // Approx Promille from mg/l: mg/l * 2 ≈ ‰
    const approxPromille =
        data.atemalkohol_mg_l && !Number.isNaN(parseFloat(data.atemalkohol_mg_l))
            ? (parseFloat(data.atemalkohol_mg_l) * 2).toFixed(2)
            : null;

    const save = async () => {
        if (!user) {
            toast.error(t("requiresLogin", lang));
            return;
        }
        setLoading(true);
        try {
            const payload = {
                ...data,
                violations_count: parseInt(data.violations_count) || 0,
                atemalkohol_mg_l: data.atemalkohol_mg_l
                    ? parseFloat(data.atemalkohol_mg_l)
                    : null,
                blutalkohol_promille: data.blutalkohol_promille
                    ? parseFloat(data.blutalkohol_promille)
                    : null,
            };
            await api.put("/cases/me", payload);
            toast.success(t("saved", lang));
        } catch (e) {
            toast.error(formatApiError(e));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-5" data-testid="case-screen">
            <h1 className="text-2xl font-bold text-slate-900">
                {t("myCase", lang)}
            </h1>

            <div className="mpu-card space-y-4">
                <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                        {t("mpuReason", lang)}
                    </label>
                    <div className="flex flex-wrap gap-2">
                        {reasons.map((r) => (
                            <button
                                key={r}
                                type="button"
                                data-testid={`reason-${r}`}
                                onClick={() => update("mpu_reason", r)}
                                className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
                                    data.mpu_reason === r
                                        ? "border-slate-900 bg-slate-900 text-white"
                                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                                }`}
                            >
                                {t(`reasons.${r}`, lang)}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                            {t("violationsCount", lang)}
                        </label>
                        <input
                            type="number"
                            min="0"
                            data-testid="violations-count"
                            className="mpu-input"
                            value={data.violations_count}
                            onChange={(e) =>
                                update("violations_count", e.target.value)
                            }
                        />
                    </div>
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                            {t("strategy", lang)}
                        </label>
                        <select
                            data-testid="strategy-select"
                            className="mpu-input"
                            value={data.strategy}
                            onChange={(e) => update("strategy", e.target.value)}
                        >
                            {strategies.map((s) => (
                                <option key={s} value={s}>
                                    {t(`strategies.${s}`, lang)}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                            {t("atemAlkohol", lang)}
                        </label>
                        <input
                            type="number"
                            step="0.01"
                            data-testid="atem-input"
                            className="mpu-input"
                            value={data.atemalkohol_mg_l ?? ""}
                            onChange={(e) =>
                                update("atemalkohol_mg_l", e.target.value)
                            }
                        />
                        {approxPromille && (
                            <p className="mt-1.5 text-xs text-slate-500">
                                {lang === "ar"
                                    ? `≈ ${approxPromille} ‰`
                                    : `≈ ${approxPromille} ‰`}
                            </p>
                        )}
                    </div>
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                            {t("blutAlkohol", lang)}
                        </label>
                        <input
                            type="number"
                            step="0.01"
                            data-testid="blut-input"
                            className="mpu-input"
                            value={data.blutalkohol_promille ?? ""}
                            onChange={(e) =>
                                update("blutalkohol_promille", e.target.value)
                            }
                        />
                    </div>
                </div>
                <p className="text-xs text-slate-500">{t("promilleNote", lang)}</p>

                <div className="grid gap-4 sm:grid-cols-3">
                    <label className="mpu-card !shadow-none flex items-center justify-between !p-3">
                        <span className="text-sm font-medium text-slate-700">
                            {t("fahrverbotYesNo", lang)}
                        </span>
                        <input
                            type="checkbox"
                            data-testid="fahrverbot-toggle"
                            className="h-5 w-5"
                            checked={!!data.fahrverbot}
                            onChange={(e) =>
                                update("fahrverbot", e.target.checked)
                            }
                        />
                    </label>
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                            {t("fahrverbotEndDate", lang)}
                        </label>
                        <input
                            type="date"
                            data-testid="fahrverbot-end"
                            className="mpu-input"
                            value={data.fahrverbot_end_date || ""}
                            onChange={(e) =>
                                update("fahrverbot_end_date", e.target.value)
                            }
                        />
                    </div>
                    <label className="mpu-card !shadow-none flex items-center justify-between !p-3">
                        <span className="text-sm font-medium text-slate-700">
                            {t("entziehung", lang)}
                        </span>
                        <input
                            type="checkbox"
                            data-testid="entziehung-toggle"
                            className="h-5 w-5"
                            checked={!!data.entziehung}
                            onChange={(e) =>
                                update("entziehung", e.target.checked)
                            }
                        />
                    </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                            {t("gutachtenDeadlineDate", lang)}
                        </label>
                        <input
                            type="date"
                            data-testid="gutachten-date"
                            className="mpu-input"
                            value={data.gutachten_deadline || ""}
                            onChange={(e) =>
                                update("gutachten_deadline", e.target.value)
                            }
                        />
                    </div>
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                            {t("mpuAppointment", lang)}
                        </label>
                        <input
                            type="date"
                            data-testid="mpu-date"
                            className="mpu-input"
                            value={data.mpu_date || ""}
                            onChange={(e) => update("mpu_date", e.target.value)}
                        />
                    </div>
                </div>

                <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                        {t("personalNotes", lang)}
                    </label>
                    <textarea
                        data-testid="notes-input"
                        className="mpu-textarea"
                        value={data.notes || ""}
                        onChange={(e) => update("notes", e.target.value)}
                    />
                </div>

                <button
                    onClick={save}
                    data-testid="case-save"
                    disabled={loading}
                    className="mpu-btn-primary"
                >
                    {loading ? "…" : t("save", lang)}
                </button>
            </div>
        </div>
    );
}
