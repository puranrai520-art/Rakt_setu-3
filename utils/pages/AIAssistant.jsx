import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { Send, Loader2, Droplets, MessageCircle } from 'lucide-react';

const QUICK_QUESTIONS = [
    'Am I eligible to donate blood?',
    'What is the O- universal donor?',
    'How long after donation can I donate again?',
    'What should I eat before donating?',
    'Which blood type is rarest?',
    'What happens during blood donation?',
];

const SYSTEM_PROMPT = `You are HemoBuddy — RaktSetu's AI blood donation assistant for Kanpur, India.
You help users with: blood type compatibility, donation eligibility, nearest blood banks in Kanpur, donation process, emergency guidance.
Always be warm, encouraging, and concise. For emergencies, always say: call 108 immediately.
You can answer in both Hindi and English. Keep responses under 150 words unless asked for detail.
You are NOT a replacement for medical professionals.`;

export default function AIAssistant() {
    const [messages, setMessages] = useState([
        { role: 'assistant', content: 'Namaste! 🩸 I\'m HemoBuddy, your blood donation guide. Ask me anything about blood donation, eligibility, compatibility, or finding blood banks in Kanpur!' }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const bottomRef = useRef(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, loading]);

    const sendMessage = async (text) => {
        const userMsg = text || input;
        if (!userMsg.trim()) return;
        setInput('');
        setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
        setLoading(true);

        const history = messages.slice(-6).map(m => `${m.role === 'user' ? 'User' : 'HemoBuddy'}: ${m.content}`).join('\n');
        const response = await base44.integrations.Core.InvokeLLM({
            prompt: `${SYSTEM_PROMPT}\n\nConversation so far:\n${history}\n\nUser: ${userMsg}\n\nHemoBuddy:`,
        });

        setMessages(prev => [...prev, { role: 'assistant', content: response }]);
        setLoading(false);
    };

    return (
        <div className="min-h-screen bg-background py-8">
            <div className="max-w-3xl mx-auto px-4">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-primary/10 border border-primary/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <span className="text-3xl">🤖</span>
                    </div>
                    <h1 className="font-display text-3xl font-bold text-white mb-2">HemoBuddy AI</h1>
                    <p className="text-white/50 text-sm">Your intelligent blood donation assistant for Kanpur</p>
                </div>

                {/* Quick questions */}
                <div className="flex flex-wrap gap-2 mb-6 justify-center">
                    {QUICK_QUESTIONS.map((q, i) => (
                        <button key={i} onClick={() => sendMessage(q)}
                            className="text-xs bg-card border border-white/10 text-white/60 px-3 py-2 rounded-full hover:border-primary/30 hover:text-white transition-colors">
                            {q}
                        </button>
                    ))}
                </div>

                {/* Chat window */}
                <div className="bg-card border border-white/5 rounded-2xl overflow-hidden">
                    <div className="h-[450px] overflow-y-auto p-5 space-y-4">
                        {messages.map((msg, i) => (
                            <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                {msg.role === 'assistant' && (
                                    <div className="w-8 h-8 bg-primary/10 border border-primary/20 rounded-full flex items-center justify-center mr-2 flex-shrink-0 mt-0.5">
                                        <Droplets className="w-4 h-4 text-primary" />
                                    </div>
                                )}
                                <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${msg.role === 'user'
                                        ? 'bg-primary text-white'
                                        : 'bg-secondary border border-white/5 text-white/80'
                                    }`}>
                                    {msg.content}
                                </div>
                            </motion.div>
                        ))}
                        {loading && (
                            <div className="flex justify-start">
                                <div className="w-8 h-8 bg-primary/10 border border-primary/20 rounded-full flex items-center justify-center mr-2 flex-shrink-0">
                                    <Droplets className="w-4 h-4 text-primary" />
                                </div>
                                <div className="bg-secondary border border-white/5 rounded-2xl px-4 py-3 flex items-center gap-2">
                                    <Loader2 className="w-4 h-4 text-primary animate-spin" />
                                    <span className="text-white/40 text-sm">Thinking...</span>
                                </div>
                            </div>
                        )}
                        <div ref={bottomRef} />
                    </div>

                    {/* Input */}
                    <div className="border-t border-white/5 p-4">
                        <form onSubmit={(e) => { e.preventDefault(); sendMessage(); }} className="flex gap-3">
                            <input
                                className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-primary/50 text-sm"
                                placeholder="Ask about blood donation, eligibility, blood types..."
                                value={input}
                                onChange={e => setInput(e.target.value)}
                                disabled={loading}
                            />
                            <button type="submit" disabled={loading || !input.trim()}
                                className="bg-primary text-white px-4 py-3 rounded-xl hover:bg-primary/90 transition-colors disabled:opacity-40 flex items-center justify-center">
                                <Send className="w-4 h-4" />
                            </button>
                        </form>
                    </div>
                </div>

                <p className="text-center text-white/20 text-xs mt-4">
                    For emergencies, always call 108 🚑 HemoBuddy is not a substitute for medical advice.
                </p>
            </div>
        </div>
    );
}