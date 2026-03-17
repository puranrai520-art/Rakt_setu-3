import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Clock, CheckCircle, Calendar } from 'lucide-react';
import { getDonorSinceLastDonation } from '../../lib/emergencyContacts';
import { format } from 'date-fns';

function CountdownRing({ daysLeft, totalDays = 90 }) {
    const pct = Math.max(0, Math.min(1, (totalDays - daysLeft) / totalDays));
    const r = 52;
    const circ = 2 * Math.PI * r;
    const dash = pct * circ;

    return (
        <svg width="130" height="130" viewBox="0 0 130 130" className="rotate-[-90deg]">
            <circle cx="65" cy="65" r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
            <circle cx="65" cy="65" r={r} fill="none" stroke="#C8102E" strokeWidth="8"
                strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
                style={{ transition: 'stroke-dasharray 1s ease' }} />
        </svg>
    );
}

export default function NextEligibleTimer({ donations }) {
    const [now, setNow] = useState(new Date());

    useEffect(() => {
        const t = setInterval(() => setNow(new Date()), 60000);
        return () => clearInterval(t);
    }, []);

    // Find the most recent donation
    const sorted = [...donations].sort((a, b) => {
        const da = new Date(a.donated_at || a.created_date || 0);
        const db = new Date(b.donated_at || b.created_date || 0);
        return db - da;
    });
    const lastDonation = sorted[0];
    const info = lastDonation ? getDonorSinceLastDonation(lastDonation.donated_at || lastDonation.created_date) : null;

    if (!info) {
        return (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="bg-card border border-white/5 rounded-2xl p-6 text-center">
                <CheckCircle className="w-10 h-10 text-green-400 mx-auto mb-3" />
                <h3 className="text-white font-semibold mb-2">You Can Donate Now!</h3>
                <p className="text-white/40 text-sm">No previous donations on record. You're eligible to donate today.</p>
                <a href="/Hospitals" className="inline-block mt-4 bg-primary text-white px-5 py-2 rounded-full text-sm font-semibold hover:bg-primary/90 transition-colors">
                    Find a Hospital →
                </a>
            </motion.div>
        );
    }

    if (info.isEligible) {
        return (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="bg-gradient-to-br from-green-500/10 to-transparent border border-green-500/30 rounded-2xl p-6 text-center">
                <div className="text-5xl mb-3">✅</div>
                <h3 className="text-green-400 font-display font-bold text-xl mb-2">Eligible to Donate!</h3>
                <p className="text-white/60 text-sm mb-4">It's been {info.diffDays} days since your last donation. You can donate today!</p>
                <a href="/Hospitals" className="inline-block bg-green-500 text-white px-6 py-2.5 rounded-full text-sm font-semibold hover:bg-green-600 transition-colors">
                    Find Hospital Now →
                </a>
            </motion.div>
        );
    }

    const hrs = info.daysLeft * 24;
    const hh = Math.floor(hrs % 24);
    const mm = now.getMinutes();

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="bg-card border border-white/5 rounded-2xl p-6">
            <h3 className="text-white font-semibold mb-6 flex items-center gap-2">
                <Clock className="w-4 h-4 text-primary" /> Next Eligible Date
            </h3>
            <div className="flex items-center gap-6">
                {/* Ring */}
                <div className="relative flex-shrink-0">
                    <CountdownRing daysLeft={info.daysLeft} />
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="font-display text-2xl font-bold text-primary">{info.daysLeft}</span>
                        <span className="text-white/40 text-xs">days left</span>
                    </div>
                </div>
                {/* Info */}
                <div className="flex-1">
                    <div className="space-y-3">
                        <div>
                            <p className="text-white/40 text-xs mb-1">Last Donated</p>
                            <p className="text-white text-sm font-semibold">{format(new Date(lastDonation.donated_at || lastDonation.created_date), 'dd MMM yyyy')}</p>
                        </div>
                        <div>
                            <p className="text-white/40 text-xs mb-1">Next Eligible On</p>
                            <p className="text-primary text-sm font-semibold flex items-center gap-1">
                                <Calendar className="w-3 h-3" />{format(info.nextEligible, 'dd MMM yyyy')}
                            </p>
                        </div>
                        <div>
                            <p className="text-white/40 text-xs mb-1">Days Since Last</p>
                            <p className="text-white/60 text-sm">{info.diffDays} of 90 days</p>
                        </div>
                    </div>
                    {/* Mini progress */}
                    <div className="mt-4">
                        <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden">
                            <motion.div className="h-full bg-primary rounded-full"
                                initial={{ width: 0 }} animate={{ width: `${(info.diffDays / 90) * 100}%` }} transition={{ duration: 1 }} />
                        </div>
                        <p className="text-white/25 text-xs mt-1">{info.diffDays}/90 days recovery</p>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}