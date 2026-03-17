import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Droplets, Users, Heart, Hospital, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import HeroSection from '../components/home/HeroSection';
import StatsSection from '../components/home/StatsSection';
import CompatibilityChart from '../components/home/CompatibilityChart';
import HowItWorks from '../components/home/HowItWorks';
import EmergencyBanner from '../components/home/EmergencyBanner';

export default function Home() {
    const { data: requests = [] } = useQuery({
        queryKey: ['blood_requests_open'],
        queryFn: () => base44.entities.BloodRequest.filter({ status: 'open' }),
    });

    const criticalRequests = requests.filter(r => r.urgency === 'critical');

    return (
        <div className="bg-background">
            {criticalRequests.length > 0 && <EmergencyBanner requests={criticalRequests} />}
            <HeroSection requestCount={requests.length} />
            <StatsSection />
            <HowItWorks />
            <CompatibilityChart />
            <WhyDonate />
            <CTASection />
        </div>
    );
}

function WhyDonate() {
    const reasons = [
        { icon: Heart, title: 'Save Up to 3 Lives', desc: 'One donation can save up to 3 lives through component separation.' },
        { icon: Droplets, title: 'Blood Expires', desc: 'Red blood cells last only 42 days. Constant supply is critical.' },
        { icon: Users, title: 'Every 2 Seconds', desc: 'Someone in India needs blood every 2 seconds.' },
        { icon: CheckCircle, title: 'Free Health Check', desc: 'Donors get a free mini health check at every donation.' },
    ];

    return (
        <section className="py-20 bg-black/40">
            <div className="max-w-7xl mx-auto px-4 md:px-6">
                <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
                    <h2 className="font-display text-3xl md:text-4xl font-bold text-white mb-4">Why Donate Blood?</h2>
                    <p className="text-white/50 text-lg">Your single act of kindness can change everything</p>
                </motion.div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {reasons.map((r, i) => (
                        <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                            className="bg-card border border-white/5 rounded-xl p-6 hover:border-primary/30 transition-colors">
                            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
                                <r.icon className="w-6 h-6 text-primary" />
                            </div>
                            <h3 className="text-white font-semibold mb-2">{r.title}</h3>
                            <p className="text-white/50 text-sm leading-relaxed">{r.desc}</p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}

function CTASection() {
    return (
        <section className="py-24 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-transparent" />
            <div className="max-w-3xl mx-auto px-4 text-center relative z-10">
                <motion.div initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}>
                    <div className="text-6xl mb-6">🩸</div>
                    <h2 className="font-display text-4xl md:text-5xl font-bold text-white mb-6">
                        Be the Reason Someone Lives Today
                    </h2>
                    <p className="text-white/60 text-lg mb-10">
                        Check your eligibility and register as a blood donor in under 2 minutes.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link to="/Eligibility" className="bg-primary text-white font-semibold px-8 py-4 rounded-full hover:bg-primary/90 transition-all flex items-center justify-center gap-2">
                            Check Eligibility <ArrowRight className="w-5 h-5" />
                        </Link>
                        <Link to="/FindBlood" className="bg-white/10 border border-white/20 text-white font-semibold px-8 py-4 rounded-full hover:bg-white/20 transition-all">
                            Request Blood
                        </Link>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}