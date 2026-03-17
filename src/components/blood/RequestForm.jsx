import { useState, useEffect } from 'react';
import { X, MapPin, Loader2, AlertTriangle, CheckCircle } from 'lucide-react';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const CONDITIONS = [
    { id: 'accident', label: 'Road Accident', icon: '🚗' },
    { id: 'surgery', label: 'Surgery', icon: '🏥' },
    { id: 'thalassemia', label: 'Thalassemia', icon: '🩸' },
    { id: 'anemia', label: 'Anemia', icon: '💉' },
    { id: 'cancer', label: 'Cancer Treatment', icon: '🎗️' },
    { id: 'delivery', label: 'Child Delivery', icon: '👶' },
    { id: 'dengue', label: 'Dengue / Infection', icon: '🦟' },
    { id: 'other', label: 'Other', icon: '📋' },
];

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
    const [condition, setCondition] = useState('');
    const [locating, setLocating] = useState(false);
    const [phoneError, setPhoneError] = useState('');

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

    const validatePhone = (val) => {
        const cleaned = val.replace(/[^0-9+\-\s]/g, '');
        setForm(f => ({ ...f, contact_phone: cleaned }));
        if (cleaned.length > 0 && cleaned.replace(/[^0-9]/g, '').length < 10) {
            setPhoneError('Enter a valid 10-digit phone number');
        } else {
            setPhoneError('');
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const condLabel = CONDITIONS.find(c => c.id === condition)?.label || '';
        const notesWithCondition = condLabel
            ? `[${condLabel}] ${form.notes}`.trim()
            : form.notes;
        onSubmit({ ...form, notes: notesWithCondition });
    };

    const field = "bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 w-full text-sm transition-all";

    return (
        <div className="bg-card border border-primary/20 rounded-2xl p-4 sm:p-6">
            <div className="flex items-center justify-between mb-5">
                <div>
                    <h2 className="text-white font-display font-bold text-lg sm:text-xl">Post Blood Request</h2>
                    <p className="text-white/40 text-xs mt-0.5">Fill in patient details to post an emergency request</p>
                </div>
                <button onClick={onCancel} className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-white/40 hover:text-white hover:bg-white/10 transition-colors">
                    <X className="w-4 h-4" />
                </button>
            </div>

            {/* Condition type selector */}
            <div className="mb-5">
                <label className="text-white/50 text-xs mb-2 block font-medium">Type of Condition</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {CONDITIONS.map(c => (
                        <button key={c.id} type="button" onClick={() => setCondition(c.id)}
                            className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-medium transition-all border ${condition === c.id
                                ? 'bg-primary/15 border-primary/40 text-primary'
                                : 'bg-white/3 border-white/8 text-white/50 hover:bg-white/5 hover:text-white/70'
                            }`}>
                            <span className="text-base">{c.icon}</span>
                            <span className="truncate">{c.label}</span>
                        </button>
                    ))}
                </div>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                    <label className="text-white/50 text-xs mb-1 block font-medium">Patient Name *</label>
                    <input className={field} placeholder="Full name of patient" value={form.patient_name}
                        onChange={e => setForm({ ...form, patient_name: e.target.value })} required />
                </div>
                <div>
                    <label className="text-white/50 text-xs mb-1 block font-medium">Gender *</label>
                    <select className={field} value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })} required>
                        <option value="">Select Gender</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                    </select>
                </div>
                <div>
                    <label className="text-white/50 text-xs mb-1 block font-medium">Blood Group *</label>
                    <div className="grid grid-cols-4 gap-1.5">
                        {BLOOD_GROUPS.map(g => (
                            <button key={g} type="button" onClick={() => setForm({ ...form, blood_group: g })}
                                className={`py-2 rounded-lg text-xs font-bold transition-all border ${form.blood_group === g
                                    ? 'bg-primary/20 border-primary/40 text-primary'
                                    : 'bg-black/30 border-white/10 text-white/50 hover:text-white hover:border-white/20'
                                }`}>
                                {g}
                            </button>
                        ))}
                    </div>
                </div>
                <div>
                    <label className="text-white/50 text-xs mb-1 block font-medium">Hospital Name *</label>
                    <input className={field} placeholder="Name of hospital" value={form.hospital_name}
                        onChange={e => setForm({ ...form, hospital_name: e.target.value })} required />
                </div>
                <div>
                    <label className="text-white/50 text-xs mb-1 block font-medium">Contact Phone *</label>
                    <input className={field} type="tel" placeholder="10-digit mobile number" value={form.contact_phone}
                        onChange={e => validatePhone(e.target.value)} required />
                    {phoneError && <p className="text-red-400 text-[10px] mt-1 flex items-center gap-1"><AlertTriangle className="w-2.5 h-2.5" />{phoneError}</p>}
                </div>
                <div>
                    <label className="text-white/50 text-xs mb-1 block font-medium">Hemoglobin (g/dL)</label>
                    <input type="number" step="0.1" min="0" max="25" className={field} placeholder="e.g. 12.5" value={form.hemoglobin}
                        onChange={e => setForm({ ...form, hemoglobin: e.target.value })} />
                </div>
                <div>
                    <label className="text-white/50 text-xs mb-1 block font-medium">Weight (kg)</label>
                    <input type="number" min="1" max="200" className={field} placeholder="e.g. 60" value={form.weight}
                        onChange={e => setForm({ ...form, weight: e.target.value })} />
                </div>
                <div>
                    <label className="text-white/50 text-xs mb-1 block font-medium">Units Needed</label>
                    <input type="number" min="1" max="10" className={field} value={form.units_needed}
                        onChange={e => setForm({ ...form, units_needed: parseInt(e.target.value) || 1 })} />
                </div>
                <div>
                    <label className="text-white/50 text-xs mb-1 block font-medium">Urgency Level</label>
                    <select className={field} value={form.urgency} onChange={e => setForm({ ...form, urgency: e.target.value })}>
                        <option value="critical">🔴 Critical — Immediate</option>
                        <option value="urgent">🟠 Urgent — Within hours</option>
                        <option value="normal">🟢 Normal — Within a day</option>
                    </select>
                </div>
                <div>
                    <label className="text-white/50 text-xs mb-1 block font-medium">Location</label>
                    <button type="button" onClick={getLocation}
                        className={`${field} flex items-center gap-2 cursor-pointer ${form.latitude ? 'border-green-500/30 text-green-400' : 'hover:border-white/20'}`}>
                        {locating ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Detecting...</> :
                         form.latitude ? <><CheckCircle className="w-3.5 h-3.5" /> Location captured</> :
                         <><MapPin className="w-3.5 h-3.5" /> Tap to share location</>}
                    </button>
                </div>
                <div className="sm:col-span-2">
                    <label className="text-white/50 text-xs mb-1 block font-medium">Additional Notes</label>
                    <textarea className={`${field} resize-none h-20`} placeholder="Health issues, allergies, any additional information..."
                        value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
                </div>
                <div className="sm:col-span-2 flex flex-col sm:flex-row gap-3 sm:justify-end pt-1">
                    <button type="button" onClick={onCancel} className="px-6 py-3 border border-white/10 text-white/60 rounded-xl text-sm hover:bg-white/5 transition-colors order-2 sm:order-1">
                        Cancel
                    </button>
                    <button type="submit" disabled={isLoading}
                        className="px-6 py-3 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary/90 transition-all disabled:opacity-50 shadow-lg shadow-primary/20 active:scale-[0.98] order-1 sm:order-2">
                        {isLoading ? 'Posting...' : '🆘 Post Emergency Request'}
                    </button>
                </div>
            </form>
        </div>
    );
}