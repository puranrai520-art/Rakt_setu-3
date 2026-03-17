import { useState } from 'react';
import { motion } from 'framer-motion';

const bloodGroups = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];

const compatibility = {
    'O-': { canDonateTo: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'], canReceiveFrom: ['O-'] },
    'O+': { canDonateTo: ['O+', 'A+', 'B+', 'AB+'], canReceiveFrom: ['O-', 'O+'] },
    'A-': { canDonateTo: ['A-', 'A+', 'AB-', 'AB+'], canReceiveFrom: ['O-', 'A-'] },
    'A+': { canDonateTo: ['A+', 'AB+'], canReceiveFrom: ['O-', 'O+', 'A-', 'A+'] },
    'B-': { canDonateTo: ['B-', 'B+', 'AB-', 'AB+'], canReceiveFrom: ['O-', 'B-'] },
    'B+': { canDonateTo: ['B+', 'AB+'], canReceiveFrom: ['O-', 'O+', 'B-', 'B+'] },
    'AB-': { canDonateTo: ['AB-', 'AB+'], canReceiveFrom: ['O-', 'A-', 'B-', 'AB-'] },
    'AB+': { canDonateTo: ['AB+'], canReceiveFrom: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'] },
};

export default function CompatibilityChart() {
    const [selected, setSelected] = useState('O+');
    const info = compatibility[selected];

    return (
        <section className="py-20 bg-black/40">
            <div className="max-w-5xl mx-auto px-4 md:px-6">
                <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                    className="text-center mb-12">
                    <h2 className="font-display text-3xl md:text-4xl font-bold text-white mb-4">Blood Type Compatibility</h2>
                    <p className="text-white/50">Select your blood type to see who you can donate to and receive from</p>
                </motion.div>

                {/* Blood group selector */}
                <div className="flex flex-wrap justify-center gap-3 mb-10">
                    {bloodGroups.map(bg => (
                        <button key={bg} onClick={() => setSelected(bg)}
                            className={`w-14 h-14 rounded-xl font-bold text-sm transition-all ${selected === bg
                                    ? 'bg-primary text-white shadow-lg shadow-primary/30 scale-110'
                                    : 'bg-card border border-white/10 text-white/60 hover:border-primary/40 hover:text-white'
                                }`}>
                            {bg}
                        </button>
                    ))}
                </div>

                {/* Result */}
                <motion.div key={selected} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                    className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-card border border-white/5 rounded-xl p-6">
                        <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                            <span className="w-3 h-3 bg-primary rounded-full" />
                            <span className="text-primary font-bold">{selected}</span> can donate to:
                        </h3>
                        <div className="flex flex-wrap gap-2">
                            {info.canDonateTo.map(bg => (
                                <span key={bg} className="bg-primary/10 border border-primary/20 text-primary px-3 py-1 rounded-full text-sm font-semibold">{bg}</span>
                            ))}
                        </div>
                    </div>
                    <div className="bg-card border border-white/5 rounded-xl p-6">
                        <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                            <span className="w-3 h-3 bg-blue-500 rounded-full" />
                            <span className="text-primary font-bold">{selected}</span> can receive from:
                        </h3>
                        <div className="flex flex-wrap gap-2">
                            {info.canReceiveFrom.map(bg => (
                                <span key={bg} className="bg-blue-500/10 border border-blue-500/20 text-blue-400 px-3 py-1 rounded-full text-sm font-semibold">{bg}</span>
                            ))}
                        </div>
                    </div>
                </motion.div>

                {selected === 'O-' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        className="mt-6 bg-primary/10 border border-primary/20 rounded-xl p-4 text-center">
                        <span className="text-primary font-semibold">🌟 Universal Donor! </span>
                        <span className="text-white/70 text-sm">O- blood can be given to anyone in an emergency.</span>
                    </motion.div>
                )}
                {selected === 'AB+' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        className="mt-6 bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 text-center">
                        <span className="text-blue-400 font-semibold">🌟 Universal Recipient! </span>
                        <span className="text-white/70 text-sm">AB+ can receive blood from any blood type.</span>
                    </motion.div>
                )}
            </div>
        </section>
    );
}