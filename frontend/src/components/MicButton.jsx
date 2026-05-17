import { useEffect, useRef, useState } from "react";
import { Mic, MicOff } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { t } from "@/lib/i18n";

export default function MicButton({ onTranscript, disabled }) {
    const { lang } = useApp();
    const [recording, setRecording] = useState(false);
    const [supported, setSupported] = useState(true);
    const recRef = useRef(null);

    useEffect(() => {
        const SR =
            window.SpeechRecognition || window.webkitSpeechRecognition || null;
        if (!SR) {
            setSupported(false);
            return;
        }
        const rec = new SR();
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = lang === "ar" ? "ar-SA" : "de-DE";
        rec.onresult = (e) => {
            let final = "";
            for (let i = e.resultIndex; i < e.results.length; i++) {
                if (e.results[i].isFinal) final += e.results[i][0].transcript + " ";
            }
            if (final && onTranscript) onTranscript(final.trim());
        };
        rec.onend = () => setRecording(false);
        rec.onerror = () => setRecording(false);
        recRef.current = rec;
        return () => {
            try {
                rec.stop();
            } catch {
                /* noop */
            }
        };
    }, [lang, onTranscript]);

    const toggle = () => {
        if (!recRef.current) return;
        if (recording) {
            recRef.current.stop();
            setRecording(false);
        } else {
            try {
                recRef.current.start();
                setRecording(true);
            } catch {
                setRecording(false);
            }
        }
    };

    if (!supported) {
        return (
            <button
                type="button"
                data-testid="mic-button-unsupported"
                disabled
                className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-400"
                title={
                    lang === "ar"
                        ? "متصفحك لا يدعم التعرف الصوتي"
                        : "Spracherkennung wird nicht unterstützt"
                }
            >
                <MicOff size={22} />
            </button>
        );
    }

    return (
        <button
            type="button"
            data-testid="mic-button"
            onClick={toggle}
            disabled={disabled}
            className={`inline-flex h-14 w-14 items-center justify-center rounded-full border text-white transition-all ${
                recording
                    ? "bg-blue-500 border-blue-500 mic-recording"
                    : "bg-slate-900 border-slate-900 hover:bg-slate-800"
            }`}
            title={recording ? t("listening", lang) : t("speak", lang)}
        >
            <Mic size={22} />
        </button>
    );
}
