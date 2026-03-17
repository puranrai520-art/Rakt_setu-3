import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Phone, User, X } from 'lucide-react';
import { getContacts, addContact, removeContact } from '../../lib/emergencyContacts';

export default function EmergencyContactsManager() {
    const [contacts, setContacts] = useState([]);
    const [showAdd, setShowAdd] = useState(false);
    const [form, setForm] = useState({ name: '', phone: '', relation: '' });

    useEffect(() => { setContacts(getContacts()); }, []);

    const handleAdd = (e) => {
        e.preventDefault();
        const updated = addContact(form);
        setContacts(updated);
        setForm({ name: '', phone: '', relation: '' });
        setShowAdd(false);
    };

    const handleRemove = (id) => {
        const updated = removeContact(id);
        setContacts(updated);
    };

    const inp = "bg-black/40 border border-white/10 rounded-xl px-3 py-2.5 text-white placeholder-white/30 focus:outline-none focus:border-primary/50 w-full text-sm";

    return (
        <div className="bg-card border border-white/5 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-5">
                <h3 className="text-white font-semibold flex items-center gap-2">
                    <User className="w-4 h-4 text-primary" /> Emergency Contacts
                </h3>
                <button onClick={() => setShowAdd(!showAdd)}
                    className="flex items-center gap-1.5 bg-primary/10 border border-primary/20 text-primary px-3 py-1.5 rounded-full text-xs font-semibold hover:bg-primary/20 transition-colors">
                    <Plus className="w-3 h-3" /> Add Contact
                </button>
            </div>

            <AnimatePresence>
                {showAdd && (
                    <motion.form initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                        onSubmit={handleAdd} className="bg-black/30 border border-white/5 rounded-xl p-4 mb-4 space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                            <input className={inp} placeholder="Full name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
                            <input className={inp} placeholder="Phone number" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} required />
                        </div>
                        <input className={inp} placeholder="Relation (e.g. Wife, Father, Doctor)" value={form.relation} onChange={e => setForm({ ...form, relation: e.target.value })} />
                        <div className="flex gap-2">
                            <button type="submit" className="flex-1 bg-primary text-white py-2 rounded-xl text-sm font-semibold hover:bg-primary/90 transition-colors">Save Contact</button>
                            <button type="button" onClick={() => setShowAdd(false)} className="px-4 border border-white/10 text-white/50 rounded-xl text-sm hover:bg-white/5 transition-colors"><X className="w-4 h-4" /></button>
                        </div>
                    </motion.form>
                )}
            </AnimatePresence>

            {contacts.length === 0 ? (
                <div className="text-center py-8 text-white/30">
                    <User className="w-8 h-8 mx-auto mb-2 opacity-30" />
                    <p className="text-sm">No emergency contacts added</p>
                    <p className="text-xs mt-1">Add family members or doctors who should be called in an emergency</p>
                </div>
            ) : (
                <div className="space-y-2">
                    {contacts.map(c => (
                        <div key={c.id} className="flex items-center justify-between bg-black/20 border border-white/5 rounded-xl px-4 py-3">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold text-sm">
                                    {c.name[0]?.toUpperCase()}
                                </div>
                                <div>
                                    <p className="text-white text-sm font-medium">{c.name}</p>
                                    <p className="text-white/40 text-xs">{c.relation} · {c.phone}</p>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <a href={`tel:${c.phone}`} className="w-7 h-7 bg-green-500/10 border border-green-500/20 rounded-full flex items-center justify-center hover:bg-green-500/20 transition-colors">
                                    <Phone className="w-3 h-3 text-green-400" />
                                </a>
                                <button onClick={() => handleRemove(c.id)} className="w-7 h-7 bg-red-500/10 border border-red-500/20 rounded-full flex items-center justify-center hover:bg-red-500/20 transition-colors">
                                    <Trash2 className="w-3 h-3 text-red-400" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}