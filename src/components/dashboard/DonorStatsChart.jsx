import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
    AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';
import { format, subMonths, startOfMonth, endOfMonth } from 'date-fns';

const COLORS = ['#C8102E', '#FF4444', '#8B0000', '#FF6B6B'];

const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="bg-black/90 border border-white/10 rounded-xl px-4 py-3 text-sm">
            <p className="text-white/50 mb-1">{label}</p>
            {payload.map((p, i) => (
                <p key={i} className="text-primary font-semibold">{p.name}: {p.value}</p>
            ))}
        </div>
    );
};

export default function DonorStatsChart({ donations }) {
    // Monthly donations over last 6 months
    const monthlyData = useMemo(() => {
        return Array.from({ length: 6 }, (_, i) => {
            const date = subMonths(new Date(), 5 - i);
            const monthStart = startOfMonth(date);
            const monthEnd = endOfMonth(date);
            const count = donations.filter(d => {
                if (!d.donated_at && !d.created_date) return false;
                const dt = new Date(d.donated_at || d.created_date);
                return dt >= monthStart && dt <= monthEnd;
            }).length;
            return { month: format(date, 'MMM'), donations: count, units: count };
        });
    }, [donations]);

    // Blood group breakdown
    const bloodGroupData = useMemo(() => {
        const counts = {};
        donations.forEach(d => {
            if (d.blood_group) counts[d.blood_group] = (counts[d.blood_group] || 0) + 1;
        });
        return Object.entries(counts).map(([name, value]) => ({ name, value }));
    }, [donations]);

    // Cumulative donations
    const cumulativeData = useMemo(() => {
        let cum = 0;
        return monthlyData.map(m => {
            cum += m.donations;
            return { ...m, cumulative: cum };
        });
    }, [monthlyData]);

    if (donations.length === 0) {
        return (
            <div className="bg-card border border-white/5 rounded-2xl p-8 text-center">
                <div className="text-5xl mb-4">📊</div>
                <p className="text-white/40 text-sm">Log your first donation to see your contribution chart</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Area Chart — Monthly Trend */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                className="bg-card border border-white/5 rounded-2xl p-6">
                <h3 className="text-white font-semibold mb-6 flex items-center gap-2">
                    <span className="w-3 h-3 bg-primary rounded-full" /> Monthly Donations (Last 6 Months)
                </h3>
                <ResponsiveContainer width="100%" height={200}>
                    <AreaChart data={monthlyData}>
                        <defs>
                            <linearGradient id="donationGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#C8102E" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#C8102E" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis dataKey="month" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
                        <Tooltip content={<CustomTooltip />} />
                        <Area type="monotone" dataKey="donations" name="Donations" stroke="#C8102E" strokeWidth={2} fill="url(#donationGrad)" dot={{ fill: '#C8102E', strokeWidth: 2, r: 4 }} />
                    </AreaChart>
                </ResponsiveContainer>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Bar Chart */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                    className="bg-card border border-white/5 rounded-2xl p-6">
                    <h3 className="text-white font-semibold mb-4 text-sm">Cumulative Impact</h3>
                    <ResponsiveContainer width="100%" height={160}>
                        <BarChart data={cumulativeData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                            <XAxis dataKey="month" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                            <Tooltip content={<CustomTooltip />} />
                            <Bar dataKey="cumulative" name="Total" fill="#C8102E" radius={[6, 6, 0, 0]} opacity={0.8} />
                        </BarChart>
                    </ResponsiveContainer>
                </motion.div>

                {/* Pie chart — blood groups */}
                {bloodGroupData.length > 0 && (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                        className="bg-card border border-white/5 rounded-2xl p-6">
                        <h3 className="text-white font-semibold mb-4 text-sm">By Blood Group</h3>
                        <ResponsiveContainer width="100%" height={160}>
                            <PieChart>
                                <Pie data={bloodGroupData} cx="50%" cy="50%" innerRadius={40} outerRadius={65} dataKey="value" paddingAngle={3}>
                                    {bloodGroupData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                                </Pie>
                                <Tooltip content={<CustomTooltip />} />
                                <Legend formatter={(val) => <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: 11 }}>{val}</span>} />
                            </PieChart>
                        </ResponsiveContainer>
                    </motion.div>
                )}
            </div>
        </div>
    );
}