import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';
import { Heart, Droplets, AlertTriangle, Plus, Trophy, BarChart2, Award, Clock, Users, Bell } from 'lucide-react';

import BloodRequestCard from '../components/blood/BloodRequestCard';
import DonationForm from '../components/dashboard/DonationForm';
import DonorStatsChart from '../components/dashboard/DonorStatsChart';
import BadgesPanel from '../components/dashboard/BadgesPanel';
import NextEligibleTimer from '../components/dashboard/NextEligibleTimer';
import EmergencyContactsManager from '../components/emergency/EmergencyContactsManager';
import { playCriticalAlarm, stopBuzzer } from '../lib/buzzer';
import SOSOverlay from '../components/emergency/SOSOverlay';

const TABS = [
    { id: 'overview', label: 'Overview', icon: BarChart2 },
    { id: 'badges', label: 'Badges', icon: Award },
    { id: 'timer', label: 'Eligibility', icon: Clock },
    { id: 'contacts', label: 'SOS Contacts', icon: Users },
];

export default function Dashboard() {
    const [activeTab, setActiveTab] = useState('overview');
    const [showDonateForm, setShowDonateForm] = useState(false);
    const [showSOSTest, setShowSOSTest] = useState(false);
    const { toast } = useToast();
    const qc = useQueryClient();

    const { data: requests = [] } = useQuery({
        queryKey: ['dashboard_requests'],
        queryFn: () => base44.entities.BloodRequest.filter({ status: 'open' }),
    });

    const { data: myDonations = [], isLoading: loadingDonations } = useQuery({
        queryKey: ['my_donations'],
        queryFn: () => base44.entities.Donation.list('-donated_at', 50),
    });

    const donateMutation = useMutation({
        mutationFn: (data) => base44.entities.Donation.create({ ...data, donated_at: new Date().toISOString().split('T')[0] }),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['my_donations'] });
            setShowDonateForm(false);
            toast({ title: '🎉 Donation Recorded!', description: 'Thank you for saving lives! Your RaktScore has been updated.' });
        },
    });

    const totalUnits = myDonations.reduce((sum, d) => sum + (d.units || 1), 0);
    const livesSaved = totalUnits * 3;
    const criticalRequests = requests.filter(r => r.urgency === 'critical');

    const testSOS = () => {
        playCriticalAlarm();
        setShowSOSTest(true);
    };

    const mockSOSRequest = criticalRequests[0] || {
        blood_group: 'O-',
        patient_name: 'Emergency Test',
        hospital_name: 'GSVM Medical College',
        units_needed: 2,
        urgency: 'critical',
        notes: 'This is a test SOS alert',
        contact_phone: '108',
    };

    return (
        <div className="min-h-screen bg-background py-8">
            <div className="max-w-6xl mx-auto px-4 md:px-6">

                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                    <div>
                        <h1 className="font-display text-3xl md:text-4xl font-bold text-white mb-1">Donor Dashboard</h1>
                        <p className="text-white/50 text-sm">Track your impact, earn badges, and respond to emergencies</p>
                    </div>
                    <div className="flex gap-3">
                        <button onClick={testSOS}
                            className="flex items-center gap-2 bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-2.5 rounded-full text-sm font-semibold hover:bg-red-500/20 transition-colors">
                            <AlertTriangle className="w-4 h-4" /> Test SOS
                        </button>
                        <button onClick={() => setShowDonateForm(true)}
                            className="flex items-center gap-2 bg-primary text-white px-4 py-2.5 rounded-full text-sm font-semibold hover:bg-primary/90 transition-colors">
                            <Plus className="w-4 h-4" /> Log Donation
                        </button>
                    </div>
                </div>

                {/* SOS Test Overlay */}
                {showSOSTest && <SOSOverlay request={mockSOSRequest} onClose={() => { stopBuzzer(); setShowSOSTest(false); }} />}

                {/* Emergency Banner */}
                {criticalRequests.length > 0 && (
                    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                        className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 mb-6 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 1, repeat: Infinity }}
                                className="w-10 h-10 bg-red-500/20 rounded-full flex items-center justify-center">
                                <AlertTriangle className="w-5 h-5 text-red-400" />
                            </motion.div>
                            <div>
                                <p className="text-red-400 font-semibold">{criticalRequests.length} Critical Request{criticalRequests.length > 1 ? 's' : ''} Active!</p>
                                <p className="text-white/40 text-xs">Someone urgently needs blood in Kanpur right now</p>
                            </div>
                        </div>
                        <button onClick={() => { playCriticalAlarm(); setShowSOSTest(true); }}
                            className="bg-red-500 text-white px-4 py-2 rounded-full text-sm font-semibold hover:bg-red-600 transition-colors flex items-center gap-2">
                            <Bell className="w-4 h-4" /> Respond
                        </button>
                    </motion.div>
                )}

                {/* Donation Form */}
                {showDonateForm && (
                    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
                        <DonationForm onSubmit={(d) => donateMutation.mutate(d)} onCancel={() => setShowDonateForm(false)} isLoading={donateMutation.isPending} />
                    </motion.div>
                )}

                {/* Stats cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                    {[
                        { icon: Droplets, label: 'Total Donations', value: myDonations.length, color: 'text-primary', bg: 'bg-primary/10', border: 'border-primary/20' },
                        { icon: Heart, label: 'Units Donated', value: totalUnits, color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20' },
                        { icon: Trophy, label: 'Lives Saved', value: livesSaved, color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/20' },
                        { icon: AlertTriangle, label: 'Open Requests', value: requests.length, color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/20' },
                    ].map((s, i) => (
                        <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                            className={`bg-card border ${s.border} rounded-xl p-5 hover:border-opacity-50 transition-colors`}>
                            <div className={`w-10 h-10 ${s.bg} rounded-xl flex items-center justify-center mb-3`}>
                                <s.icon className={`w-5 h-5 ${s.color}`} />
                            </div>
                            <div className={`font-display text-3xl font-bold ${s.color} mb-1`}>{s.value}</div>
                            <div className="text-white/40 text-xs">{s.label}</div>
                        </motion.div>
                    ))}
                </div>

                {/* Tab navigation */}
                <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
                    {TABS.map(tab => (
                        <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap transition-colors ${activeTab === tab.id ? 'bg-primary text-white' : 'bg-card border border-white/10 text-white/60 hover:text-white'
                                }`}>
                            <tab.icon className="w-4 h-4" />
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Tab content */}
                {activeTab === 'overview' && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2 space-y-6">
                            <DonorStatsChart donations={myDonations} />
                            {/* Donation History */}
                            <div className="bg-card border border-white/5 rounded-2xl p-6">
                                <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                                    <Droplets className="w-4 h-4 text-primary" /> Donation History
                                </h3>
                                {loadingDonations ? (
                                    <div className="space-y-3">{[1, 2, 3].map(i => <div key={i} className="h-14 bg-white/5 rounded-xl animate-pulse" />)}</div>
                                ) : myDonations.length === 0 ? (
                                    <div className="text-center py-8 text-white/30">
                                        <div className="text-4xl mb-3">🩸</div>
                                        <p className="text-sm">No donations logged yet</p>
                                    </div>
                                ) : (
                                    <div className="space-y-2 max-h-72 overflow-y-auto">
                                        {myDonations.map((d, i) => (
                                            <motion.div key={d.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
                                                className="flex items-center gap-4 bg-black/20 border border-white/5 rounded-xl p-3">
                                                <div className="w-10 h-10 bg-primary/10 border border-primary/20 rounded-xl flex items-center justify-center flex-shrink-0">
                                                    <span className="text-primary font-bold text-xs">{d.blood_group || '?'}</span>
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-white text-sm font-medium truncate">{d.hospital_name || 'Blood Donation'}</p>
                                                    <p className="text-white/40 text-xs">{d.donated_at || 'Date not set'} · {d.units || 1} unit{(d.units || 1) > 1 ? 's' : ''}</p>
                                                </div>
                                                <div className="text-green-400 text-xs font-semibold flex-shrink-0">✅ Done</div>
                                            </motion.div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Right sidebar */}
                        <div className="space-y-6">
                            <NextEligibleTimer donations={myDonations} />
                            {/* Quick active requests */}
                            <div className="bg-card border border-white/5 rounded-2xl p-5">
                                <h3 className="text-white font-semibold mb-4 text-sm flex items-center gap-2">
                                    <AlertTriangle className="w-4 h-4 text-orange-400" /> Nearby Requests
                                </h3>
                                {requests.length === 0 ? (
                                    <p className="text-white/30 text-xs text-center py-4">No open requests</p>
                                ) : (
                                    <div className="space-y-2">
                                        {requests.slice(0, 3).map(r => (
                                            <div key={r.id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 transition-colors">
                                                <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                                                    <span className="text-primary font-bold text-xs">{r.blood_group}</span>
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-white/70 text-xs truncate">{r.hospital_name}</p>
                                                    <p className={`text-xs font-semibold ${r.urgency === 'critical' ? 'text-red-400' : 'text-orange-400'}`}>
                                                        {r.urgency?.toUpperCase()}
                                                    </p>
                                                </div>
                                                {r.contact_phone && (
                                                    <a href={`tel:${r.contact_phone}`} className="text-primary hover:text-primary/80">
                                                        <Heart className="w-4 h-4" />
                                                    </a>
                                                )}
                                            </div>
                                        ))}
                                        <a href="/FindBlood" className="block text-center text-primary/60 hover:text-primary text-xs pt-1 transition-colors">View all →</a>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'badges' && <BadgesPanel donationCount={myDonations.length} totalUnits={totalUnits} />}

                {activeTab === 'timer' && (
                    <div className="max-w-lg">
                        <NextEligibleTimer donations={myDonations} />
                        <div className="mt-6 bg-card border border-white/5 rounded-2xl p-6">
                            <h3 className="text-white font-semibold mb-4">Donation Guidelines</h3>
                            <div className="space-y-3">
                                {[
                                    ['⏱', 'Wait 90 days between whole blood donations'],
                                    ['⚖️', 'Minimum weight: 50 kg'],
                                    ['💧', 'Stay well hydrated before donating'],
                                    ['🍎', 'Eat a healthy meal 2 hours before'],
                                    ['❤️', 'Hemoglobin must be ≥ 12.5 g/dL'],
                                    ['💊', 'Consult doctor if on medications'],
                                ].map(([icon, text]) => (
                                    <div key={text} className="flex items-start gap-3">
                                        <span className="text-lg flex-shrink-0">{icon}</span>
                                        <p className="text-white/60 text-sm">{text}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'contacts' && (
                    <div className="max-w-2xl space-y-6">
                        <EmergencyContactsManager />
                        <div className="bg-card border border-white/5 rounded-2xl p-6">
                            <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                                <Bell className="w-4 h-4 text-primary" /> Emergency Services — Quick Call
                            </h3>
                            <div className="grid grid-cols-3 gap-3">
                                {[
                                    { label: 'Ambulance', num: '108', emoji: '🚑', color: 'border-red-500/30 bg-red-500/10 hover:bg-red-500/20', text: 'text-red-400' },
                                    { label: 'Police', num: '100', emoji: '👮', color: 'border-blue-500/30 bg-blue-500/10 hover:bg-blue-500/20', text: 'text-blue-400' },
                                    { label: 'Emergency', num: '112', emoji: '🆘', color: 'border-orange-500/30 bg-orange-500/10 hover:bg-orange-500/20', text: 'text-orange-400' },
                                ].map(s => (
                                    <a key={s.num} href={`tel:${s.num}`}
                                        className={`flex flex-col items-center gap-2 border rounded-xl p-4 transition-colors cursor-pointer ${s.color}`}>
                                        <span className="text-3xl">{s.emoji}</span>
                                        <span className={`font-display font-bold text-xl ${s.text}`}>{s.num}</span>
                                        <span className="text-white/50 text-xs">{s.label}</span>
                                    </a>
                                ))}
                            </div>
                        </div>
                        <div className="bg-orange-500/5 border border-orange-500/20 rounded-xl p-4">
                            <p className="text-orange-400 text-sm font-semibold mb-1">⚠️ How SOS Works</p>
                            <p className="text-white/50 text-xs leading-relaxed">
                                When a critical blood request is created, RaktSetu will automatically trigger an audio alarm
                                and show the SOS overlay. You can immediately call emergency services or your personal contacts.
                                Click "Test SOS" at the top to experience the alert system.
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}