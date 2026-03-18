import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function BloodLoader() {
    const [step, setStep] = useState('drop');

    useEffect(() => {
        const t1 = setTimeout(() => setStep('morph'), 1800);
        const t2 = setTimeout(() => setStep('logo'), 2400);
        return () => { clearTimeout(t1); clearTimeout(t2); };
    }, []);

    return (
        <div className="fixed inset-0 flex items-center justify-center bg-black z-50">
            <div className="relative">
                {/* Blood drop floating */}
                <AnimatePresence mode="wait">
                    {step === 'drop' && (
                        <motion.div
                            initial={{ scale: 0, rotate: -180 }}
                            animate={{ scale: 1, rotate: 0, y: [0, -12, 0] }}
                            transition={{ duration: 0.6, y: { repeat: Infinity, duration: 1.2, ease: 'easeInOut' } }}
                            exit={{ scale: 0, rotate: 180, opacity: 0 }}
                            className="text-[120px] filter drop-shadow-[0_0_40px_rgba(220,38,38,0.6)]"
                        >
                            🩸
                        </motion.div>
                    )}

                    {/* Morphing phase */}
                    {step === 'morph' && (
                        <motion.div
                            initial={{ scale: 1.2, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.8, opacity: 0 }}
                            transition={{ duration: 0.5 }}
                            className="relative"
                        >
                            <motion.div
                                animate={{ rotate: [0, 360] }}
                                transition={{ duration: 0.6 }}
                                className="w-24 h-24 bg-gradient-to-br from-primary to-red-700 rounded-full flex items-center justify-center shadow-2xl shadow-primary/30"
                            >
                                <motion.div
                                    animate={{ scale: [1, 1.3, 1] }}
                                    transition={{ duration: 0.6 }}
                                    className="w-12 h-12 bg-white/20 rounded-full"
                                />
                            </motion.div>
                        </motion.div>
                    )}

                    {/* Logo text */}
                    {step === 'logo' && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.5 }}
                            className="text-center"
                        >
                            <h1 className="font-display text-5xl md:text-6xl font-bold tracking-tight">
                                <motion.span
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.1 }}
                                    className="text-white"
                                >
                                    Rakt
                                </motion.span>
                                <motion.span
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.15 }}
                                    className="text-primary"
                                >
                                    Setu
                                </motion.span>
                            </h1>
                            <motion.p
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.3 }}
                                className="text-white/40 text-sm mt-2"
                            >
                                रक्तदान महादान
                            </motion.p>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Pulse rings */}
                {step === 'drop' && (
                    <>
                        <motion.div
                            animate={{ scale: [1, 1.8], opacity: [0.6, 0] }}
                            transition={{ repeat: Infinity, duration: 1.5 }}
                            className="absolute inset-0 border-2 border-primary rounded-full"
                        />
                        <motion.div
                            animate={{ scale: [1, 1.5], opacity: [0.4, 0] }}
                            transition={{ repeat: Infinity, duration: 1.5, delay: 0.3 }}
                            className="absolute inset-0 border border-primary/50 rounded-full"
                        />
                    </>
                )}
            </div>
        </div>
    );
}
