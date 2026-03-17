import { motion } from 'framer-motion';
import { Lock } from 'lucide-react';

const ALL_BADGES = [
    { id: 'first_drop', emoji: '🩸', title: 'First Drop', desc: 'Complete your first donation', req: 1, color: 'from-red-500/20 to-red-900/10', border: 'border-red-500/30' },
    { id: 'life_guardian', emoji: '💚', title: 'Life Guardian', desc: 'Donate 3 times', req: 3, color: 'from-green-500/20 to-green-900/10', border: 'border-green-500/30' },
    { id: 'hero_donor', emoji: '⭐', title: 'Hero Donor', desc: 'Donate 5 times', req: 5, color: 'from-yellow-500/20 to-yellow-900/10', border: 'border-yellow-500/30' },
    { id: 'life_saver', emoji: '🦸', title: 'Life Saver', desc: 'Donate 7 times', req: 7, color: 'from-blue-500/20 to-blue-900/10', border: 'border-blue-500/30' },
    { id: 'champion', emoji: '🏆', title: 'Blood Champion', desc: 'Donate 10 times', req: 10, color: 'from-primary/20 to-red-900/10', border: 'border-primary/30' },
    { id: 'legend', emoji: '👑', title: 'Blood Legend', desc: 'Donate 20 times', req: 20, color: 'from-purple-500/20 to-purple-900/10', border: 'border-purple-500/30' },
];

const MILESTONES = [1, 3, 5, 7, 10, 20];

export default function BadgesPanel({ donationCount, totalUnits }) {
    const livesSaved = totalUnits * 3;
    const nextMilestone = MILESTONES.find(m => m > donationCount) || 20;
    const progress = donationCount / nextMilestone * 100;

    return (
        <div className="space-y-6">
            {/* RaktScore */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                className="bg-gradient-to-br from-primary/15 to-transparent border border-primary/20 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <p className="text-white/40 text-xs uppercase tracking-wider mb-1">RaktScore™</p>
                        <div className="font-display text-5xl font-bold text-primary">{Math.min(donationCount * 100, 2000)}</div>
                    </div>
                    <div className="text-right">
                        <div className="text-4xl mb-1">
                            {donationCount >= 20 ? '👑' : donationCount >= 10 ? '🏆' : donationCount >= 7 ? '🦸' : donationCount >= 5 ? '⭐' : donationCount >= 3 ? '💚' : donationCount >= 1 ? '🩸' : '🔒'}
                        </div>
                        <p className="text-white/40 text-xs">
                            {donationCount >= 20 ? 'Blood Legend' : donationCount >= 10 ? 'Blood Champion' : donationCount >= 7 ? 'Life Saver' : donationCount >= 5 ? 'Hero Donor' : donationCount >= 3 ? 'Life Guardian' : donationCount >= 1 ? 'First Drop' : 'No badge yet'}
                        </p>
                    </div>
                </div>
                <div className="grid grid-cols-3 gap-4 text-center pt-4 border-t border-white/5">
                    <div><div className="text-white font-bold text-lg">{donationCount}</div><div className="text-white/40 text-xs">Donations</div></div>
                    <div><div className="text-white font-bold text-lg">{totalUnits}</div><div className="text-white/40 text-xs">Units</div></div>
                    <div><div className="text-yellow-400 font-bold text-lg">{livesSaved}</div><div className="text-white/40 text-xs">Lives Saved</div></div>
                </div>
            </motion.div>

            {/* Progress to next milestone */}
            {donationCount < 20 && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
                    className="bg-card border border-white/5 rounded-2xl p-5">
                    <div className="flex justify-between items-center mb-3">
                        <p className="text-white/60 text-sm">Progress to next milestone</p>
                        <p className="text-primary text-sm font-bold">{donationCount} / {nextMilestone}</p>
                    </div>
                    <div className="w-full bg-white/5 rounded-full h-3 overflow-hidden">
                        <motion.div className="h-full bg-gradient-to-r from-primary to-red-400 rounded-full"
                            initial={{ width: 0 }} animate={{ width: `${Math.min(progress, 100)}%` }} transition={{ duration: 1, ease: 'easeOut' }} />
                    </div>
                    <p className="text-white/30 text-xs mt-2">{nextMilestone - donationCount} more donation{nextMilestone - donationCount !== 1 ? 's' : ''} to unlock next badge</p>
                </motion.div>
            )}

            {/* Badges grid */}
            <div>
                <h3 className="text-white/60 text-xs uppercase tracking-wider mb-4">Achievement Badges</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {ALL_BADGES.map((badge, i) => {
                        const unlocked = donationCount >= badge.req;
                        return (
                            <motion.div key={badge.id}
                                initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.06 }}
                                className={`relative rounded-xl p-4 border text-center transition-all ${unlocked
                                        ? `bg-gradient-to-br ${badge.color} ${badge.border}`
                                        : 'bg-card border-white/5 opacity-40 grayscale'
                                    }`}>
                                {!unlocked && (
                                    <div className="absolute top-2 right-2">
                                        <Lock className="w-3 h-3 text-white/30" />
                                    </div>
                                )}
                                <div className="text-3xl mb-2">{badge.emoji}</div>
                                <p className={`text-xs font-semibold ${unlocked ? 'text-white' : 'text-white/50'}`}>{badge.title}</p>
                                <p className="text-white/30 text-xs mt-0.5">{badge.desc}</p>
                                {unlocked && (
                                    <div className="absolute top-2 left-2 w-2 h-2 bg-green-400 rounded-full" />
                                )}
                            </motion.div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}