import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { AlertTriangle, Plus, Phone, Clock, CheckCircle, X, Filter } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import BloodRequestCard from '../components/blood/BloodRequestCard';
import RequestForm from '../components/blood/RequestForm';

const BLOOD_GROUPS = ['All', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const URGENCY_COLORS = { critical: 'text-red-400 bg-red-500/10 border-red-500/30', urgent: 'text-orange-400 bg-orange-500/10 border-orange-500/30', normal: 'text-green-400 bg-green-500/10 border-green-500/30' };

export default function FindBlood() {
    const [showForm, setShowForm] = useState(false);
    const [filterGroup, setFilterGroup] = useState('All');
    const [filterUrgency, setFilterUrgency] = useState('All');
    const { toast } = useToast();
    const qc = useQueryClient();

    const { data: requests = [], isLoading } = useQuery({
        queryKey: ['blood_requests'],
        queryFn: () => base44.entities.BloodRequest.list('-created_date'),
    });

    const createMutation = useMutation({
        mutationFn: (data) => base44.entities.BloodRequest.create({ ...data, status: 'open' }),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['blood_requests'] });
            setShowForm(false);
            toast({ title: '✅ Request submitted!', description: 'Your blood request is now live.' });
        },
    });

    const fulfillMutation = useMutation({
        mutationFn: (id) => base44.entities.BloodRequest.update(id, { status: 'fulfilled' }),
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
        <div className="min-h-screen bg-background py-12">
            <div className="max-w-6xl mx-auto px-4 md:px-6">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
                    <div>
                        <h1 className="font-display text-3xl md:text-4xl font-bold text-white mb-2">
                            🆘 Blood Requests
                        </h1>
                        <p className="text-white/50">Active emergency blood requests in Kanpur</p>
                    </div>
                    <button onClick={() => setShowForm(true)}
                        className="bg-primary text-white font-semibold px-6 py-3 rounded-full flex items-center gap-2 hover:bg-primary/90 transition-colors self-start">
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
                <div className="flex flex-wrap gap-3 mb-8">
                    <div className="flex flex-wrap gap-2">
                        {BLOOD_GROUPS.map(g => (
                            <button key={g} onClick={() => setFilterGroup(g)}
                                className={`px-3 py-1.5 rounded-full text-sm font-semibold transition-colors ${filterGroup === g ? 'bg-primary text-white' : 'bg-card border border-white/10 text-white/60 hover:text-white'}`}>
                                {g}
                            </button>
                        ))}
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {['All', 'critical', 'urgent', 'normal'].map(u => (
                            <button key={u} onClick={() => setFilterUrgency(u)}
                                className={`px-3 py-1.5 rounded-full text-sm capitalize transition-colors ${filterUrgency === u ? 'bg-white/20 text-white' : 'bg-card border border-white/10 text-white/60 hover:text-white'}`}>
                                {u}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Stats bar */}
                <div className="flex gap-4 mb-8">
                    <div className="bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-2 text-sm">
                        <span className="text-red-400 font-bold">{openRequests.filter(r => r.urgency === 'critical').length}</span>
                        <span className="text-white/50 ml-2">Critical</span>
                    </div>
                    <div className="bg-orange-500/10 border border-orange-500/20 rounded-lg px-4 py-2 text-sm">
                        <span className="text-orange-400 font-bold">{openRequests.filter(r => r.urgency === 'urgent').length}</span>
                        <span className="text-white/50 ml-2">Urgent</span>
                    </div>
                    <div className="bg-primary/10 border border-primary/20 rounded-lg px-4 py-2 text-sm">
                        <span className="text-primary font-bold">{openRequests.length}</span>
                        <span className="text-white/50 ml-2">Total Open</span>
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
                            <BloodRequestCard key={r.id} request={r} onFulfill={() => fulfillMutation.mutate(r.id)} />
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
        </div>
    );
}