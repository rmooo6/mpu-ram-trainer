import { useApp } from "@/contexts/AppContext";
import { t } from "@/lib/i18n";

export default function Disclaimer({ compact = false }) {
    const { lang } = useApp();
    return (
        <div
            data-testid="disclaimer-banner"
            className={
                compact
                    ? "rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-800"
                    : "rounded-3xl border border-amber-200 bg-amber-50 p-5 text-sm leading-relaxed text-amber-900"
            }
        >
            <p className="font-semibold mb-1">
                {lang === "ar" ? "تنويه مهم" : "Wichtiger Hinweis"}
            </p>
            <p>{t("disclaimer", lang || "de")}</p>
        </div>
    );
}
