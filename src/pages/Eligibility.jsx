import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { EligibilityCheck } from '@/lib/database';
import { invokeLLM } from '@/lib/groqClient';
import { useMutation } from '@tanstack/react-query';
import { CheckCircle, XCircle, ArrowRight, Loader2, AlertCircle } from 'lucide-react';

const STEPS = ['Your Details', 'Medical History', 'Result'];

function checkEligibility(data) {
    const reasons = [];
    let eligible = true;

    if (!data.age || data.age < 18 || data.age > 65) {
        eligible = false; reasons.push('Age must be between 18–65 years');
    }
    if (!data.weight || data.weight < 50) {
        eligible = false; reasons.push('Minimum weight required: 50 kg');
    }
    if (data.hemoglobin && data.hemoglobin < 12.5) {
        eligible = false; reasons.push('Hemoglobin must be ≥ 12.5 g/dL');
    }
    if (data.is_pregnant) {
        eligible = false; reasons.push('Pregnant women cannot donate blood');
    }
    if (data.recent_surgery) {
        eligible = false; reasons.push('Wait at least 6 months after surgery');
    }
    if (data.recent_tattoo) {
        eligible = false; reasons.push('Wait 6 months after getting a tattoo');
    }
    if (data.has_chronic_disease) {
        eligible = false; reasons.push('Certain chronic conditions prevent donation — consult a doctor');
    }
    if (data.on_medication) {
        reasons.push('ℹ️ Some medications may require medical clearance. Consult a doctor.');
    }
    if (data.last_donated) {
        const days = Math.floor((new Date() - new Date(data.last_donated)) / (1000 * 60 * 60 * 24));
        if (days < 90) {
            eligible = false; reasons.push(`Wait ${90 - days} more days since your last donation (90-day rule)`);
        }
    }
    return { eligible, reasons };
}

export default function Eligibility() {
    const [step, setStep] = useState(0);
    const [form, setForm] = useState({
        age: '', weight: '', hemoglobin: '', last_donated: '', gender: '',
        has_chronic_disease: false, is_pregnant: false,
        recent_surgery: false, recent_tattoo: false, on_medication: false,
    });
    const [result, setResult] = useState(null);
    const [aiResult, setAiResult] = useState('');
    const [aiLoading, setAiLoading] = useState(false);

    const saveMutation = useMutation({
        mutationFn: (data) => EligibilityCheck.create(data),
    });

    const handleCheckAI = async (eligResult) => {
        setAiLoading(true);
        const res = await invokeLLM({
            prompt: `You are RaktSetu AI. Evaluate blood donation eligibility for this person:
- Age: ${form.age}
- Weight: ${form.weight} kg
- Hemoglobin: ${form.hemoglobin || 'Not provided'} g/dL
- Last donated: ${form.last_donated || 'Never'}
- Chronic disease: ${form.has_chronic_disease ? 'Yes' : 'No'}
- Pregnant: ${form.is_pregnant ? 'Yes' : 'No'}
- Recent surgery: ${form.recent_surgery ? 'Yes' : 'No'}
- Recent tattoo: ${form.recent_tattoo ? 'Yes' : 'No'}
- On medication: ${form.on_medication ? 'Yes' : 'No'}

System result: ${eligResult.eligible ? 'ELIGIBLE' : 'NOT ELIGIBLE'}
Reasons: ${eligResult.reasons.join(', ') || 'None'}

Give a warm, encouraging 2-3 sentence response. If eligible, motivate them to donate. If not, explain kindly and when they can donate. Keep it short and personal.`,
        });
        setAiResult(res);
        setAiLoading(false);
    };

    const handleSubmit = () => {
        const eligResult = checkEligibility(form);
        setResult(eligResult);
        setStep(2);
        saveMutation.mutate({
            ...form,
            age: parseFloat(form.age),
            weight: parseFloat(form.weight),
            hemoglobin: parseFloat(form.hemoglobin) || null,
            result: eligResult.eligible,
            reasons: eligResult.reasons.join('; '),
        });
        handleCheckAI(eligResult);
    };

    const inp = "bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-primary/50 w-full text-sm";
    const toggle = (field) => setForm({ ...form, [field]: !form[field] });

    return (
        <div className="min-h-screen bg-background py-12">
            <div className="max-w-2xl mx-auto px-4">
                {/* Header */}
                <div className="text-center mb-10">
                    <h1 className="font-display text-3xl md:text-4xl font-bold text-white mb-3">Eligibility Checker</h1>
                    <p className="text-white/50">Find out if you can donate blood today</p>
                </div>

                {/* Steps */}
                <div className="flex items-center justify-center gap-3 mb-10">
                    {STEPS.map((s, i) => (
                        <div key={i} className="flex items-center gap-2">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${i < step ? 'bg-primary text-white' : i === step ? 'bg-primary/20 border border-primary text-primary' : 'bg-card border border-white/10 text-white/30'
                                }`}>
                                {i < step ? '✓' : i + 1}
                            </div>
                            <span className={`text-xs hidden sm:block ${i === step ? 'text-white' : 'text-white/30'}`}>{s}</span>
                            {i < STEPS.length - 1 && <div className={`w-8 h-px ${i < step ? 'bg-primary' : 'bg-white/10'}`} />}
                        </div>
                    ))}
                </div>

                <AnimatePresence mode="wait">
                    {/* Step 1 */}
                    {step === 0 && (
                        <motion.div key="step0" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                            className="bg-card border border-white/5 rounded-2xl p-6 space-y-5">
                            <h2 className="text-white font-semibold text-lg">Basic Information</h2>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-white/50 text-xs mb-1 block">Age *</label>
                                    <input type="number" className={inp} placeholder="e.g. 25" value={form.age}
                                        onChange={e => setForm({ ...form, age: e.target.value })} />
                                </div>
                                <div>
                                    <label className="text-white/50 text-xs mb-1 block">Gender *</label>
                                    <select className={inp} value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })}>
                                        <option value="">Select Gender</option>
                                        <option value="male">Male</option>
                                        <option value="female">Female</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-white/50 text-xs mb-1 block">Weight (kg) *</label>
                                    <input type="number" className={inp} placeholder="e.g. 65" value={form.weight}
                                        onChange={e => setForm({ ...form, weight: e.target.value })} />
                                </div>
                            </div>
                            <div>
                                <label className="text-white/50 text-xs mb-1 block">Hemoglobin (g/dL) — optional</label>
                                <input type="number" step="0.1" className={inp} placeholder="e.g. 13.5" value={form.hemoglobin}
                                    onChange={e => setForm({ ...form, hemoglobin: e.target.value })} />
                            </div>
                            <div>
                                <label className="text-white/50 text-xs mb-1 block">Last Donated — optional</label>
                                <input type="date" className={inp} value={form.last_donated}
                                    onChange={e => setForm({ ...form, last_donated: e.target.value })} />
                            </div>
                            <button onClick={() => setStep(1)} disabled={!form.age || !form.weight}
                                className="w-full bg-primary text-white py-3 rounded-xl font-semibold hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 disabled:opacity-40">
                                Continue <ArrowRight className="w-4 h-4" />
                            </button>
                        </motion.div>
                    )}

                    {/* Step 2 */}
                    {step === 1 && (
                        <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                            className="bg-card border border-white/5 rounded-2xl p-6 space-y-4">
                            <h2 className="text-white font-semibold text-lg">Medical History</h2>
                            <p className="text-white/40 text-sm">Answer honestly — this helps ensure safe donation</p>
                            {[
                                { field: 'has_chronic_disease', label: 'Do you have any chronic disease?', sub: 'Diabetes, heart disease, HIV, hepatitis, etc.' },
                                { field: 'is_pregnant', label: 'Are you currently pregnant?', sub: 'Or breastfeeding in last 6 months' },
                                { field: 'recent_surgery', label: 'Had surgery in the last 6 months?', sub: 'Including minor procedures' },
                                { field: 'recent_tattoo', label: 'Got a tattoo in the last 6 months?', sub: 'Or any body piercing' },
                                { field: 'on_medication', label: 'Are you on any medication?', sub: 'Prescribed or over-the-counter' },
                            ].map(q => (
                                <div key={q.field} onClick={() => toggle(q.field)}
                                    className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${form[q.field] ? 'bg-primary/10 border-primary/30' : 'bg-black/20 border-white/5 hover:border-white/20'}`}>
                                    <div>
                                        <p className="text-white text-sm font-medium">{q.label}</p>
                                        <p className="text-white/40 text-xs mt-0.5">{q.sub}</p>
                                    </div>
                                    <div className={`w-12 h-6 rounded-full transition-colors relative ${form[q.field] ? 'bg-primary' : 'bg-white/10'}`}>
                                        <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-transform ${form[q.field] ? 'left-6' : 'left-0.5'}`} />
                                    </div>
                                </div>
                            ))}
                            <div className="flex gap-3 pt-2">
                                <button onClick={() => setStep(0)} className="flex-1 py-3 border border-white/10 text-white/60 rounded-xl text-sm hover:bg-white/5 transition-colors">
                                    Back
                                </button>
                                <button onClick={handleSubmit}
                                    className="flex-2 flex-grow bg-primary text-white py-3 rounded-xl font-semibold hover:bg-primary/90 transition-colors flex items-center justify-center gap-2">
                                    Check Eligibility <ArrowRight className="w-4 h-4" />
                                </button>
                            </div>
                        </motion.div>
                    )}

                    {/* Step 3 — Result */}
                    {step === 2 && result && (
                        <motion.div key="step2" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                            className="space-y-5">
                            {/* Result card */}
                            <div className={`rounded-2xl p-8 text-center border ${result.eligible ? 'bg-green-500/10 border-green-500/30' : 'bg-red-500/10 border-red-500/30'}`}>
                                <div className="text-6xl mb-4">{result.eligible ? '✅' : '❌'}</div>
                                <h2 className={`font-display text-3xl font-bold mb-2 ${result.eligible ? 'text-green-400' : 'text-red-400'}`}>
                                    {result.eligible ? 'You Are Eligible!' : 'Not Eligible Right Now'}
                                </h2>
                                <p className="text-white/60 text-sm">
                                    {result.eligible ? 'Great news! You can donate blood today. Every drop counts.' : 'Don\'t worry — you may be eligible in the future.'}
                                </p>
                            </div>

                            {/* Reasons */}
                            {result.reasons.length > 0 && (
                                <div className="bg-card border border-white/5 rounded-xl p-5">
                                    <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                                        <AlertCircle className="w-4 h-4 text-primary" /> Details
                                    </h3>
                                    <ul className="space-y-2">
                                        {result.reasons.map((r, i) => (
                                            <li key={i} className="text-white/60 text-sm flex items-start gap-2">
                                                <span className="text-primary mt-0.5">•</span> {r}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {/* AI message */}
                            <div className="bg-card border border-primary/20 rounded-xl p-5">
                                <div className="flex items-center gap-2 mb-3">
                                    <span className="text-lg">🤖</span>
                                    <span className="text-primary font-semibold text-sm">HemoBuddy AI says:</span>
                                </div>
                                {aiLoading ? (
                                    <div className="flex items-center gap-2 text-white/40 text-sm">
                                        <Loader2 className="w-4 h-4 animate-spin" /> Analyzing your results...
                                    </div>
                                ) : (
                                    <p className="text-white/70 text-sm leading-relaxed">{aiResult}</p>
                                )}
                            </div>

                            <div className="flex gap-3">
                                <button onClick={() => { setStep(0); setResult(null); setAiResult(''); }}
                                    className="flex-1 py-3 border border-white/10 text-white/60 rounded-xl text-sm hover:bg-white/5 transition-colors">
                                    Start Over
                                </button>
                                {result.eligible && (
                                    <a href="/Hospitals"
                                        className="flex-1 bg-primary text-white py-3 rounded-xl font-semibold text-sm text-center hover:bg-primary/90 transition-colors">
                                        Find Nearest Hospital →
                                    </a>
                                )}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}