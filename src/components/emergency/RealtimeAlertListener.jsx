import { useEffect, useRef, useState } from 'react';
import { BloodRequest } from '@/lib/database';
import { playNotificationPop, playCriticalAlarm, showBrowserNotification, requestNotificationPermission } from '@/lib/buzzer';
import SOSOverlay from './SOSOverlay';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, BellOff, X, AlertTriangle } from 'lucide-react';

export default function RealtimeAlertListener() {
    const [sosRequest, setSosRequest] = useState(null);
    const [toast, setToast] = useState(null);
    const [notifEnabled, setNotifEnabled] = useState(false);
    const [showPermBanner, setShowPermBanner] = useState(false);
    const prevCount = useRef(null);

    useEffect(() => {
        // Check existing permission
        if ('Notification' in window) {
            setNotifEnabled(Notification.permission === 'granted');
            if (Notification.permission === 'default') setShowPermBanner(true);
        }

        // Poll for new critical/urgent requests every 15 seconds
        let lastIds = new Set();

        const fetchAndCheck = async () => {
            try {
                const requests = await BloodRequest.filter({ status: 'open' });
                const critical = requests.filter(r => r.urgency === 'critical' || r.urgency === 'urgent');

                if (prevCount.current === null) {
                    prevCount.current = critical.length;
                    lastIds = new Set(critical.map(r => r.id));
                    return;
                }

                const newOnes = critical.filter(r => !lastIds.has(r.id));
                newOnes.forEach(r => { lastIds.add(r.id); });

                if (newOnes.length > 0) {
                    const newest = newOnes[0];

                    if (newest.urgency === 'critical') {
                        playCriticalAlarm();
                        setSosRequest(newest);
                    } else {
                        playNotificationPop();
                        setToast(newest);
                        setTimeout(() => setToast(null), 8000);
                    }

                    showBrowserNotification(
                        `🆘 ${newest.urgency === 'critical' ? 'CRITICAL' : 'URGENT'} — ${newest.blood_group} Blood Needed!`,
                        `${newest.blood_group} blood needed at ${newest.hospital_name} for ${newest.patient_name}`,
                        () => { window.focus(); setSosRequest(newest); }
                    );

                    prevCount.current = critical.length;
                }
            } catch (err) {
                console.error('RealtimeAlertListener poll error:', err);
            }
        };

        // Subscribe via Supabase Realtime
        let unsubscribe;
        try {
            unsubscribe = BloodRequest.subscribe((event) => {
                if (event.type === 'create') {
                    const r = event.data;
                    if (r.urgency === 'critical') {
                        playCriticalAlarm();
                        setSosRequest(r);
                        showBrowserNotification(
                            `🆘 CRITICAL — ${r.blood_group} Blood Needed!`,
                            `${r.blood_group} at ${r.hospital_name} for ${r.patient_name}`,
                            () => { window.focus(); setSosRequest(r); }
                        );
                    } else {
                        playNotificationPop();
                        setToast(r);
                        setTimeout(() => setToast(null), 8000);
                        showBrowserNotification(
                            `🩸 ${r.blood_group} Blood Request`,
                            `${r.blood_group} needed at ${r.hospital_name} for ${r.patient_name}`,
                            () => { window.focus(); }
                        );
                    }
                }
            });
        } catch (_) { }

        fetchAndCheck();
        const interval = setInterval(fetchAndCheck, 20000);

        return () => {
            clearInterval(interval);
            if (unsubscribe) unsubscribe();
        };
    }, []);

    const enableNotifications = async () => {
        const perm = await requestNotificationPermission();
        setNotifEnabled(perm === 'granted');
        setShowPermBanner(false);
    };

    return (
        <>
            {/* Permission banner */}
            <AnimatePresence>
                {showPermBanner && (
                    <motion.div initial={{ opacity: 0, y: -50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -50 }}
                        className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-card border border-primary/30 rounded-2xl px-5 py-4 shadow-xl flex items-center gap-4 max-w-md w-full mx-4">
                        <Bell className="w-5 h-5 text-primary flex-shrink-0" />
                        <div className="flex-1">
                            <p className="text-white text-sm font-semibold">Enable Emergency Alerts</p>
                            <p className="text-white/50 text-xs">Get notified instantly when critical blood is needed near you</p>
                        </div>
                        <div className="flex gap-2">
                            <button onClick={enableNotifications} className="bg-primary text-white px-3 py-1.5 rounded-full text-xs font-semibold hover:bg-primary/90">Enable</button>
                            <button onClick={() => setShowPermBanner(false)} className="text-white/30 hover:text-white"><X className="w-4 h-4" /></button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Urgent toast */}
            <AnimatePresence>
                {toast && (
                    <motion.div initial={{ opacity: 0, x: 100 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 100 }}
                        className="fixed bottom-6 right-6 z-50 bg-orange-500/10 border border-orange-500/40 rounded-2xl p-4 max-w-sm shadow-xl">
                        <div className="flex items-start gap-3">
                            <div className="w-10 h-10 bg-orange-500/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                                <AlertTriangle className="w-5 h-5 text-orange-400" />
                            </div>
                            <div className="flex-1">
                                <p className="text-orange-400 font-semibold text-sm">⚡ Urgent Blood Request</p>
                                <p className="text-white/70 text-xs mt-0.5">{toast.blood_group} needed at {toast.hospital_name}</p>
                                <p className="text-white/50 text-xs">Patient: {toast.patient_name}</p>
                            </div>
                            <button onClick={() => setToast(null)} className="text-white/30 hover:text-white"><X className="w-4 h-4" /></button>
                        </div>
                        <div className="flex gap-2 mt-3">
                            {toast.contact_phone && (
                                <a href={`tel:${toast.contact_phone}`} className="flex-1 bg-orange-500 text-white py-2 rounded-xl text-xs font-semibold text-center hover:bg-orange-600 transition-colors">
                                    📞 Call
                                </a>
                            )}
                            <a href="/FindBlood" className="flex-1 bg-white/10 text-white py-2 rounded-xl text-xs font-semibold text-center hover:bg-white/20 transition-colors">
                                View Request
                            </a>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* SOS Overlay */}
            {sosRequest && <SOSOverlay request={sosRequest} onClose={() => setSosRequest(null)} />}
        </>
    );
}