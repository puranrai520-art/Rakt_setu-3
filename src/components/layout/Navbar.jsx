import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Droplets, Home, Search, Building2, HeartPulse, Bot, LayoutDashboard, Users, LogIn, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { SignedIn, SignedOut, UserButton } from '@clerk/clerk-react';

const navLinks = [
    { label: 'Home', path: '/Home', icon: Home },
    { label: 'Find Blood', path: '/FindBlood', icon: Search },
    { label: 'Hospitals', path: '/Hospitals', icon: Building2 },
    { label: 'Eligibility', path: '/Eligibility', icon: HeartPulse },
    { label: 'AI Assistant', path: '/AIAssistant', icon: Bot },
    { label: 'Dashboard', path: '/Dashboard', icon: LayoutDashboard },
    { label: 'Hospital Panel', path: '/HospitalDashboard', icon: Activity },
    { label: 'Team', path: '/Team', icon: Users },
];

export default function Navbar() {
    const [open, setOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const location = useLocation();

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    // Close mobile menu on route change
    useEffect(() => { setOpen(false); }, [location.pathname]);

    return (
        <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-black/90 backdrop-blur-xl shadow-lg shadow-black/20 border-b border-white/5' : 'bg-black/60 backdrop-blur-md'}`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
                {/* Logo */}
                <Link to="/Home" className="flex items-center gap-2.5 group">
                    <div className="w-9 h-9 bg-gradient-to-br from-primary to-red-700 rounded-xl flex items-center justify-center shadow-lg shadow-primary/20 group-hover:shadow-primary/40 transition-shadow">
                        <Droplets className="w-4.5 h-4.5 text-white" />
                    </div>
                    <span className="font-display text-xl font-bold tracking-tight">
                        <span className="text-white">Rakt</span>
                        <span className="text-primary">Setu</span>
                    </span>
                </Link>

                {/* Desktop nav */}
                <div className="hidden lg:flex items-center gap-1">
                    {navLinks.map(link => {
                        const isActive = location.pathname === link.path;
                        return (
                            <Link
                                key={link.path}
                                to={link.path}
                                className={`relative text-sm font-medium px-3 py-2 rounded-lg transition-all duration-200 ${isActive
                                    ? 'text-primary bg-primary/10'
                                    : 'text-white/55 hover:text-white hover:bg-white/5'
                                }`}
                            >
                                {link.label}
                                {isActive && (
                                    <motion.div layoutId="nav-indicator" className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-0.5 bg-primary rounded-full" />
                                )}
                            </Link>
                        );
                    })}
                </div>

                {/* Right section */}
                <div className="hidden lg:flex items-center gap-3">
                    <Link
                        to="/FindBlood"
                        className="bg-primary hover:bg-primary/90 text-white text-sm font-semibold px-5 py-2 rounded-full transition-all hover:shadow-lg hover:shadow-primary/25 active:scale-95 flex items-center gap-1.5"
                    >
                        <span className="text-base">🆘</span> Emergency
                    </Link>
                    <SignedIn>
                        <UserButton afterSignOutUrl="/Home" appearance={{
                            elements: { avatarBox: 'w-8 h-8 ring-2 ring-primary/20 hover:ring-primary/40 transition-all' }
                        }} />
                    </SignedIn>
                    <SignedOut>
                        <Link to="/sign-in" className="flex items-center gap-1.5 text-sm text-white/60 hover:text-white transition-colors font-semibold bg-white/5 hover:bg-white/10 px-4 py-2 rounded-full border border-white/10 hover:border-white/20">
                            <LogIn className="w-3.5 h-3.5" /> Sign In
                        </Link>
                    </SignedOut>
                </div>

                {/* Mobile toggle */}
                <div className="flex lg:hidden items-center gap-3">
                    <SignedIn>
                        <UserButton afterSignOutUrl="/Home" appearance={{
                            elements: { avatarBox: 'w-7 h-7' }
                        }} />
                    </SignedIn>
                    <button
                        className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/5 border border-white/10 text-white hover:bg-white/10 transition-colors"
                        onClick={() => setOpen(!open)}
                        aria-label="Toggle menu"
                    >
                        {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                    </button>
                </div>
            </div>

            {/* Mobile menu */}
            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.25, ease: 'easeInOut' }}
                        className="lg:hidden overflow-hidden"
                    >
                        <div className="bg-black/95 backdrop-blur-xl border-t border-white/5 px-4 py-3 space-y-1">
                            {navLinks.map((link, i) => {
                                const Icon = link.icon;
                                const isActive = location.pathname === link.path;
                                return (
                                    <motion.div key={link.path} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}>
                                        <Link
                                            to={link.path}
                                            onClick={() => setOpen(false)}
                                            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${isActive
                                                ? 'text-primary bg-primary/10 border border-primary/20'
                                                : 'text-white/70 hover:text-white hover:bg-white/5 border border-transparent'
                                            }`}
                                        >
                                            <Icon className="w-4 h-4 flex-shrink-0" />
                                            {link.label}
                                        </Link>
                                    </motion.div>
                                );
                            })}
                            <div className="pt-2 flex flex-col gap-2">
                                <Link
                                    to="/FindBlood"
                                    onClick={() => setOpen(false)}
                                    className="flex items-center justify-center gap-2 bg-primary text-white text-sm font-semibold px-4 py-3 rounded-xl"
                                >
                                    🆘 Emergency Request
                                </Link>
                                <SignedOut>
                                    <Link
                                        to="/sign-in"
                                        onClick={() => setOpen(false)}
                                        className="flex items-center justify-center gap-2 border border-white/10 text-white/70 text-sm font-medium px-4 py-3 rounded-xl hover:bg-white/5 transition-colors"
                                    >
                                        <LogIn className="w-4 h-4" /> Sign In
                                    </Link>
                                </SignedOut>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
}