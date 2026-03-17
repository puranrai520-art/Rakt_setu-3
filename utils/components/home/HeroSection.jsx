import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, AlertTriangle } from 'lucide-react';

export default function HeroSection({ requestCount }) {
    return (
        <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
            {/* Background */}
            <div className="absolute inset-0 bg-gradient-to-b from-black via-background to-background" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(200,16,46,0.15)_0%,transparent_60%)]" />

            {/* Animated blood drop */}
            <motion.div
                className="absolute top-1/4 right-1/4 w-96 h-96 rounded-full bg-primary/5 blur-3xl"
                animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 4, repeat: Infinity }}
            />

            <div className="relative z-10 max-w-5xl mx-auto px-4 text-center">
                {/* Badge */}
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                    className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-4 py-2 mb-8">
                    <span className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                    <span className="text-primary text-sm font-medium">
                        {requestCount > 0 ? `${requestCount} Active Blood Requests` : 'Digital Blood Donation Network'}
                    </span>
                </motion.div>

                {/* Headline */}
                <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
                    className="font-display text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
                    Every Drop
                    <br />
                    <span className="text-primary">Saves a Life.</span>
                </motion.h1>

                <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
                    className="text-white/60 text-lg md:text-xl mb-10 max-w-2xl mx-auto leading-relaxed">
                    RaktSetu connects blood donors, hospitals, and patients in real-time across Kanpur.
                    Be the bridge between life and hope.
                </motion.p>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
                    className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Link to="/Eligibility"
                        className="bg-primary text-white font-semibold px-8 py-4 rounded-full hover:bg-primary/90 transition-all flex items-center justify-center gap-2 text-lg">
                        Donate Blood <ArrowRight className="w-5 h-5" />
                    </Link>
                    <Link to="/FindBlood"
                        className="bg-white/10 border border-white/20 text-white font-semibold px-8 py-4 rounded-full hover:bg-white/20 transition-all flex items-center justify-center gap-2 text-lg">
                        <AlertTriangle className="w-5 h-5 text-primary" /> Need Blood Now
                    </Link>
                </motion.div>

                {/* Kanpur tag */}
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}
                    className="text-white/30 text-sm mt-10">
                    📍 Serving Kanpur, Uttar Pradesh • 33 Hospitals • 31 Blood Centers
                </motion.p>
            </div>

            {/* Scroll indicator */}
            <motion.div className="absolute bottom-8 left-1/2 -translate-x-1/2"
                animate={{ y: [0, 8, 0] }} transition={{ duration: 2, repeat: Infinity }}>
                <div className="w-6 h-10 border-2 border-white/20 rounded-full flex items-start justify-center p-1">
                    <div className="w-1 h-3 bg-primary rounded-full" />
                </div>
            </motion.div>
        </section>
    );
}