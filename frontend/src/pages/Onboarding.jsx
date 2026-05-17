import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { ShieldCheck, Globe } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { t } from "@/lib/i18n";
import Disclaimer from "@/components/Disclaimer";

export default function Onboarding() {
    const { lang, setLang, acceptDisclaimer, enableGuest, user } = useApp();
    const [picked, setPicked] = useState(lang || "");
    const [accepted, setAccepted] = useState(false);
    const navigate = useNavigate();

    const proceed = () => {
        if (!picked || !accepted) return;
        setLang(picked);
        acceptDisclaimer();
        if (user) navigate("/app");
        else navigate("/auth");
    };

    const goGuest = () => {
        if (!picked || !accepted) return;
        setLang(picked);
        acceptDisclaimer();
        enableGuest();
        navigate("/app");
    };

    const isAr = picked === "ar";

    return (
        <div
            className="min-h-screen px-4 py-10"
            data-testid="onboarding-screen"
            dir={picked === "ar" ? "rtl" : "ltr"}
        >
            <div className="mx-auto max-w-xl space-y-6">
                <div className="flex items-center gap-3">
                    <div className="grid h-12 w-12 place-items-center rounded-2xl bg-slate-900 text-white text-lg font-bold">
                        R
                    </div>
                    <div>
                        <p className="text-xl font-bold text-slate-900">
                            MPU Ram Trainer
                        </p>
                        <p className="text-sm text-slate-500">
                            {isAr
                                ? "تحضير صادق للـ MPU. بدون حفظ إجابات."
                                : "Ehrliche MPU-Vorbereitung. Kein Auswendiglernen."}
                        </p>
                    </div>
                </div>

                <div className="mpu-card animate-fade-up">
                    <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700">
                        <Globe size={16} />
                        <span>
                            {isAr ? "اختر اللغة" : "Sprache wählen / اختر اللغة"}
                        </span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <button
                            data-testid="lang-de"
                            onClick={() => setPicked("de")}
                            className={`rounded-2xl border p-4 text-start transition-all ${
                                picked === "de"
                                    ? "border-slate-900 bg-slate-900 text-white"
                                    : "border-slate-200 bg-white hover:border-slate-300"
                            }`}
                        >
                            <p className="text-xs opacity-70">Deutsch</p>
                            <p className="mt-1 text-lg font-semibold">DE</p>
                        </button>
                        <button
                            data-testid="lang-ar"
                            onClick={() => setPicked("ar")}
                            dir="rtl"
                            className={`rounded-2xl border p-4 text-start transition-all ${
                                picked === "ar"
                                    ? "border-slate-900 bg-slate-900 text-white"
                                    : "border-slate-200 bg-white hover:border-slate-300"
                            }`}
                        >
                            <p className="text-xs opacity-70">العربية</p>
                            <p className="mt-1 text-lg font-semibold">AR</p>
                        </button>
                    </div>
                </div>

                <Disclaimer />

                <label className="mpu-card flex cursor-pointer items-start gap-3">
                    <input
                        type="checkbox"
                        data-testid="disclaimer-accept"
                        checked={accepted}
                        onChange={(e) => setAccepted(e.target.checked)}
                        className="mt-1 h-5 w-5 rounded border-slate-300 text-blue-600 focus:ring-blue-400"
                    />
                    <span className="text-sm text-slate-700">
                        {isAr
                            ? "أوافق على أن هذا التطبيق للتدريب فقط ولا يضمن النجاح."
                            : "Ich akzeptiere, dass diese App nur dem Training dient und keinen Erfolg garantiert."}
                    </span>
                </label>

                <div className="flex flex-col gap-2.5">
                    <button
                        data-testid="continue-to-auth"
                        disabled={!picked || !accepted}
                        onClick={proceed}
                        className="mpu-btn-primary w-full"
                    >
                        <ShieldCheck size={18} className="me-2" />
                        {picked ? t("start", picked) : "Start"}
                    </button>
                    <button
                        data-testid="continue-as-guest"
                        disabled={!picked || !accepted}
                        onClick={goGuest}
                        className="mpu-btn-ghost w-full"
                    >
                        {picked ? t("continueAsGuest", picked) : "Guest"}
                    </button>
                </div>
            </div>
        </div>
    );
}
