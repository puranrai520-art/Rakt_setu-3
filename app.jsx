import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import Layout from './components/layout/Layout';

// Page imports
import Home from './pages/Home';
import FindBlood from './pages/FindBlood';
import Hospitals from './pages/Hospitals';
import Eligibility from './pages/Eligibility';
import AIAssistant from './pages/AIAssistant';
import Team from './pages/Team';
import Dashboard from './pages/Dashboard';

const AuthenticatedApp = () => {
    const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

    if (isLoadingPublicSettings || isLoadingAuth) {
        return (
            <div className="fixed inset-0 flex items-center justify-center bg-background">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-10 h-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
                    <span className="text-white/40 text-sm font-body">Loading RaktSetu...</span>
                </div>
            </div>
        );
    }

    if (authError) {
        if (authError.type === 'user_not_registered') {
            return <UserNotRegisteredError />;
        } else if (authError.type === 'auth_required') {
            navigateToLogin();
            return null;
        }
    }

    return (
        <Routes>
            <Route path="/" element={<Navigate to="/Home" replace />} />
            <Route element={<Layout />}>
                <Route path="/Home" element={<Home />} />
                <Route path="/FindBlood" element={<FindBlood />} />
                <Route path="/Hospitals" element={<Hospitals />} />
                <Route path="/Eligibility" element={<Eligibility />} />
                <Route path="/AIAssistant" element={<AIAssistant />} />
                <Route path="/Team" element={<Team />} />
                <Route path="/Dashboard" element={<Dashboard />} />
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