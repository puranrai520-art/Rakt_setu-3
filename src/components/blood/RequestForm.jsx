import { useState, useEffect } from 'react';
import { X, MapPin, Loader2 } from 'lucide-react';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export default function RequestForm({ onSubmit, onCancel, isLoading }) {
    const [form, setForm] = useState({
        patient_name: '',
        gender: '',
        blood_group: 'O+',
        units_needed: 1,
        hospital_name: '',
        urgency: 'urgent',
        contact_phone: '',
        hemoglobin: '',
        weight: '',
        notes: '',
        latitude: null,
        longitude: null,
    });
    const [locating, setLocating] = useState(false);

    const getLocation = () => {
        if (!navigator.geolocation) return;
        setLocating(true);
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                setForm(f => ({ ...f, latitude: pos.coords.latitude, longitude: pos.coords.longitude }));
                setLocating(false);
            },
            () => setLocating(false),
            { enableHighAccuracy: true, timeout: 10000 }
        );
    };

    useEffect(() => { getLocation(); }, []);

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(form);
    };

    const field = "bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-primary/50 w-full text-sm";

    return (
        <div className="bg-card border border-primary/20 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-white font-display font-bold text-xl">Post Blood Request</h2>
                <button onClick={onCancel} className="text-white/40 hover:text-white transition-colors"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="text-white/50 text-xs mb-1 block">Patient Name *</label>
                    <input className={field} placeholder="Full name of patient" value={form.patient_name}
                        onChange={e => setForm({ ...form, patient_name: e.target.value })} required />
                </div>
                <div>
                    <label className="text-white/50 text-xs mb-1 block">Gender *</label>
                    <select className={field} value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })} required>
                        <option value="">Select Gender</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                    </select>
                </div>
                <div>
                    <label className="text-white/50 text-xs mb-1 block">Blood Group *</label>
                    <select className={field} value={form.blood_group} onChange={e => setForm({ ...form, blood_group: e.target.value })}>
                        {BLOOD_GROUPS.map(g => <option key={g} value={g}>{g}</option>)}
                    </select>
                </div>
                <div>
                    <label className="text-white/50 text-xs mb-1 block">Hospital Name *</label>
                    <input className={field} placeholder="Name of hospital" value={form.hospital_name}
                        onChange={e => setForm({ ...form, hospital_name: e.target.value })} required />
                </div>
                <div>
                    <label className="text-white/50 text-xs mb-1 block">Contact Phone *</label>
                    <input className={field} placeholder="Mobile number" value={form.contact_phone}
                        onChange={e => setForm({ ...form, contact_phone: e.target.value })} required />
                </div>
                <div>
                    <label className="text-white/50 text-xs mb-1 block">Hemoglobin (g/dL)</label>
                    <input type="number" step="0.1" className={field} placeholder="e.g. 12.5" value={form.hemoglobin}
                        onChange={e => setForm({ ...form, hemoglobin: e.target.value })} />
                </div>
                <div>
                    <label className="text-white/50 text-xs mb-1 block">Weight (kg)</label>
                    <input type="number" className={field} placeholder="e.g. 60" value={form.weight}
                        onChange={e => setForm({ ...form, weight: e.target.value })} />
                </div>
                <div>
                    <label className="text-white/50 text-xs mb-1 block">Units Needed</label>
                    <input type="number" min="1" max="10" className={field} value={form.units_needed}
                        onChange={e => setForm({ ...form, units_needed: parseInt(e.target.value) })} />
                </div>
                <div>
                    <label className="text-white/50 text-xs mb-1 block">Urgency</label>
                    <select className={field} value={form.urgency} onChange={e => setForm({ ...form, urgency: e.target.value })}>
                        <option value="critical">🔴 Critical — Immediate</option>
                        <option value="urgent">🟠 Urgent — Within hours</option>
                        <option value="normal">🟢 Normal — Within a day</option>
                    </select>
                </div>
                <div>
                    <label className="text-white/50 text-xs mb-1 block">Location</label>
                    <button type="button" onClick={getLocation}
                        className={`${field} flex items-center gap-2 ${form.latitude ? 'border-green-500/30 text-green-400' : ''}`}>
                        {locating ? <><Loader2 className="w-3 h-3 animate-spin" /> Detecting...</> :
                         form.latitude ? <><MapPin className="w-3 h-3" /> Location captured</> :
                         <><MapPin className="w-3 h-3" /> Tap to share location</>}
                    </button>
                </div>
                <div className="md:col-span-2">
                    <label className="text-white/50 text-xs mb-1 block">Additional Notes</label>
                    <textarea className={`${field} resize-none h-20`} placeholder="Any additional information..."
                        value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
                </div>
                <div className="md:col-span-2 flex gap-3 justify-end">
                    <button type="button" onClick={onCancel} className="px-6 py-3 border border-white/10 text-white/60 rounded-full text-sm hover:bg-white/5 transition-colors">
                        Cancel
                    </button>
                    <button type="submit" disabled={isLoading}
                        className="px-6 py-3 bg-primary text-white rounded-full text-sm font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50">
                        {isLoading ? 'Posting...' : '🆘 Post Emergency Request'}
                    </button>
                </div>
            </form>
        </div>
    );
}