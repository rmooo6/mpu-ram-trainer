import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "sonner";
import { AppProvider, useApp } from "@/contexts/AppContext";
import AppShell from "@/components/AppShell";
import Onboarding from "@/pages/Onboarding";
import Auth from "@/pages/Auth";
import Dashboard from "@/pages/Dashboard";
import MyCase from "@/pages/MyCase";
import Library from "@/pages/Library";
import Training from "@/pages/Training";
import Simulation from "@/pages/Simulation";
import Diary from "@/pages/Diary";
import Prevention from "@/pages/Prevention";
import Admin from "@/pages/Admin";

function GateOnboarding({ children }) {
    const { lang, disclaimerAccepted, bootstrapped, user, guest } = useApp();
    if (!bootstrapped)
        return (
            <div className="grid min-h-screen place-items-center text-slate-400">
                …
            </div>
        );
    if (!lang || !disclaimerAccepted) return <Navigate to="/" replace />;
    if (!user && !guest) return <Navigate to="/auth" replace />;
    return children;
}

function RootGate() {
    const { lang, disclaimerAccepted, user, bootstrapped } = useApp();
    if (!bootstrapped)
        return (
            <div className="grid min-h-screen place-items-center text-slate-400">
                …
            </div>
        );
    if (lang && disclaimerAccepted && user) return <Navigate to="/app" replace />;
    return <Onboarding />;
}

function App() {
    return (
        <AppProvider>
            <BrowserRouter>
                <Toaster position="top-center" richColors />
                <Routes>
                    <Route path="/" element={<RootGate />} />
                    <Route path="/auth" element={<Auth />} />
                    <Route
                        path="/app"
                        element={
                            <GateOnboarding>
                                <AppShell>
                                    <Dashboard />
                                </AppShell>
                            </GateOnboarding>
                        }
                    />
                    <Route
                        path="/app/case"
                        element={
                            <GateOnboarding>
                                <AppShell>
                                    <MyCase />
                                </AppShell>
                            </GateOnboarding>
                        }
                    />
                    <Route
                        path="/app/library"
                        element={
                            <GateOnboarding>
                                <AppShell>
                                    <Library />
                                </AppShell>
                            </GateOnboarding>
                        }
                    />
                    <Route
                        path="/app/train/:id"
                        element={
                            <GateOnboarding>
                                <AppShell>
                                    <Training />
                                </AppShell>
                            </GateOnboarding>
                        }
                    />
                    <Route
                        path="/app/simulation"
                        element={
                            <GateOnboarding>
                                <AppShell>
                                    <Simulation />
                                </AppShell>
                            </GateOnboarding>
                        }
                    />
                    <Route
                        path="/app/diary"
                        element={
                            <GateOnboarding>
                                <AppShell>
                                    <Diary />
                                </AppShell>
                            </GateOnboarding>
                        }
                    />
                    <Route
                        path="/app/prevention"
                        element={
                            <GateOnboarding>
                                <AppShell>
                                    <Prevention />
                                </AppShell>
                            </GateOnboarding>
                        }
                    />
                    <Route
                        path="/app/admin"
                        element={
                            <GateOnboarding>
                                <AppShell>
                                    <Admin />
                                </AppShell>
                            </GateOnboarding>
                        }
                    />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </BrowserRouter>
        </AppProvider>
    );
}

export default App;
