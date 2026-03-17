import { motion } from 'framer-motion';
import { MapPin, Phone, Droplets, Navigation } from 'lucide-react';

export default function HospitalCard({ hospital, index }) {
    const mapsQuery = encodeURIComponent(`${hospital.name}, ${hospital.location || ''}, Kanpur`);
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;

    return (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.03 }}
            className="bg-card border border-white/5 rounded-xl p-5 hover:border-primary/20 transition-colors group">
            <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                    <span className="text-lg">🏥</span>
                </div>
                <div className="flex gap-2">
                    {hospital.has_blood_bank && (
                        <span className="text-xs bg-primary/10 text-primary border border-primary/20 px-2 py-0.5 rounded-full flex items-center gap-1">
                            <Droplets className="w-3 h-3" /> Blood Bank
                        </span>
                    )}
                </div>
            </div>
            <h3 className="text-white font-semibold text-sm mb-2 group-hover:text-primary transition-colors leading-tight">
                {hospital.name}
            </h3>
            {hospital.location && (
                <p className="text-white/50 text-xs flex items-center gap-1 mb-1">
                    <MapPin className="w-3 h-3 flex-shrink-0" /> {hospital.location}
                </p>
            )}
            {hospital.address && (
                <p className="text-white/30 text-xs leading-relaxed mb-3">{hospital.address}</p>
            )}
            <div className="flex flex-wrap gap-2 mt-3">
                {hospital.phone && (
                    <a href={`tel:${hospital.phone}`}
                        className="flex items-center gap-1.5 bg-green-500/10 border border-green-500/20 text-green-400 px-3 py-1.5 rounded-full text-xs font-medium hover:bg-green-500/20 transition-colors">
                        <Phone className="w-3 h-3" /> {hospital.phone}
                    </a>
                )}
                <a href={mapsUrl} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-1.5 bg-blue-500/10 border border-blue-500/20 text-blue-400 px-3 py-1.5 rounded-full text-xs font-medium hover:bg-blue-500/20 transition-colors">
                    <Navigation className="w-3 h-3" /> Directions
                </a>
            </div>
        </motion.div>
    );
}