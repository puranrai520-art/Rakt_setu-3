import { motion } from 'framer-motion';
import { Github, Linkedin, Mail } from 'lucide-react';

const TEAM = [
    {
        name: 'Akshat Kumar Gupta',
        role: 'Full Stack Developer',
        bio: 'Passionate about building impactful tech solutions. Leads the backend architecture and AI integrations for RaktSetu.',
        photo: '/images/Akshat Kumar Gupta.jpeg',
        color: 'from-primary/20 to-transparent',
    },
    {
        name: 'Puran Rai',
        role: 'UI/UX & Frontend',
        bio: 'Crafts beautiful user experiences with a focus on accessibility and impact. Designed the RaktSetu visual identity.',
        photo: '/images/Puran Rai.jpeg',
        color: 'from-blue-500/20 to-transparent',
    },
    {
        name: 'Shivam Sachan',
        role: 'Database & Systems',
        bio: 'Expert in database design and real-time systems. Powers the emergency alert infrastructure behind RaktSetu.',
        photo: '/images/Shivam Sachan (1).jpeg',
        color: 'from-purple-500/20 to-transparent',
    },
];

export default function Team() {
    return (
        <div className="min-h-screen bg-background py-16">
            <div className="max-w-6xl mx-auto px-4 md:px-6">
                {/* Header */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-16">
                    <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-4 py-2 mb-6">
                        <span className="text-primary text-sm font-medium">⚡ Team Quantum Coders</span>
                    </div>
                    <h1 className="font-display text-4xl md:text-6xl font-bold text-white mb-6">
                        Built with <span className="text-primary">❤️</span> for Kanpur
                    </h1>
                    <p className="text-white/50 text-lg max-w-2xl mx-auto leading-relaxed">
                        Three developers, one mission: bridge the gap between blood donors and those who need it most.
                        RaktSetu is our contribution to saving lives in our city.
                    </p>
                </motion.div>

                {/* Team cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
                    {TEAM.map((member, i) => (
                        <motion.div key={i} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.15 }}
                            className="bg-card border border-white/5 rounded-2xl overflow-hidden hover:border-primary/20 transition-all group">
                            {/* Photo */}
                            <div className={`relative h-72 bg-gradient-to-b ${member.color} overflow-hidden`}>
                                <img src={member.photo} alt={member.name}
                                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                            </div>
                            {/* Info */}
                            <div className="p-6">
                                <h3 className="font-display text-xl font-bold text-white mb-1">{member.name}</h3>
                                <p className="text-primary text-sm font-semibold mb-3">{member.role}</p>
                                <p className="text-white/50 text-sm leading-relaxed">{member.bio}</p>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Mission section */}
                <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                    className="bg-gradient-to-br from-primary/10 to-transparent border border-primary/20 rounded-2xl p-10 text-center">
                    <div className="text-5xl mb-6">🩸</div>
                    <h2 className="font-display text-3xl font-bold text-white mb-4">Our Mission</h2>
                    <p className="text-white/60 text-lg max-w-2xl mx-auto leading-relaxed mb-6">
                        "Every 2 seconds, someone in India needs blood. RaktSetu was born from a simple belief —
                        technology should bridge the gap between those who can give and those who need to survive."
                    </p>
                    <p className="text-white/30 text-sm">
                        RaktSetu &copy; 2026 — Kanpur, Uttar Pradesh, India
                    </p>
                </motion.div>

                {/* About Video */}
                <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                    className="mt-16">
                    <h2 className="font-display text-2xl font-bold text-white mb-6 text-center">About RaktSetu</h2>
                    <div className="rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
                        <video
                            src="/video/Flow_delpmaspu_ (3).mp4"
                            controls
                            className="w-full"
                            poster=""
                            preload="metadata"
                        />
                    </div>
                </motion.div>
            </div>
        </div>
    );
}