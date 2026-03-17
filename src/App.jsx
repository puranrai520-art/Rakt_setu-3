import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import { SignIn, SignUp, SignedIn, SignedOut } from '@clerk/clerk-react';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import PageNotFound from '@/lib/PageNotFound';
import Layout from '@/components/layout/Layout';

// Page imports
import Home from '@/pages/home';
import FindBlood from '@/pages/findblood';
import Hospitals from '@/pages/kospitals';
import Eligibility from '@/pages/Eligibility';
import AIAssistant from '@/pages/AIAssistant';
import Team from '@/pages/team';
import Dashboard from '@/pages/Dashboard';
import HospitalDashboard from '@/pages/HospitalDashboard';

const AuthenticatedApp = () => {
    const { isLoadingAuth } = useAuth();

    if (isLoadingAuth) {
        return (
            <div className="fixed inset-0 flex items-center justify-center bg-background">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-10 h-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
                    <span className="text-white/40 text-sm font-body">Loading RaktSetu...</span>
                </div>
            </div>
        );
    }

    return (
        <Routes>
            <Route path="/" element={<Navigate to="/Home" replace />} />
            <Route path="/sign-in/*" element={
                <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(200,16,46,0.12)_0%,transparent_60%)]" />
                    <div className="absolute top-1/3 left-1/4 w-80 h-80 rounded-full bg-primary/5 blur-3xl animate-pulse" />
                    <div className="absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full bg-primary/3 blur-2xl" />
                    <div className="relative z-10 flex flex-col items-center gap-6 w-full max-w-md">
                        <div className="text-center">
                            <h1 className="font-display text-3xl font-bold text-white mb-1">🩸 RaktSetu</h1>
                            <p className="text-white/40 text-sm">Sign in to save lives</p>
                        </div>
                        <SignIn routing="path" path="/sign-in" afterSignInUrl="/Home" />
                        <p className="text-white/20 text-xs text-center">रक्तदान महादान — Every drop counts</p>
                    </div>
                </div>
            } />
            <Route path="/sign-up/*" element={
                <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(200,16,46,0.12)_0%,transparent_60%)]" />
                    <div className="absolute top-1/3 right-1/4 w-80 h-80 rounded-full bg-primary/5 blur-3xl animate-pulse" />
                    <div className="absolute bottom-1/4 left-1/4 w-64 h-64 rounded-full bg-primary/3 blur-2xl" />
                    <div className="relative z-10 flex flex-col items-center gap-6 w-full max-w-md">
                        <div className="text-center">
                            <h1 className="font-display text-3xl font-bold text-white mb-1">🩸 RaktSetu</h1>
                            <p className="text-white/40 text-sm">Join the blood donation network</p>
                        </div>
                        <SignUp routing="path" path="/sign-up" afterSignUpUrl="/Home" />
                        <p className="text-white/20 text-xs text-center">रक्तदान महादान — Be the bridge between life and hope</p>
                    </div>
                </div>
            } />
            <Route element={<Layout />}>
                <Route path="/Home" element={<Home />} />
                <Route path="/FindBlood" element={<FindBlood />} />
                <Route path="/Hospitals" element={<Hospitals />} />
                <Route path="/Eligibility" element={<Eligibility />} />
                <Route path="/AIAssistant" element={<AIAssistant />} />
                <Route path="/Team" element={<Team />} />
                <Route path="/Dashboard" element={<Dashboard />} />
                <Route path="/HospitalDashboard" element={<HospitalDashboard />} />
            </Route>
            <Route path="*" element={<PageNotFound />} />
        </Routes>
    );
};

function App() {
    return (
        <AuthProvider>
            <QueryClientProvider client={queryClientInstance}>
                <Router>
                    <AuthenticatedApp />
                </Router>
                <Toaster />
            </QueryClientProvider>
        </AuthProvider>
    )
}

export default App