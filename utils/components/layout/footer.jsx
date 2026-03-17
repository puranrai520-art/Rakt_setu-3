import { Link } from 'react-router-dom';
import { Droplets, Heart, Phone } from 'lucide-react';

export default function Footer() {
    return (
        <footer className="bg-black border-t border-white/10 py-10 mt-16">
            <div className="max-w-7xl mx-auto px-4 md:px-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
                    <div>
                        <div className="flex items-center gap-2 mb-3">
                            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                                <Droplets className="w-4 h-4 text-white" />
                            </div>
                            <span className="font-display text-lg font-bold">
                                <span className="text-white">Rakt</span><span className="text-primary">Setu</span>
                            </span>
                        </div>
                        <p className="text-white/50 text-sm leading-relaxed">
                            Bridging the gap between blood donors and those in need. Built for Kanpur, India.
                        </p>
                    </div>
                    <div>
                        <h4 className="text-white font-semibold mb-3 text-sm">Quick Links</h4>
                        <div className="space-y-2">
                            {[['Find Blood', '/FindBlood'], ['Hospitals', '/Hospitals'], ['Eligibility', '/Eligibility'], ['AI Assistant', '/AIAssistant'], ['Team', '/Team']].map(([label, path]) => (
                                <Link key={path} to={path} className="block text-white/50 hover:text-primary text-sm transition-colors">{label}</Link>
                            ))}
                        </div>
                    </div>
                    <div>
                        <h4 className="text-white font-semibold mb-3 text-sm">Emergency</h4>
                        <div className="space-y-2">
                            <a href="tel:108" className="flex items-center gap-2 text-primary font-semibold text-sm">
                                <Phone className="w-4 h-4" /> 108 — Ambulance
                            </a>
                            <a href="tel:112" className="flex items-center gap-2 text-primary font-semibold text-sm">
                                <Phone className="w-4 h-4" /> 112 — Emergency
                            </a>
                            <p className="text-white/40 text-xs mt-3">Kanpur, Uttar Pradesh, India</p>
                        </div>
                    </div>
                </div>
                <div className="border-t border-white/10 pt-6 flex flex-col md:flex-row items-center justify-between gap-3">
                    <p className="text-white/30 text-xs">© 2026 RaktSetu. Built with <Heart className="w-3 h-3 inline text-primary" /> by Team Quantum Coders</p>
                    <p className="text-white/20 text-xs">Akshat Kumar Gupta • Puran Rai • Shivam Sachan</p>
                </div>
            </div>
        </footer>
    );
}