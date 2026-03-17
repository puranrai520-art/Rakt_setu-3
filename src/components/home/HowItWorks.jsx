import { motion } from 'framer-motion';
import { UserPlus, Bell, Droplets } from 'lucide-react';

const steps = [
    { icon: UserPlus, step: '01', title: 'Register as Donor', desc: 'Complete a quick eligibility check and create your donor profile in under 2 minutes.' },
    { icon: Bell, step: '02', title: 'Get Emergency Alerts', desc: 'Receive instant notifications when someone nearby needs your blood type urgently.' },
    { icon: Droplets, step: '03', title: 'Donate & Save Lives', desc: 'Visit the hospital or blood bank and make your life-saving donation. Track your impact.' },
];

export default function HowItWorks() {
    return (
        <section className="py-20">
            <div className="max-w-7xl mx-auto px-4 md:px-6">
                <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                    className="text-center mb-14">
                    <h2 className="font-display text-3xl md:text-4xl font-bold text-white mb-4">How RaktSetu Works</h2>
                    <p className="text-white/50 text-lg">Simple. Fast. Life-saving.</p>
                </motion.div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
                    {/* connector line */}
                    <div className="hidden md:block absolute top-16 left-1/4 right-1/4 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
                    {steps.map((s, i) => (
                        <motion.div key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }} transition={{ delay: i * 0.15 }}
                            className="flex flex-col items-center text-center">
                            <div className="w-16 h-16 bg-primary/10 border border-primary/30 rounded-2xl flex items-center justify-center mb-6 relative">
                                <s.icon className="w-8 h-8 text-primary" />
                                <span className="absolute -top-2 -right-2 w-6 h-6 bg-primary rounded-full text-white text-xs font-bold flex items-center justify-center">
                                    {i + 1}
                                </span>
                            </div>
                            <span className="text-primary/40 text-xs font-mono mb-2">{s.step}</span>
                            <h3 className="text-white font-semibold text-lg mb-3">{s.title}</h3>
                            <p className="text-white/50 text-sm leading-relaxed">{s.desc}</p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}