import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Droplets } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { SignedIn, SignedOut, UserButton } from '@clerk/clerk-react';

const navLinks = [
    { label: 'Home', path: '/Home' },
    { label: 'Find Blood', path: '/FindBlood' },
    { label: 'Hospitals', path: '/Hospitals' },
    { label: 'Eligibility', path: '/Eligibility' },
    { label: 'AI Assistant', path: '/AIAssistant' },
    { label: 'Dashboard', path: '/Dashboard' },
    { label: 'Team', path: '/Team' },
];

export default function Navbar() {
    const [open, setOpen] = useState(false);
    const location = useLocation();

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-md border-b border-white/5">
            <div className="max-w-7xl mx-auto px-4 md:px-6 flex items-center justify-between h-16">
                {/* Logo */}
                <Link to="/Home" className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                        <Droplets className="w-4 h-4 text-white" />
                    </div>
                    <span className="font-display text-lg font-bold">
                        <span className="text-white">Rakt</span>
                        <span className="text-primary">Setu</span>
                    </span>
                </Link>

                {/* Desktop nav */}
                <div className="hidden md:flex items-center gap-6">
                    {navLinks.map(link => (
                        <Link
                            key={link.path}
                            to={link.path}
                            className={`text-sm font-body transition-colors ${location.pathname === link.path
                                    ? 'text-primary'
                                    : 'text-white/60 hover:text-white'
                                }`}
                        >
                            {link.label}
                        </Link>
                    ))}
                    <Link
                        to="/FindBlood"
                        className="bg-primary text-white text-sm font-semibold px-4 py-2 rounded-full hover:bg-primary/90 transition-colors"
                    >
                        🆘 Emergency
                    </Link>
                    <SignedIn>
                        <UserButton afterSignOutUrl="/Home" appearance={{
                            elements: { avatarBox: 'w-8 h-8' }
                        }} />
                    </SignedIn>
                    <SignedOut>
                        <Link to="/sign-in" className="text-sm text-white/60 hover:text-white transition-colors font-semibold">
                            Sign In
                        </Link>
                    </SignedOut>
                </div>

                {/* Mobile toggle */}
                <button className="md:hidden text-white" onClick={() => setOpen(!open)}>
                    {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
            </div>

            {/* Mobile menu */}
            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="md:hidden bg-black/95 border-b border-white/10 px-4 py-4 space-y-3"
                    >
                        {navLinks.map(link => (
                            <Link
                                key={link.path}
                                to={link.path}
                                onClick={() => setOpen(false)}
                                className={`block text-sm font-body py-2 transition-colors ${location.pathname === link.path ? 'text-primary' : 'text-white/70 hover:text-white'
                                    }`}
                            >
                                {link.label}
                            </Link>
                        ))}
                        <Link
                            to="/FindBlood"
                            onClick={() => setOpen(false)}
                            className="block bg-primary text-white text-sm font-semibold px-4 py-2 rounded-full text-center"
                        >
                            🆘 Emergency
                        </Link>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
}