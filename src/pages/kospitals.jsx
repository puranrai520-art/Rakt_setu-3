import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { Hospital, BloodCenter } from '@/lib/database';
import { Search, Phone, MapPin, Droplets, Building2, CheckCircle } from 'lucide-react';
import HospitalCard from '@/components/hospitals/HospitalCard';
import BloodCenterCard from '@/components/hospitals/BloodCenterCard';

export default function Hospitals() {
    const [tab, setTab] = useState('hospitals');
    const [search, setSearch] = useState('');

    const { data: hospitals = [], isLoading: loadingH } = useQuery({
        queryKey: ['hospitals'],
        queryFn: () => Hospital.list(),
    });
    const { data: centers = [], isLoading: loadingC } = useQuery({
        queryKey: ['blood_centers'],
        queryFn: () => BloodCenter.list(),
    });

    const filteredHospitals = hospitals.filter(h =>
        h.name?.toLowerCase().includes(search.toLowerCase()) ||
        h.location?.toLowerCase().includes(search.toLowerCase()) ||
        h.address?.toLowerCase().includes(search.toLowerCase())
    );

    const filteredCenters = centers.filter(c =>
        c.name?.toLowerCase().includes(search.toLowerCase()) ||
        c.district?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="min-h-screen bg-background py-12">
            <div className="max-w-7xl mx-auto px-4 md:px-6">
                {/* Header */}
                <div className="text-center mb-10">
                    <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                        className="font-display text-3xl md:text-5xl font-bold text-white mb-4">
                        Hospitals & Blood Centers
                    </motion.h1>
                    <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                        className="text-white/50 text-lg">All registered hospitals and blood donation centers in Kanpur</motion.p>
                </div>

                {/* Map */}
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
                    className="mb-10 rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
                    <iframe
                        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d114312.51528009187!2d80.25598103996941!3d26.44715007162656!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x399c4770b127c46f%3A0x1778302a9fbe7b41!2sKanpur%2C%20Uttar%20Pradesh!5e0!3m2!1sen!2sin!4v1773767413430!5m2!1sen!2sin"
                        width="100%" height="300" className="sm:h-[400px]" style={{ border: 0 }} allowFullScreen loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade" title="Kanpur Map"
                    />
                </motion.div>

                {/* Search + Tabs */}
                <div className="flex flex-col md:flex-row gap-4 mb-8">
                    <div className="relative flex-1">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                        <input
                            className="w-full bg-card border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-primary/50 text-sm"
                            placeholder="Search hospitals, locations..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>
                    <div className="flex gap-2">
                        <button onClick={() => setTab('hospitals')}
                            className={`px-5 py-3 rounded-xl text-sm font-semibold transition-colors flex items-center gap-2 ${tab === 'hospitals' ? 'bg-primary text-white' : 'bg-card border border-white/10 text-white/60 hover:text-white'}`}>
                            <Building2 className="w-4 h-4" /> Hospitals ({hospitals.length})
                        </button>
                        <button onClick={() => setTab('centers')}
                            className={`px-5 py-3 rounded-xl text-sm font-semibold transition-colors flex items-center gap-2 ${tab === 'centers' ? 'bg-primary text-white' : 'bg-card border border-white/10 text-white/60 hover:text-white'}`}>
                            <Droplets className="w-4 h-4" /> Blood Centers ({centers.length})
                        </button>
                    </div>
                </div>

                {/* Content */}
                {tab === 'hospitals' ? (
                    loadingH ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {[...Array(6)].map((_, i) => <div key={i} className="h-40 bg-card border border-white/5 rounded-xl animate-pulse" />)}
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {filteredHospitals.map((h, i) => <HospitalCard key={h.id} hospital={h} index={i} />)}
                        </div>
                    )
                ) : (
                    loadingC ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {[...Array(6)].map((_, i) => <div key={i} className="h-40 bg-card border border-white/5 rounded-xl animate-pulse" />)}
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {filteredCenters.map((c, i) => <BloodCenterCard key={c.id} center={c} index={i} />)}
                        </div>
                    )
                )}
            </div>
        </div>
    );
}