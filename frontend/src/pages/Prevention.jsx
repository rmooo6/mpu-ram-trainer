import { useEffect, useState } from "react";
import { toast } from "sonner";
import { X, Plus } from "lucide-react";
import api, { formatApiError } from "@/lib/api";
import { useApp } from "@/contexts/AppContext";
import { t } from "@/lib/i18n";

const DEFAULTS = {
    rules: [],
    emergency_contacts: [],
    transport_options: [],
    risk_situations: [],
};

function ListEditor({ label, items, onChange, testid }) {
    const [val, setVal] = useState("");
    return (
        <div>
            <p className="mb-2 text-sm font-semibold text-slate-700">{label}</p>
            <div className="space-y-2">
                {items.map((it, i) => (
                    <div
                        key={i}
                        className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2"
                    >
                        <span className="flex-1 text-sm text-slate-800">{it}</span>
                        <button
                            onClick={() =>
                                onChange(items.filter((_, j) => j !== i))
                            }
                            className="text-slate-400 hover:text-rose-500"
                        >
                            <X size={14} />
                        </button>
                    </div>
                ))}
                <div className="flex gap-2">
                    <input
                        className="mpu-input"
                        data-testid={`${testid}-input`}
                        value={val}
                        onChange={(e) => setVal(e.target.value)}
                    />
                    <button
                        onClick={() => {
                            if (!val.trim()) return;
                            onChange([...items, val.trim()]);
                            setVal("");
                        }}
                        data-testid={`${testid}-add`}
                        className="mpu-btn-ghost"
                    >
                        <Plus size={16} />
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function Prevention() {
    const { lang, user } = useApp();
    const [data, setData] = useState(DEFAULTS);
    const [contactName, setContactName] = useState("");
    const [contactPhone, setContactPhone] = useState("");
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        if (!user) return;
        api.get("/prevention-plan").then((r) => {
            if (r.data && Object.keys(r.data).length)
                setData((p) => ({ ...p, ...r.data }));
        });
    }, [user]);

    const save = async () => {
        if (!user) {
            toast.error(t("requiresLogin", lang));
            return;
        }
        setBusy(true);
        try {
            await api.put("/prevention-plan", {
                rules: data.rules,
                emergency_contacts: data.emergency_contacts,
                transport_options: data.transport_options,
                risk_situations: data.risk_situations,
            });
            toast.success(t("saved", lang));
        } catch (e) {
            toast.error(formatApiError(e));
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="space-y-5" data-testid="prevention-screen">
            <h1 className="text-2xl font-bold text-slate-900">
                {t("prevention", lang)}
            </h1>

            <div className="mpu-card space-y-5">
                <ListEditor
                    label={t("myRules", lang)}
                    items={data.rules}
                    onChange={(v) => setData({ ...data, rules: v })}
                    testid="rules"
                />
                <ListEditor
                    label={t("transportOptions", lang)}
                    items={data.transport_options}
                    onChange={(v) =>
                        setData({ ...data, transport_options: v })
                    }
                    testid="transport"
                />
                <ListEditor
                    label={t("riskSituations", lang)}
                    items={data.risk_situations}
                    onChange={(v) =>
                        setData({ ...data, risk_situations: v })
                    }
                    testid="risks"
                />

                <div>
                    <p className="mb-2 text-sm font-semibold text-slate-700">
                        {t("emergencyContacts", lang)}
                    </p>
                    <div className="space-y-2">
                        {data.emergency_contacts.map((c, i) => (
                            <div
                                key={i}
                                className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2"
                            >
                                <span className="flex-1 text-sm text-slate-800">
                                    {c.name} · {c.phone}
                                </span>
                                <button
                                    onClick={() =>
                                        setData({
                                            ...data,
                                            emergency_contacts:
                                                data.emergency_contacts.filter(
                                                    (_, j) => j !== i,
                                                ),
                                        })
                                    }
                                    className="text-slate-400 hover:text-rose-500"
                                >
                                    <X size={14} />
                                </button>
                            </div>
                        ))}
                        <div className="flex flex-wrap gap-2">
                            <input
                                placeholder={t("contactNamePh", lang)}
                                className="mpu-input flex-1 min-w-[120px]"
                                value={contactName}
                                onChange={(e) => setContactName(e.target.value)}
                            />
                            <input
                                placeholder={t("contactPhonePh", lang)}
                                className="mpu-input flex-1 min-w-[120px]"
                                value={contactPhone}
                                onChange={(e) =>
                                    setContactPhone(e.target.value)
                                }
                            />
                            <button
                                data-testid="contact-add"
                                onClick={() => {
                                    if (!contactName.trim()) return;
                                    setData({
                                        ...data,
                                        emergency_contacts: [
                                            ...data.emergency_contacts,
                                            {
                                                name: contactName,
                                                phone: contactPhone,
                                            },
                                        ],
                                    });
                                    setContactName("");
                                    setContactPhone("");
                                }}
                                className="mpu-btn-ghost"
                            >
                                <Plus size={16} />
                            </button>
                        </div>
                    </div>
                </div>

                <button
                    onClick={save}
                    data-testid="prevention-save"
                    disabled={busy}
                    className="mpu-btn-primary"
                >
                    {t("save", lang)}
                </button>
            </div>
        </div>
    );
}
