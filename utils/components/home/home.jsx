import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Hospital, Droplets, Users, Heart } from 'lucide-react';

export default function StatsSection() {
    const { data: hospitals = [] } = useQuery({
        queryKey: ['hospitals_count'],
        queryFn: () => base44.entities.Hospital.list(),
    });
    const { data: centers = [] } = useQuery({
        queryKey: ['centers_count'],
        queryFn: () => base44.entities.BloodCenter.list(),
    });
    const { data: donations = [] } = useQuery({
        queryKey: ['donations_count'],
        queryFn: () => base44.entities.Donation.list(),
    });

    const stats = [
        { icon: Hospital, value: hospitals.length || 33, label: 'Hospitals', suffix: '+' },
        { icon: Droplets, value: centers.length || 31, label: 'Blood Centers', suffix: '+' },
        { icon: Heart, value: donations.length || 0, label: 'Donations Made', suffix: '' },
        { icon: Users, value: '24/7', label: 'Emergency Support', suffix: '' },
    ];

    return (
        <section className="py-16 border-y border-white/5">
            <div className="max-w-7xl mx-auto px-4 md:px-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    {stats.map((s, i) => (
                        <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                            className="text-center">
                            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-3">
                                <s.icon className="w-6 h-6 text-primary" />
                            </div>
                            <div className="font-display text-3xl md:text-4xl font-bold text-white">
                                {s.value}{s.suffix}
                            </div>
                            <div className="text-white/50 text-sm mt-1">{s.label}</div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}