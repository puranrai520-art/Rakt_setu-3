import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Phone, X, AlertTriangle, Users, Volume2, VolumeX } from 'lucide-react';
import { playCriticalAlarm, stopBuzzer } from '../../lib/buzzer';
import { getContacts, EMERGENCY_NUMBERS, initiateCall } from '../../lib/emergencyContacts';

export default function SOSOverlay({ request, onClose }) {
    const [muted, setMuted] = useState(false);
    const [contacts, setContacts] = useState([]);
    const buzzerRef = useRef(null);

    useEffect(() => {
        setContacts(getContacts());
        // Start alarm immediately
        playCriticalAlarm();
        // Repeat alarm every 4 seconds
        buzzerRef.current = setInterval(() => {
            if (!muted) playCriticalAlarm();
        }, 4000);
        return () => {
            clearInterval(buzzerRef.current);
            stopBuzzer();
        };
    }, []);

    useEffect(() => {
        if (muted) { stopBuzzer(); clearInterval(buzzerRef.current); }
        else {
            playCriticalAlarm();
            buzzerRef.current = setInterval(() => playCriticalAlarm(), 4000);
        }
        return () => clearInterval(buzzerRef.current);
    }, [muted]);

    return (
        <AnimatePresence>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-4">

                {/* Pulsing red ring bg */}
                <motion.div className="absolute inset-0 bg-red-500/5"
                    animate={{ opacity: [0.05, 0.15, 0.05] }} transition={{ duration: 1.5, repeat: Infinity }} />

                <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                    className="relative max-w-lg w-full bg-[#0a0a0a] border border-red-500/40 rounded-3xl overflow-hidden shadow-2xl shadow-red-500/20">

                    {/* Top bar */}
                    <div className="bg-red-500 px-6 py-4 flex items-center justify-between">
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

                    <div className="p-6 space-y-5">
                        {/* Request info */}
                        {request && (
                            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4">
                                <div className="flex items-center gap-4">
                                    <div className="w-14 h-14 bg-red-500/20 border border-red-500/30 rounded-xl flex items-center justify-center">
                                        <span className="text-red-400 font-display font-bold text-xl">{request.blood_group}</span>
                                    </div>
                                    <div>
                                        <p className="text-white font-semibold">{request.patient_name}</p>
                                        <p className="text-white/60 text-sm">📍 {request.hospital_name}</p>
                                        <p className="text-white/40 text-xs">{request.units_needed} unit{request.units_needed > 1 ? 's' : ''} needed • {request.urgency?.toUpperCase()}</p>
                                    </div>
                                </div>
                                {request.notes && <p className="text-white/50 text-xs mt-3 border-t border-white/5 pt-3">{request.notes}</p>}
                            </div>
                        )}

                        {/* Emergency numbers */}
                        <div>
                            <p className="text-white/40 text-xs uppercase tracking-wider mb-3 flex items-center gap-2">
                                <Phone className="w-3 h-3" /> Emergency Services
                            </p>
                            <div className="grid grid-cols-3 gap-2">
                                {EMERGENCY_NUMBERS.map(n => (
                                    <button key={n.number} onClick={() => initiateCall(n.number)}
                                        className="bg-red-500 hover:bg-red-600 text-white py-3 rounded-xl font-bold text-sm transition-all hover:scale-105 active:scale-95 flex flex-col items-center gap-1">
                                        <span className="text-xl">{n.icon}</span>
                                        <span className="text-xs font-bold">{n.number}</span>
                                        <span className="text-red-200 text-[10px]">{n.label.split(' ')[0]}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Contact person */}
                        {request?.contact_phone && (
                            <button onClick={() => initiateCall(request.contact_phone)}
                                className="w-full bg-white/5 border border-white/10 hover:border-primary/30 text-white py-3 rounded-xl flex items-center justify-center gap-3 transition-colors">
                                <Phone className="w-5 h-5 text-primary" />
                                <span className="font-semibold">Call Requester: {request.contact_phone}</span>
                            </button>
                        )}

                        {/* Personal emergency contacts */}
                        {contacts.length > 0 && (
                            <div>
                                <p className="text-white/40 text-xs uppercase tracking-wider mb-3 flex items-center gap-2">
                                    <Users className="w-3 h-3" /> Your Emergency Contacts
                                </p>
                                <div className="space-y-2">
                                    {contacts.map(c => (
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
                                    ))}
                                </div>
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