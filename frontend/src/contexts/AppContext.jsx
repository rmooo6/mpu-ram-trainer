import {
    createContext,
    useContext,
    useEffect,
    useState,
    useCallback,
} from "react";
import api from "@/lib/api";

const AppContext = createContext(null);

export function AppProvider({ children }) {
    const [lang, setLangState] = useState(
        () => localStorage.getItem("mpu_lang") || "",
    );
    const [user, setUser] = useState(null); // null = unknown / not logged in
    const [bootstrapped, setBootstrapped] = useState(false);
    const [disclaimerAccepted, setDisclaimerAccepted] = useState(
        () => localStorage.getItem("mpu_disclaimer") === "1",
    );
    const [guest, setGuest] = useState(
        () => localStorage.getItem("mpu_guest") === "1",
    );

    const setLang = useCallback((l) => {
        localStorage.setItem("mpu_lang", l);
        setLangState(l);
    }, []);

    const acceptDisclaimer = useCallback(() => {
        localStorage.setItem("mpu_disclaimer", "1");
        setDisclaimerAccepted(true);
    }, []);

    const enableGuest = useCallback(() => {
        localStorage.setItem("mpu_guest", "1");
        setGuest(true);
    }, []);

    const disableGuest = useCallback(() => {
        localStorage.removeItem("mpu_guest");
        setGuest(false);
    }, []);

    const fetchMe = useCallback(async () => {
        const token = localStorage.getItem("mpu_token");
        if (!token) {
            setUser(null);
            return null;
        }
        try {
            const { data } = await api.get("/auth/me");
            setUser(data);
            if (data.language) setLangState(data.language);
            return data;
        } catch {
            localStorage.removeItem("mpu_token");
            setUser(null);
            return null;
        }
    }, []);

    useEffect(() => {
        fetchMe().finally(() => setBootstrapped(true));
    }, [fetchMe]);

    useEffect(() => {
        const dir = lang === "ar" ? "rtl" : "ltr";
        document.documentElement.setAttribute("dir", dir);
        document.documentElement.setAttribute("lang", lang || "de");
    }, [lang]);

    const login = useCallback(
        async (email, password) => {
            const { data } = await api.post("/auth/login", { email, password });
            if (data.access_token) localStorage.setItem("mpu_token", data.access_token);
            setUser(data);
            disableGuest();
            if (data.language) setLangState(data.language);
            return data;
        },
        [disableGuest],
    );

    const register = useCallback(
        async (email, password, name, language) => {
            const { data } = await api.post("/auth/register", {
                email,
                password,
                name,
                language: language || lang || "de",
            });
            if (data.access_token) localStorage.setItem("mpu_token", data.access_token);
            setUser(data);
            disableGuest();
            return data;
        },
        [lang, disableGuest],
    );

    const logout = useCallback(async () => {
        try {
            await api.post("/auth/logout");
        } catch {
            // ignore
        }
        localStorage.removeItem("mpu_token");
        setUser(null);
    }, []);

    const value = {
        lang,
        setLang,
        user,
        bootstrapped,
        disclaimerAccepted,
        acceptDisclaimer,
        guest,
        enableGuest,
        disableGuest,
        login,
        register,
        logout,
        fetchMe,
    };

    return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
    const ctx = useContext(AppContext);
    if (!ctx) throw new Error("useApp must be used within AppProvider");
    return ctx;
}
