import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';

export default function PageNotFound() {
    return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-background">
            <div className="max-w-md w-full text-center space-y-6">
                <div className="text-7xl font-display font-bold text-primary/30">404</div>
                <h2 className="text-2xl font-semibold text-white">Page Not Found</h2>
                <p className="text-white/50">The page you're looking for doesn't exist or has been moved.</p>
                <div className="flex gap-3 justify-center pt-4">
                    <button onClick={() => window.history.back()}
                        className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white/70 bg-card border border-white/10 rounded-xl hover:bg-white/5 transition-colors">
                        <ArrowLeft className="w-4 h-4" /> Go Back
                    </button>
                    <Link to="/Home"
                        className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-primary rounded-xl hover:bg-primary/90 transition-colors">
                        <Home className="w-4 h-4" /> Home
                    </Link>
                </div>
            </div>
        </div>
    );
}