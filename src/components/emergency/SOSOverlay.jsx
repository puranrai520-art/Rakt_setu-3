import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Phone, X, AlertTriangle, Users, Volume2, VolumeX, MapPin, Navigation, Droplets, Loader2, FileText } from 'lucide-react';
import { playCriticalAlarm, stopBuzzer } from '@/lib/buzzer';
import { getContacts, EMERGENCY_NUMBERS, initiateCall } from '@/lib/mergencyContacts';
import { KANPUR_HOSPITALS, KANPUR_BLOOD_CENTERS } from '@/lib/kanpurData';

function getDistance(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function SOSOverlay({ request, onClose }) {
    const [muted, setMuted] = useState(false);
    const [contacts, setContacts] = useState([]);
    const [userLocation, setUserLocation] = useState(null);
    const [locating, setLocating] = useState(true);
    const [activeTab, setActiveTab] = useState('info');
    const buzzerRef = useRef(null);

    useEffect(() => {
        setContacts(getContacts());
        playCriticalAlarm();
        buzzerRef.current = setInterval(() => {
            if (!muted) playCriticalAlarm();
        }, 4000);

        // Get user's live location
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (pos) => { setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }); setLocating(false); },
                () => setLocating(false),
                { enableHighAccuracy: true, timeout: 10000 }
            );
        } else { setLocating(false); }

        return () => { clearInterval(buzzerRef.current); stopBuzzer(); };
    }, []);

    useEffect(() => {
        if (muted) { stopBuzzer(); clearInterval(buzzerRef.current); }
        else {
            playCriticalAlarm();
            buzzerRef.current = setInterval(() => playCriticalAlarm(), 4000);
        }
        return () => clearInterval(buzzerRef.current);
    }, [muted]);

    const patientLat = request?.latitude;
    const patientLng = request?.longitude;
    const patientMapsUrl = patientLat && patientLng ? `https://www.google.com/maps?q=${patientLat},${patientLng}` : null;
    const myMapsUrl = userLocation ? `https://www.google.com/maps/dir/${userLocation.lat},${userLocation.lng}/${patientLat || '26.4499'},${patientLng || '80.3319'}` : null;

    const nearestHospitals = KANPUR_HOSPITALS.filter(h => h.has_blood_bank).slice(0, 5);
    const nearestBloodCenters = KANPUR_BLOOD_CENTERS.slice(0, 5);

    const genderLabels = { male: 'Male', female: 'Female', other: 'Other' };

    const tabs = [
        { id: 'info', label: 'Patient' },
        { id: 'hospitals', label: 'Hospitals' },
        { id: 'centers', label: 'Blood Banks' },
        { id: 'contacts', label: 'Contacts' },
    ];

    return (
        <AnimatePresence>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-4 overflow-y-auto">

                <motion.div className="absolute inset-0 bg-red-500/5"
                    animate={{ opacity: [0.05, 0.15, 0.05] }} transition={{ duration: 1.5, repeat: Infinity }} />

                <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                    className="relative max-w-lg w-full bg-[#0a0a0a] border border-red-500/40 rounded-3xl overflow-hidden shadow-2xl shadow-red-500/20 my-4 max-h-[95vh] flex flex-col">

                    {/* Top bar */}
                    <div className="bg-red-500 px-5 py-3 flex items-center justify-between flex-shrink-0">
                        <div className="flex items-center gap-3">
                            <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 1, repeat: Infinity }}>
                                <AlertTriangle className="w-6 h-6 text-white" />
                            </motion.div>
                            <div>
                                <p className="text-white font-display font-bold text-lg">🆘 SOS EMERGENCY</p>
                                <p className="text-red-100 text-xs">Critical blood request — immediate action needed</p>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <button onClick={() => setMuted(!muted)}
                                className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center hover:bg-white/30 transition-colors">
                                {muted ? <VolumeX className="w-4 h-4 text-white" /> : <Volume2 className="w-4 h-4 text-white" />}
                            </button>
                            <button onClick={() => { stopBuzzer(); onClose(); }}
                                className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center hover:bg-white/30 transition-colors">
                                <X className="w-4 h-4 text-white" />
                            </button>
                        </div>
                    </div>

                    {/* Tab navigation */}
                    <div className="flex border-b border-white/5 flex-shrink-0">
                        {tabs.map(t => (
                            <button key={t.id} onClick={() => setActiveTab(t.id)}
                                className={`flex-1 py-2.5 text-xs font-semibold transition-colors ${activeTab === t.id ? 'text-red-400 border-b-2 border-red-500 bg-red-500/5' : 'text-white/40 hover:text-white/60'}`}>
                                {t.label}
                            </button>
                        ))}
                    </div>

                    <div className="p-5 space-y-4 overflow-y-auto flex-1">

                        {/* ===== PATIENT INFO TAB ===== */}
                        {activeTab === 'info' && request && (
                            <>
                                <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4">
                                    <div className="flex items-center gap-4 mb-3">
                                        <div className="w-14 h-14 bg-red-500/20 border border-red-500/30 rounded-xl flex items-center justify-center">
                                            <span className="text-red-400 font-display font-bold text-xl">{request.blood_group}</span>
                                        </div>
                                        <div>
                                            <p className="text-white font-semibold text-lg">{request.patient_name}</p>
                                            {request.gender && <p className="text-white/50 text-xs">{genderLabels[request.gender] || request.gender}</p>}
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2 text-xs">
                                        <div className="bg-black/30 rounded-lg p-2.5">
                                            <span className="text-white/40">Hospital</span>
                                            <p className="text-white font-medium mt-0.5">{request.hospital_name}</p>
                                        </div>
                                        <div className="bg-black/30 rounded-lg p-2.5">
                                            <span className="text-white/40">Units Needed</span>
                                            <p className="text-white font-medium mt-0.5">{request.units_needed} unit{request.units_needed > 1 ? 's' : ''}</p>
                                        </div>
                                        {request.hemoglobin && (
                                            <div className="bg-black/30 rounded-lg p-2.5">
                                                <span className="text-white/40">Hemoglobin</span>
                                                <p className="text-white font-medium mt-0.5">{request.hemoglobin} g/dL</p>
                                            </div>
                                        )}
                                        {request.weight && (
                                            <div className="bg-black/30 rounded-lg p-2.5">
                                                <span className="text-white/40">Weight</span>
                                                <p className="text-white font-medium mt-0.5">{request.weight} kg</p>
                                            </div>
                                        )}
                                        <div className="bg-black/30 rounded-lg p-2.5">
                                            <span className="text-white/40">Urgency</span>
                                            <p className="text-red-400 font-bold mt-0.5">{request.urgency?.toUpperCase()}</p>
                                        </div>
                                        <div className="bg-black/30 rounded-lg p-2.5">
                                            <span className="text-white/40">Blood Group</span>
                                            <p className="text-red-400 font-bold mt-0.5">{request.blood_group}</p>
                                        </div>
                                    </div>
                                    {request.notes && <p className="text-white/50 text-xs mt-3 border-t border-white/5 pt-3">{request.notes}</p>}
                                </div>

                                {/* Location buttons */}
                                <div className="grid grid-cols-2 gap-2">
                                    {patientMapsUrl && (
                                        <a href={patientMapsUrl} target="_blank" rel="noopener noreferrer"
                                            className="flex items-center justify-center gap-2 bg-blue-500/10 border border-blue-500/20 text-blue-400 py-3 rounded-xl text-xs font-semibold hover:bg-blue-500/20 transition-colors">
                                            <MapPin className="w-4 h-4" /> Patient Location
                                        </a>
                                    )}
                                    {myMapsUrl && (
                                        <a href={myMapsUrl} target="_blank" rel="noopener noreferrer"
                                            className="flex items-center justify-center gap-2 bg-green-500/10 border border-green-500/20 text-green-400 py-3 rounded-xl text-xs font-semibold hover:bg-green-500/20 transition-colors">
                                            <Navigation className="w-4 h-4" /> Get Directions
                                        </a>
                                    )}
                                </div>
                                {locating && (
                                    <p className="text-white/30 text-xs flex items-center gap-1"><Loader2 className="w-3 h-3 animate-spin" /> Getting your location...</p>
                                )}

                                {/* Emergency numbers */}
                                <div>
                                    <p className="text-white/40 text-xs uppercase tracking-wider mb-2">Emergency Services</p>
                                    <div className="grid grid-cols-3 gap-2">
                                        {EMERGENCY_NUMBERS.map(n => (
                                            <button key={n.number} onClick={() => initiateCall(n.number)}
                                                className="bg-red-500 hover:bg-red-600 text-white py-2.5 rounded-xl font-bold text-xs transition-all hover:scale-105 active:scale-95 flex flex-col items-center gap-0.5">
                                                <span className="text-lg">{n.icon}</span>
                                                <span className="font-bold">{n.number}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {request?.contact_phone && (
                                    <button onClick={() => initiateCall(request.contact_phone)}
                                        className="w-full bg-white/5 border border-white/10 hover:border-primary/30 text-white py-3 rounded-xl flex items-center justify-center gap-3 transition-colors">
                                        <Phone className="w-5 h-5 text-primary" />
                                        <span className="font-semibold text-sm">Call Requester: {request.contact_phone}</span>
                                    </button>
                                )}

                                {/* View Report button */}
                                <a href={`/FindBlood?report=${request.id}`}
                                    className="w-full flex items-center justify-center gap-2 bg-primary/10 border border-primary/20 text-primary py-3 rounded-xl text-sm font-semibold hover:bg-primary/20 transition-colors">
                                    <FileText className="w-4 h-4" /> View / Download Patient Report
                                </a>
                            </>
                        )}

                        {/* ===== HOSPITALS TAB ===== */}
                        {activeTab === 'hospitals' && (
                            <div className="space-y-2">
                                <p className="text-white/50 text-xs mb-2">Nearest hospitals with blood banks in Kanpur</p>
                                {nearestHospitals.map(h => {
                                    const q = encodeURIComponent(`${h.name}, ${h.location}, Kanpur`);
                                    return (
                                        <div key={h.id} className="bg-white/5 border border-white/10 rounded-xl p-3 flex items-center justify-between gap-3">
                                            <div className="flex-1 min-w-0">
                                                <p className="text-white text-sm font-medium truncate">{h.name}</p>
                                                <p className="text-white/40 text-xs flex items-center gap-1"><MapPin className="w-3 h-3" /> {h.location}</p>
                                            </div>
                                            <div className="flex gap-1.5 flex-shrink-0">
                                                {h.phone && (
                                                    <a href={`tel:${h.phone}`} className="w-8 h-8 rounded-full bg-green-500/10 border border-green-500/20 flex items-center justify-center hover:bg-green-500/20">
                                                        <Phone className="w-3.5 h-3.5 text-green-400" />
                                                    </a>
                                                )}
                                                <a href={`https://www.google.com/maps/search/?api=1&query=${q}`} target="_blank" rel="noopener noreferrer"
                                                    className="w-8 h-8 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center hover:bg-blue-500/20">
                                                    <Navigation className="w-3.5 h-3.5 text-blue-400" />
                                                </a>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        {/* ===== BLOOD CENTERS TAB ===== */}
                        {activeTab === 'centers' && (
                            <div className="space-y-2">
                                <p className="text-white/50 text-xs mb-2">Blood donation centers in Kanpur</p>
                                {nearestBloodCenters.map(c => {
                                    const q = encodeURIComponent(`${c.name}, Kanpur`);
                                    return (
                                        <div key={c.id} className="bg-white/5 border border-white/10 rounded-xl p-3 flex items-center justify-between gap-3">
                                            <div className="flex-1 min-w-0">
                                                <p className="text-white text-sm font-medium truncate">{c.name}</p>
                                                <p className="text-white/40 text-xs">{c.contact_person}</p>
                                            </div>
                                            <div className="flex gap-1.5 flex-shrink-0">
                                                {c.mobile && (
                                                    <a href={`tel:${c.mobile}`} className="w-8 h-8 rounded-full bg-green-500/10 border border-green-500/20 flex items-center justify-center hover:bg-green-500/20">
                                                        <Phone className="w-3.5 h-3.5 text-green-400" />
                                                    </a>
                                                )}
                                                <a href={`https://www.google.com/maps/search/?api=1&query=${q}`} target="_blank" rel="noopener noreferrer"
                                                    className="w-8 h-8 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center hover:bg-blue-500/20">
                                                    <Navigation className="w-3.5 h-3.5 text-blue-400" />
                                                </a>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        {/* ===== CONTACTS TAB ===== */}
                        {activeTab === 'contacts' && (
                            <div className="space-y-3">
                                {request?.contact_phone && (
                                    <button onClick={() => initiateCall(request.contact_phone)}
                                        className="w-full bg-red-500/10 border border-red-500/20 text-white py-3 px-4 rounded-xl flex items-center gap-3 hover:bg-red-500/20 transition-colors">
                                        <Phone className="w-5 h-5 text-red-400" />
                                        <div className="text-left">
                                            <p className="text-sm font-semibold">Call Requester</p>
                                            <p className="text-white/50 text-xs">{request.contact_phone}</p>
                                        </div>
                                    </button>
                                )}

                                <p className="text-white/40 text-xs uppercase tracking-wider flex items-center gap-2">
                                    <Users className="w-3 h-3" /> Your Emergency Contacts
                                </p>
                                {contacts.length > 0 ? contacts.map(c => (
                                    <button key={c.id} onClick={() => initiateCall(c.phone)}
                                        className="w-full bg-white/5 border border-white/10 hover:border-primary/30 text-white py-3 px-4 rounded-xl flex items-center justify-between transition-colors group">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center text-xs font-bold text-primary">
                                                {c.name[0]?.toUpperCase()}
                                            </div>
                                            <div className="text-left">
                                                <p className="text-sm font-medium">{c.name}</p>
                                                <p className="text-white/40 text-xs">{c.relation || 'Contact'}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-white/50 text-sm">{c.phone}</span>
                                            <Phone className="w-4 h-4 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                                        </div>
                                    </button>
                                )) : (
                                    <p className="text-white/30 text-xs text-center py-4">No emergency contacts saved yet</p>
                                )}
                            </div>
                        )}

                        {/* Dismiss */}
                        <button onClick={() => { stopBuzzer(); onClose(); }}
                            className="w-full py-3 border border-white/10 text-white/50 rounded-xl text-sm hover:bg-white/5 transition-colors">
                            Dismiss Alert
                        </button>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}