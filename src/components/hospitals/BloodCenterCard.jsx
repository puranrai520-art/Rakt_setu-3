import { motion } from 'framer-motion';
import { Phone, MapPin, Droplets, Users, Navigation } from 'lucide-react';

const typeColors = {
    'Charitable': 'text-green-400 bg-green-500/10 border-green-500/20',
    'Hospital Based': 'text-blue-400 bg-blue-500/10 border-blue-500/20',
    'Private': 'text-purple-400 bg-purple-500/10 border-purple-500/20',
    'Government': 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20',
    'Voluntary': 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
};

export default function BloodCenterCard({ center, index }) {
    const colorClass = typeColors[center.type] || typeColors['Charitable'];
    const mapsQuery = encodeURIComponent(`${center.name}, ${center.district || 'Kanpur'}`);
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;

    return (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.03 }}
            className="bg-card border border-white/5 rounded-xl p-5 hover:border-primary/20 transition-colors group">
            <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Droplets className="w-5 h-5 text-primary" />
                </div>
                {center.type && (
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${colorClass}`}>{center.type}</span>
                )}
            </div>
            <h3 className="text-white font-semibold text-sm mb-2 group-hover:text-primary transition-colors leading-tight">
                {center.name}
            </h3>
            {center.district && (
                <p className="text-white/50 text-xs flex items-center gap-1 mb-2">
                    <MapPin className="w-3 h-3" /> {center.district}
                </p>
            )}
            {center.contact_person && center.contact_person !== 'Not Available' && (
                <p className="text-white/40 text-xs flex items-center gap-1 mb-2">
                    <Users className="w-3 h-3" /> {center.contact_person}
                </p>
            )}
            <div className="flex flex-wrap gap-2 mt-3">
                {center.mobile && center.mobile !== 'Not Available' && (
                    <a href={`tel:${center.mobile}`}
                        className="flex items-center gap-1.5 bg-green-500/10 border border-green-500/20 text-green-400 px-3 py-1.5 rounded-full text-xs font-medium hover:bg-green-500/20 transition-colors">
                        <Phone className="w-3 h-3" /> {center.mobile}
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