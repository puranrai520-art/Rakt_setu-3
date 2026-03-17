import { Phone, Clock, MapPin, CheckCircle, Navigation, User, Heart, Weight } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const urgencyConfig = {
    critical: { color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/30', label: '🔴 CRITICAL' },
    urgent: { color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/30', label: '🟠 URGENT' },
    normal: { color: 'text-green-400', bg: 'bg-green-500/10', border: 'border-green-500/30', label: '🟢 NORMAL' },
};

const genderLabels = { male: 'Male', female: 'Female', other: 'Other' };

export default function BloodRequestCard({ request, onFulfill, dimmed }) {
    const cfg = urgencyConfig[request.urgency] || urgencyConfig.urgent;
    const timeAgo = request.created_date ? formatDistanceToNow(new Date(request.created_date), { addSuffix: true }) : '';
    const mapsUrl = request.latitude && request.longitude
        ? `https://www.google.com/maps?q=${request.latitude},${request.longitude}`
        : null;

    return (
        <div className={`bg-card border rounded-xl p-5 transition-colors ${dimmed ? 'opacity-50 border-white/5' : `${cfg.border} hover:bg-card/80`}`}>
            <div className="flex flex-col gap-4">
                <div className="flex items-start gap-4">
                    {/* Blood group */}
                    <div className={`w-14 h-14 rounded-xl ${cfg.bg} border ${cfg.border} flex items-center justify-center flex-shrink-0`}>
                        <span className={`${cfg.color} font-display font-bold text-lg`}>{request.blood_group}</span>
                    </div>
                    {/* Info */}
                    <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                            <h3 className="text-white font-semibold">{request.patient_name}</h3>
                            {request.gender && <span className="text-xs text-white/40">({genderLabels[request.gender] || request.gender})</span>}
                            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.color}`}>{cfg.label}</span>
                            {request.status !== 'open' && (
                                <span className="text-xs bg-green-500/10 text-green-400 border border-green-500/20 px-2 py-0.5 rounded-full">
                                    {request.status === 'fulfilled' ? '✅ Fulfilled' : 'Closed'}
                                </span>
                            )}
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-white/50 text-sm">
                            <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{request.hospital_name}</span>
                            <span>{request.units_needed || 1} unit{(request.units_needed || 1) > 1 ? 's' : ''} needed</span>
                            {timeAgo && <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{timeAgo}</span>}
                        </div>
                        {/* Extra details row */}
                        <div className="flex flex-wrap items-center gap-3 text-white/40 text-xs mt-1.5">
                            {request.hemoglobin && <span className="flex items-center gap-1"><Heart className="w-3 h-3" /> Hb: {request.hemoglobin} g/dL</span>}
                            {request.weight && <span className="flex items-center gap-1"><Weight className="w-3 h-3" /> {request.weight} kg</span>}
                        </div>
                        {request.notes && <p className="text-white/40 text-xs mt-2">{request.notes}</p>}
                    </div>
                </div>
                {/* Actions */}
                {!dimmed && request.status === 'open' && (
                    <div className="flex flex-wrap gap-2">
                        {request.contact_phone && (
                            <a href={`tel:${request.contact_phone}`}
                                className="flex items-center gap-2 bg-white/10 border border-white/10 text-white px-4 py-2 rounded-full text-sm hover:bg-white/20 transition-colors">
                                <Phone className="w-4 h-4" /> {request.contact_phone}
                            </a>
                        )}
                        {mapsUrl && (
                            <a href={mapsUrl} target="_blank" rel="noopener noreferrer"
                                className="flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 text-blue-400 px-4 py-2 rounded-full text-sm hover:bg-blue-500/20 transition-colors">
                                <Navigation className="w-4 h-4" /> Track Location
                            </a>
                        )}
                        {onFulfill && (
                            <button onClick={onFulfill}
                                className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-full text-sm hover:bg-primary/90 transition-colors">
                                <CheckCircle className="w-4 h-4" /> I Can Donate
                            </button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}