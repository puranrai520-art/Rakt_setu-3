import { useState } from 'react';
import { X } from 'lucide-react';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export default function DonationForm({ onSubmit, onCancel, isLoading }) {
    const [form, setForm] = useState({ donor_name: '', blood_group: 'O+', units: 1, hospital_name: '' });
    const inp = "bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-primary/50 w-full text-sm";

    return (
        <div className="bg-card border border-primary/20 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-white font-semibold">Log Donation</h3>
                <button onClick={onCancel}><X className="w-4 h-4 text-white/40 hover:text-white" /></button>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); onSubmit(form); }} className="space-y-3">
                <input className={inp} placeholder="Your name" value={form.donor_name} onChange={e => setForm({ ...form, donor_name: e.target.value })} required />
                <div className="grid grid-cols-2 gap-3">
                    <select className={inp} value={form.blood_group} onChange={e => setForm({ ...form, blood_group: e.target.value })}>
                        {BLOOD_GROUPS.map(g => <option key={g} value={g}>{g}</option>)}
                    </select>
                    <input type="number" min="1" max="5" className={inp} placeholder="Units" value={form.units} onChange={e => setForm({ ...form, units: parseInt(e.target.value) })} />
                </div>
                <input className={inp} placeholder="Hospital name (optional)" value={form.hospital_name} onChange={e => setForm({ ...form, hospital_name: e.target.value })} />
                <button type="submit" disabled={isLoading} className="w-full bg-primary text-white py-3 rounded-xl text-sm font-semibold hover:bg-primary/90 transition-colors disabled:opacity-40">
                    {isLoading ? 'Saving...' : '🩸 Log Donation'}
                </button>
            </form>
        </div>
    );
}