import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { BloodRequest } from '@/lib/database';
import { useToast } from '@/components/ui/use-toast';
import {
    Building2, Droplets, Phone, Clock, MapPin, Navigation, User, Heart,
    Weight, AlertTriangle, Bell, Filter, FileText, RefreshCw, CheckCircle,
    Search, Volume2, VolumeX
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { playNotificationPop } from '@/lib/buzzer';
import PatientReport from '@/components/blood/PatientReport';

const urgencyConfig = {
    critical: { color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/30', label: 'CRITICAL', dot: 'bg-red-500' },
    urgent: { color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/30', label: 'URGENT', dot: 'bg-orange-500' },
    normal: { color: 'text-green-400', bg: 'bg-green-500/10', border: 'border-green-500/30', label: 'NORMAL', dot: 'bg-green-500' },
};

const genderLabels = { male: 'Male', female: 'Female', other: 'Other' };

function RequestRow({ request, onViewReport, isNew }) {
    const cfg = urgencyConfig[request.urgency] || urgencyConfig.urgent;
    const timeAgo = request.created_date ? formatDistanceToNow(new Date(request.created_date), { addSuffix: true }) : 'Just now';
    const mapsUrl = request.latitude && request.longitude
        ? `https://www.google.com/maps?q=${request.latitude},${request.longitude}` : null;

    return (
        <motion.div
            initial={isNew ? { opacity: 0, y: -20, scale: 0.98 } : { opacity: 1, y: 0 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.35 }}
            className={`bg-card border rounded-xl p-4 sm:p-5 transition-all ${cfg.border} ${isNew ? 'ring-1 ring-primary/30' : ''}`}
        >
            <div className="flex flex-col sm:flex-row gap-4">
                {/* Blood group badge */}
                <div className={`w-14 h-14 rounded-xl ${cfg.bg} border ${cfg.border} flex items-center justify-center flex-shrink-0 self-start`}>
                    <span className={`${cfg.color} font-display font-bold text-lg`}>{request.blood_group}</span>
                </div>

                {/* Patient details */}
                <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        <h3 className="text-white font-semibold text-sm sm:text-base">{request.patient_name || 'Unknown Patient'}</h3>
                        {request.gender && (
                            <span className="text-[10px] text-white/40 bg-white/5 px-1.5 py-0.5 rounded">
                                {genderLabels[request.gender] || request.gender}
                            </span>
                        )}
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.color} flex items-center gap-1`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot} ${request.urgency === 'critical' ? 'animate-pulse' : ''}`} />
                            {cfg.label}
                        </span>
                    </div>

                    {/* Info grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 text-xs text-white/50 mb-2">
                        <span className="flex items-center gap-1.5"><MapPin className="w-3 h-3 text-white/30" />{request.hospital_name || 'Hospital not specified'}</span>
                        <span className="flex items-center gap-1.5"><Droplets className="w-3 h-3 text-white/30" />{request.units_needed || 1} unit{(request.units_needed || 1) > 1 ? 's' : ''} needed</span>
                        <span className="flex items-center gap-1.5"><Clock className="w-3 h-3 text-white/30" />{timeAgo}</span>
                        {request.contact_phone && <span className="flex items-center gap-1.5"><Phone className="w-3 h-3 text-white/30" />{request.contact_phone}</span>}
                        {request.hemoglobin && <span className="flex items-center gap-1.5"><Heart className="w-3 h-3 text-white/30" />Hb: {request.hemoglobin} g/dL</span>}
                        {request.weight && <span className="flex items-center gap-1.5"><Weight className="w-3 h-3 text-white/30" />{request.weight} kg</span>}
                    </div>

                    {request.notes && (
                        <p className="text-white/35 text-xs bg-white/3 rounded-lg px-3 py-1.5 mt-1">{request.notes}</p>
                    )}
                </div>

                {/* Actions */}
                <div className="flex sm:flex-col gap-2 flex-shrink-0 self-start">
                    {request.contact_phone && (
                        <a href={`tel:${request.contact_phone}`}
                            className="flex items-center gap-1.5 bg-green-500/10 border border-green-500/20 text-green-400 px-3 py-2 rounded-lg text-xs font-medium hover:bg-green-500/20 transition-colors">
                            <Phone className="w-3.5 h-3.5" /> Call
                        </a>
                    )}
                    {mapsUrl && (
                        <a href={mapsUrl} target="_blank" rel="noopener noreferrer"
                            className="flex items-center gap-1.5 bg-blue-500/10 border border-blue-500/20 text-blue-400 px-3 py-2 rounded-lg text-xs font-medium hover:bg-blue-500/20 transition-colors">
                            <Navigation className="w-3.5 h-3.5" /> Map
                        </a>
                    )}
                    <button onClick={() => onViewReport(request)}
                        className="flex items-center gap-1.5 bg-white/5 border border-white/10 text-white/50 px-3 py-2 rounded-lg text-xs font-medium hover:text-white hover:bg-white/10 transition-colors">
                        <FileText className="w-3.5 h-3.5" /> Report
                    </button>
                </div>
            </div>
        </motion.div>
    );
}

export default function HospitalDashboard() {
    const [tab, setTab] = useState('hospital');
    const [filterGroup, setFilterGroup] = useState('All');
    const [filterUrgency, setFilterUrgency] = useState('All');
    const [search, setSearch] = useState('');
    const [reportRequest, setReportRequest] = useState(null);
    const [newIds, setNewIds] = useState(new Set());
    const [soundOn, setSoundOn] = useState(true);
    const { toast } = useToast();
    const qc = useQueryClient();

    const { data: requests = [], isLoading } = useQuery({
        queryKey: ['hospital_dashboard_requests'],
        queryFn: () => BloodRequest.list('-created_date'),
        refetchInterval: 10000,
    });

    // Real-time subscription
    useEffect(() => {
        let unsubscribe = null;
        const setupSubscription = async () => {
            unsubscribe = await BloodRequest.subscribe((event) => {
                if (event.type === 'create' && event.data) {
                    qc.invalidateQueries({ queryKey: ['hospital_dashboard_requests'] });
                    setNewIds(prev => new Set([...prev, event.data.id]));
                    if (soundOn) playNotificationPop();
                    toast({
                        title: `🆘 New ${event.data.blood_group || ''} Request!`,
                        description: `${event.data.patient_name || 'Patient'} needs blood at ${event.data.hospital_name || 'hospital'}`,
                    });
                    // Clear "new" highlight after 8s
                    setTimeout(() => {
                        setNewIds(prev => { const n = new Set(prev); n.delete(event.data.id); return n; });
                    }, 8000);
                }
                if (event.type === 'update' || event.type === 'delete') {
                    qc.invalidateQueries({ queryKey: ['hospital_dashboard_requests'] });
                }
            });
        };
        setupSubscription();
        return () => {
            if (typeof unsubscribe === 'function') unsubscribe();
        };
    }, [qc, toast, soundOn]);

    const openRequests = requests.filter(r => r.status === 'open');

    const filtered = openRequests.filter(r => {
        if (filterGroup !== 'All' && r.blood_group !== filterGroup) return false;
        if (filterUrgency !== 'All' && r.urgency !== filterUrgency) return false;
        if (search) {
            const s = search.toLowerCase();
            const match = [r.patient_name, r.hospital_name, r.blood_group, r.contact_phone, r.notes]
                .some(v => v?.toLowerCase().includes(s));
            if (!match) return false;
        }
        return true;
    });

    const criticalCount = openRequests.filter(r => r.urgency === 'critical').length;
    const urgentCount = openRequests.filter(r => r.urgency === 'urgent').length;
    const normalCount = openRequests.filter(r => r.urgency === 'normal').length;

    const BLOOD_GROUPS = ['All', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

    return (
        <div className="min-h-screen bg-background py-6 sm:py-10">
            <div className="max-w-6xl mx-auto px-4 sm:px-6">

                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                    <div>
                        <h1 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-1">
                            {tab === 'hospital' ? '🏥 Hospital Dashboard' : '🩸 Blood Bank Dashboard'}
                        </h1>
                        <p className="text-white/40 text-sm">Real-time blood request feed — all incoming patient requests appear here live</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <button onClick={() => setSoundOn(!soundOn)}
                            className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-colors ${soundOn ? 'bg-primary/10 border-primary/30 text-primary' : 'bg-white/5 border-white/10 text-white/30'}`}
                            title={soundOn ? 'Sound ON' : 'Sound OFF'}>
                            {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                        </button>
                        <button onClick={() => qc.invalidateQueries({ queryKey: ['hospital_dashboard_requests'] })}
                            className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 text-white/40 flex items-center justify-center hover:text-white hover:bg-white/10 transition-colors"
                            title="Refresh">
                            <RefreshCw className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Tab switch */}
                <div className="flex gap-2 mb-6">
                    <button onClick={() => setTab('hospital')}
                        className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${tab === 'hospital' ? 'bg-primary text-white' : 'bg-card border border-white/10 text-white/60 hover:text-white'}`}>
                        <Building2 className="w-4 h-4" /> Hospital View
                    </button>
                    <button onClick={() => setTab('bloodbank')}
                        className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${tab === 'bloodbank' ? 'bg-primary text-white' : 'bg-card border border-white/10 text-white/60 hover:text-white'}`}>
                        <Droplets className="w-4 h-4" /> Blood Bank View
                    </button>
                </div>

                {/* Live status bar */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 mb-6">
                    <div className="bg-card border border-white/10 rounded-xl px-4 py-3 text-center">
                        <div className="text-white font-bold text-xl sm:text-2xl">{openRequests.length}</div>
                        <div className="text-white/40 text-[10px] sm:text-xs">Total Open</div>
                    </div>
                    <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-center">
                        <div className="text-red-400 font-bold text-xl sm:text-2xl">{criticalCount}</div>
                        <div className="text-white/40 text-[10px] sm:text-xs flex items-center justify-center gap-1">
                            {criticalCount > 0 && <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />} Critical
                        </div>
                    </div>
                    <div className="bg-orange-500/10 border border-orange-500/20 rounded-xl px-4 py-3 text-center">
                        <div className="text-orange-400 font-bold text-xl sm:text-2xl">{urgentCount}</div>
                        <div className="text-white/40 text-[10px] sm:text-xs">Urgent</div>
                    </div>
                    <div className="bg-green-500/10 border border-green-500/20 rounded-xl px-4 py-3 text-center">
                        <div className="text-green-400 font-bold text-xl sm:text-2xl">{normalCount}</div>
                        <div className="text-white/40 text-[10px] sm:text-xs">Normal</div>
                    </div>
                </div>

                {/* Search + Filters */}
                <div className="space-y-3 mb-6">
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                        <input className="w-full bg-card border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-primary/50 text-sm"
                            placeholder="Search by patient name, hospital, blood group, phone..."
                            value={search} onChange={e => setSearch(e.target.value)} />
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                        {BLOOD_GROUPS.map(g => (
                            <button key={g} onClick={() => setFilterGroup(g)}
                                className={`px-2.5 py-1 rounded-full text-xs font-semibold transition-colors ${filterGroup === g ? 'bg-primary text-white' : 'bg-card border border-white/10 text-white/50 hover:text-white'}`}>
                                {g}
                            </button>
                        ))}
                        <span className="w-px bg-white/10 mx-1" />
                        {['All', 'critical', 'urgent', 'normal'].map(u => (
                            <button key={u} onClick={() => setFilterUrgency(u)}
                                className={`px-2.5 py-1 rounded-full text-xs capitalize transition-colors ${filterUrgency === u ? 'bg-white/20 text-white' : 'bg-card border border-white/10 text-white/50 hover:text-white'}`}>
                                {u}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Live indicator */}
                <div className="flex items-center gap-2 mb-4">
                    <span className="relative flex h-2.5 w-2.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500" />
                    </span>
                    <span className="text-green-400 text-xs font-medium">LIVE</span>
                    <span className="text-white/30 text-xs">— Requests update automatically</span>
                </div>

                {/* Request feed */}
                {isLoading ? (
                    <div className="space-y-3">
                        {[1, 2, 3, 4].map(i => (
                            <div key={i} className="h-28 bg-card border border-white/5 rounded-xl animate-pulse" />
                        ))}
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="text-center py-20">
                        <div className="text-5xl mb-4">🩸</div>
                        <p className="text-white/30 text-lg">No active requests</p>
                        <p className="text-white/20 text-sm mt-1">New blood requests will appear here in real-time</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        <AnimatePresence mode="popLayout">
                            {filtered.map(r => (
                                <RequestRow
                                    key={r.id}
                                    request={r}
                                    onViewReport={setReportRequest}
                                    isNew={newIds.has(r.id)}
                                />
                            ))}
                        </AnimatePresence>
                    </div>
                )}

                {/* Blood bank extra info */}
                {tab === 'bloodbank' && (
                    <div className="mt-8 bg-card border border-white/10 rounded-xl p-5">
                        <h3 className="text-white font-semibold mb-3 flex items-center gap-2 text-sm">
                            <Droplets className="w-4 h-4 text-primary" /> Blood Bank Quick Stats
                        </h3>
                        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                            {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(g => {
                                const count = openRequests.filter(r => r.blood_group === g).length;
                                return (
                                    <div key={g} className={`text-center p-3 rounded-xl border ${count > 0 ? 'bg-primary/10 border-primary/30' : 'bg-white/3 border-white/8'}`}>
                                        <div className={`font-bold text-sm ${count > 0 ? 'text-primary' : 'text-white/30'}`}>{g}</div>
                                        <div className={`text-lg font-bold ${count > 0 ? 'text-white' : 'text-white/20'}`}>{count}</div>
                                        <div className="text-[9px] text-white/30">requests</div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>

            {/* Patient Report Modal */}
            <AnimatePresence>
                {reportRequest && (
                    <PatientReport request={reportRequest} onClose={() => setReportRequest(null)} />
                )}
            </AnimatePresence>
        </div>
    );
}
