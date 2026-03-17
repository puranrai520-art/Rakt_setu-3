import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { BloodRequest } from '@/lib/database';
import { AlertTriangle, Plus, Phone, Clock, CheckCircle, X, Filter, FileText } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { playNotificationPop } from '@/lib/buzzer';
import BloodRequestCard from '@/components/blood/BloodRequestCard';
import RequestForm from '@/components/blood/RequestForm';
import PatientReport from '@/components/blood/PatientReport';

const BLOOD_GROUPS = ['All', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const URGENCY_COLORS = { critical: 'text-red-400 bg-red-500/10 border-red-500/30', urgent: 'text-orange-400 bg-orange-500/10 border-orange-500/30', normal: 'text-green-400 bg-green-500/10 border-green-500/30' };

export default function FindBlood() {
    const [showForm, setShowForm] = useState(false);
    const [filterGroup, setFilterGroup] = useState('All');
    const [filterUrgency, setFilterUrgency] = useState('All');
    const [reportRequest, setReportRequest] = useState(null);
    const { toast } = useToast();
    const qc = useQueryClient();

    const { data: requests = [], isLoading } = useQuery({
        queryKey: ['blood_requests'],
        queryFn: () => BloodRequest.list('-created_date'),
    });

    const createMutation = useMutation({
        mutationFn: (data) => BloodRequest.create({ ...data, status: 'open' }),
        onSuccess: (data) => {
            qc.invalidateQueries({ queryKey: ['blood_requests'] });
            setShowForm(false);
            playNotificationPop();
            toast({ title: `✅ ${data?.blood_group || ''} Request submitted!`, description: 'Your blood request is now live.' });
        },
    });

    const fulfillMutation = useMutation({
        mutationFn: (id) => BloodRequest.update(id, { status: 'fulfilled' }),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['blood_requests'] }),
    });

    const filtered = requests.filter(r => {
        const groupMatch = filterGroup === 'All' || r.blood_group === filterGroup;
        const urgencyMatch = filterUrgency === 'All' || r.urgency === filterUrgency;
        return groupMatch && urgencyMatch;
    });

    const openRequests = filtered.filter(r => r.status === 'open');
    const closedRequests = filtered.filter(r => r.status !== 'open');

    return (
        <div className="min-h-screen bg-background py-8 sm:py-12">
            <div className="max-w-6xl mx-auto px-4 sm:px-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 sm:mb-10">
                    <div>
                        <h1 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-1 sm:mb-2">
                            🆘 Blood Requests
                        </h1>
                        <p className="text-white/50 text-sm sm:text-base">Active emergency blood requests in Kanpur</p>
                    </div>
                    <button onClick={() => {
                            setShowForm(true);
                            toast({ title: '📝 Post your blood request', description: 'Fill in the patient details below to submit an emergency request.' });
                        }}
                        className="bg-primary text-white font-semibold px-5 sm:px-6 py-3 rounded-full flex items-center justify-center gap-2 hover:bg-primary/90 transition-all active:scale-95 shadow-lg shadow-primary/20 self-start sm:self-auto w-full sm:w-auto">
                        <Plus className="w-5 h-5" /> Post Request
                    </button>
                </div>

                {/* Form */}
                {showForm && (
                    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
                        <RequestForm onSubmit={(data) => createMutation.mutate(data)} onCancel={() => setShowForm(false)} isLoading={createMutation.isPending} />
                    </motion.div>
                )}

                {/* Filters */}
                <div className="space-y-3 mb-6 sm:mb-8">
                    <div className="flex flex-wrap gap-1.5 sm:gap-2">
                        {BLOOD_GROUPS.map(g => (
                            <button key={g} onClick={() => setFilterGroup(g)}
                                className={`px-2.5 sm:px-3 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-colors ${filterGroup === g ? 'bg-primary text-white' : 'bg-card border border-white/10 text-white/60 hover:text-white'}`}>
                                {g}
                            </button>
                        ))}
                    </div>
                    <div className="flex flex-wrap gap-1.5 sm:gap-2">
                        {['All', 'critical', 'urgent', 'normal'].map(u => (
                            <button key={u} onClick={() => setFilterUrgency(u)}
                                className={`px-2.5 sm:px-3 py-1.5 rounded-full text-xs sm:text-sm capitalize transition-colors ${filterUrgency === u ? 'bg-white/20 text-white' : 'bg-card border border-white/10 text-white/60 hover:text-white'}`}>
                                {u}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Stats bar */}
                <div className="grid grid-cols-3 gap-2 sm:gap-4 mb-6 sm:mb-8">
                    <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-3 sm:px-4 py-2.5 text-center sm:text-left">
                        <span className="text-red-400 font-bold text-lg sm:text-xl block sm:inline">{openRequests.filter(r => r.urgency === 'critical').length}</span>
                        <span className="text-white/50 text-xs sm:text-sm sm:ml-2 block sm:inline">Critical</span>
                    </div>
                    <div className="bg-orange-500/10 border border-orange-500/20 rounded-xl px-3 sm:px-4 py-2.5 text-center sm:text-left">
                        <span className="text-orange-400 font-bold text-lg sm:text-xl block sm:inline">{openRequests.filter(r => r.urgency === 'urgent').length}</span>
                        <span className="text-white/50 text-xs sm:text-sm sm:ml-2 block sm:inline">Urgent</span>
                    </div>
                    <div className="bg-primary/10 border border-primary/20 rounded-xl px-3 sm:px-4 py-2.5 text-center sm:text-left">
                        <span className="text-primary font-bold text-lg sm:text-xl block sm:inline">{openRequests.length}</span>
                        <span className="text-white/50 text-xs sm:text-sm sm:ml-2 block sm:inline">Total Open</span>
                    </div>
                </div>

                {/* Open requests */}
                {isLoading ? (
                    <div className="grid gap-4">
                        {[1, 2, 3].map(i => <div key={i} className="h-32 bg-card border border-white/5 rounded-xl animate-pulse" />)}
                    </div>
                ) : openRequests.length === 0 ? (
                    <div className="text-center py-20 text-white/30">
                        <div className="text-5xl mb-4">🩸</div>
                        <p className="text-lg">No active requests</p>
                        <p className="text-sm mt-2">Be the first to post a blood request</p>
                    </div>
                ) : (
                    <div className="grid gap-4 mb-10">
                        {openRequests.map(r => (
                            <div key={r.id}>
                                <BloodRequestCard request={r} onFulfill={() => fulfillMutation.mutate(r.id)} />
                                <button onClick={() => setReportRequest(r)}
                                    className="mt-1 ml-auto flex items-center gap-1.5 text-xs text-white/30 hover:text-primary transition-colors px-2 py-1">
                                    <FileText className="w-3 h-3" /> View Report
                                </button>
                            </div>
                        ))}
                    </div>
                )}

                {/* Fulfilled requests */}
                {closedRequests.length > 0 && (
                    <div>
                        <h2 className="text-white/40 text-sm font-semibold mb-4 uppercase tracking-wider">Fulfilled / Closed</h2>
                        <div className="grid gap-3">
                            {closedRequests.slice(0, 5).map(r => (
                                <BloodRequestCard key={r.id} request={r} dimmed />
                            ))}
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