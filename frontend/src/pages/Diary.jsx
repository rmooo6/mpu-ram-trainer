import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Trash2, Plus } from "lucide-react";
import api, { formatApiError } from "@/lib/api";
import { useApp } from "@/contexts/AppContext";
import { t } from "@/lib/i18n";

const empty = {
    date: new Date().toISOString().slice(0, 10),
    alcohol_used: false,
    amount: "",
    situation: "",
    was_driving: false,
    return_method: "",
    peer_pressure: "",
    reaction: "",
    learning: "",
    followed_plan: true,
};

export default function Diary() {
    const { lang, user } = useApp();
    const [items, setItems] = useState([]);
    const [form, setForm] = useState(empty);
    const [busy, setBusy] = useState(false);

    const refresh = () => {
        if (!user) return;
        api.get("/diary").then((r) => setItems(r.data));
    };

    useEffect(refresh, [user]);

    const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

    const add = async () => {
        if (!user) {
            toast.error(t("requiresLogin", lang));
            return;
        }
        setBusy(true);
        try {
            await api.post("/diary", form);
            toast.success(t("saved", lang));
            setForm(empty);
            refresh();
        } catch (e) {
            toast.error(formatApiError(e));
        } finally {
            setBusy(false);
        }
    };

    const del = async (id) => {
        await api.delete(`/diary/${id}`);
        refresh();
    };

    return (
        <div className="space-y-5" data-testid="diary-screen">
            <h1 className="text-2xl font-bold text-slate-900">
                {t("diary", lang)}
            </h1>

            <div className="mpu-card space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                            {t("diaryDate", lang)}
                        </label>
                        <input
                            type="date"
                            data-testid="diary-date"
                            className="mpu-input"
                            value={form.date}
                            onChange={(e) => set("date", e.target.value)}
                        />
                    </div>
                    <label className="mpu-card !shadow-none flex items-center justify-between !p-3">
                        <span className="text-sm font-medium text-slate-700">
                            {t("diaryAlcohol", lang)}
                        </span>
                        <input
                            type="checkbox"
                            data-testid="diary-alcohol"
                            className="h-5 w-5"
                            checked={form.alcohol_used}
                            onChange={(e) =>
                                set("alcohol_used", e.target.checked)
                            }
                        />
                    </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                            {t("diaryAmount", lang)}
                        </label>
                        <input
                            className="mpu-input"
                            value={form.amount}
                            onChange={(e) => set("amount", e.target.value)}
                        />
                    </div>
                    <label className="mpu-card !shadow-none flex items-center justify-between !p-3">
                        <span className="text-sm font-medium text-slate-700">
                            {t("diaryDriving", lang)}
                        </span>
                        <input
                            type="checkbox"
                            className="h-5 w-5"
                            checked={form.was_driving}
                            onChange={(e) =>
                                set("was_driving", e.target.checked)
                            }
                        />
                    </label>
                </div>

                <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                        {t("diarySituation", lang)}
                    </label>
                    <textarea
                        className="mpu-textarea !min-h-[80px]"
                        value={form.situation}
                        onChange={(e) => set("situation", e.target.value)}
                    />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                            {t("diaryReturn", lang)}
                        </label>
                        <input
                            className="mpu-input"
                            value={form.return_method}
                            onChange={(e) =>
                                set("return_method", e.target.value)
                            }
                        />
                    </div>
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                            {t("diaryPressure", lang)}
                        </label>
                        <input
                            className="mpu-input"
                            value={form.peer_pressure}
                            onChange={(e) =>
                                set("peer_pressure", e.target.value)
                            }
                        />
                    </div>
                </div>

                <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                        {t("diaryLearning", lang)}
                    </label>
                    <textarea
                        className="mpu-textarea !min-h-[80px]"
                        value={form.learning}
                        onChange={(e) => set("learning", e.target.value)}
                    />
                </div>

                <label className="mpu-card !shadow-none flex items-center justify-between !p-3">
                    <span className="text-sm font-medium text-slate-700">
                        {t("diaryPlan", lang)}
                    </span>
                    <input
                        type="checkbox"
                        className="h-5 w-5"
                        checked={form.followed_plan}
                        onChange={(e) => set("followed_plan", e.target.checked)}
                    />
                </label>

                <button
                    data-testid="diary-add"
                    onClick={add}
                    disabled={busy}
                    className="mpu-btn-primary"
                >
                    <Plus size={16} className="me-2" />
                    {t("addEntry", lang)}
                </button>
            </div>

            <div className="space-y-2.5">
                {items.length === 0 ? (
                    <p className="text-sm text-slate-500">
                        {t("noDiaryYet", lang)}
                    </p>
                ) : (
                    items.map((it) => (
                        <div
                            key={it.id}
                            data-testid={`diary-item-${it.id}`}
                            className="mpu-card flex items-start justify-between gap-3"
                        >
                            <div className="min-w-0">
                                <p className="text-sm font-semibold text-slate-900">
                                    {it.date}{" "}
                                    {it.alcohol_used ? "🍷" : "💧"}
                                </p>
                                <p className="text-xs text-slate-500 truncate">
                                    {it.situation || it.learning || "—"}
                                </p>
                            </div>
                            <button
                                onClick={() => del(it.id)}
                                className="text-slate-400 hover:text-rose-500"
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
