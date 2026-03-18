import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const team = [
  {
    name: 'Akshat Gupta',
    role: 'Full-Stack Developer',
    college: 'VSCMS College',
    linkedin: 'https://www.linkedin.com/in/akshat-gupta1506/',
    funFact: 'Builds both ends — and somehow makes it work 🔥',
    avatar: '/akshat.jpeg',
  },
  {
    name: 'Puran Rai',
    role: 'Backend Engineer',
    college: 'VSCMS College',
    linkedin: 'https://www.linkedin.com/in/puranrai/',
    funFact: 'If it runs on a server, he speaks its language 🖥️',
    avatar: '/puran.jpeg',
  },
  {
    name: 'Shivam Sachan',
    role: 'UI/UX Designer',
    college: 'VSCMS College',
    linkedin: 'https://www.linkedin.com/in/puranrai/',
    funFact: 'Turns wireframes into experiences ✨',
    avatar: '/shivam.jpeg',
  },
];

const techStack = [
  { name: 'React', color: 'bg-blue-500/20 text-blue-400' },
  { name: 'Node.js', color: 'bg-green-500/20 text-green-400' },
  { name: 'MongoDB', color: 'bg-green-600/20 text-green-300' },
  { name: 'Express', color: 'bg-gray-500/20 text-gray-400' },
  { name: 'Socket.io', color: 'bg-purple-500/20 text-purple-400' },
  { name: 'Tailwind CSS', color: 'bg-cyan-500/20 text-cyan-400' },
  { name: 'Clerk Auth', color: 'bg-indigo-500/20 text-indigo-400' },
  { name: 'Claude AI', color: 'bg-orange-500/20 text-orange-400' },
  { name: 'Leaflet Maps', color: 'bg-emerald-500/20 text-emerald-400' },
  { name: 'Framer Motion', color: 'bg-pink-500/20 text-pink-400' },
];

export default function Team() {
  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white">
      {/* Mission */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12 text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="inline-flex items-center gap-2 bg-red-900/40 border border-red-800 rounded-full px-4 py-1.5 mb-6">
            <img src="/blood-drop.jpeg" alt="" className="w-4 h-4 rounded" />
            <span className="text-sm text-red-400 font-medium">Our Mission</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#F5F5F5] mb-6 leading-tight">
            Bridging the Gap Between<br />
            <span className="text-red-500">Donors & Lives</span>
          </h1>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto leading-relaxed">
            RaktSetu was born from a simple belief: no one should lose a loved one because blood
            wasn't available in time. We're building India's most responsive blood donation network,
            powered by real-time technology and compassionate people.
          </p>
        </motion.div>
      </section>

      {/* Team Grid */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-10">
          <h2 className="text-4xl sm:text-5xl font-bold text-red-500 mb-2">Quantum Coders</h2>
          <p className="text-2xl font-bold text-[#F5F5F5]">Meet the Team</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 justify-items-center">
          {team.map((member, i) => (
            <motion.div
              key={member.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.12 }}
              className="bg-[#141414] border border-[#2A2A2A] rounded-2xl p-7 text-center hover:border-red-800 transition-all duration-300 group w-full max-w-xs"
              style={{
                boxShadow: '0 0 0 0 transparent',
              }}
              whileHover={{
                boxShadow: '0 8px 40px 0 rgba(220,38,38,0.13)',
                y: -4,
              }}
            >
              {/* Avatar with all hover effects */}
              <div className="relative w-24 h-24 mx-auto mb-5">
                {/* Animated ring */}
                <motion.div
                  className="absolute inset-0 rounded-full"
                  style={{
                    background:
                      'conic-gradient(from 0deg, #dc2626, #f87171, #dc2626, transparent 60%)',
                    padding: '2px',
                    borderRadius: '9999px',
                  }}
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 3, ease: 'linear' }}
                  // Only visible on group hover via opacity
                  initial={{ opacity: 0 }}
                  whileHover={{ opacity: 1 }}
                >
                  <div className="w-full h-full rounded-full bg-[#141414]" />
                </motion.div>

                {/* Static ring visible always, animated on hover */}
                <div className="absolute inset-0 rounded-full ring-2 ring-[#2A2A2A] group-hover:ring-red-600 transition-all duration-300 z-10" />

                {/* Glow behind image */}
                <div className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-md bg-red-600/30 scale-110 z-0" />

                {/* Profile image */}
                <motion.div
                  className="relative z-20 w-24 h-24 rounded-full overflow-hidden"
                  whileHover={{ scale: 1.12 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 18 }}
                  style={{
                    filter: 'drop-shadow(0 0 0px transparent)',
                  }}
                >
                  <motion.img
                    src={member.avatar}
                    alt={member.name}
                    className="w-full h-full object-cover object-top rounded-full"
                    whileHover={{
                      filter: 'drop-shadow(0 0 14px rgba(220,38,38,0.7))',
                    }}
                    transition={{ duration: 0.25 }}
                  />
                </motion.div>
              </div>

              {/* Team leader crown for first member */}
              {i === 0 && (
                <div className="inline-flex items-center gap-1 bg-red-900/30 border border-red-800/50 rounded-full px-3 py-0.5 mb-2">
                  <span className="text-xs text-red-400 font-semibold">👑 Team Leader</span>
                </div>
              )}

              <h3 className="text-lg font-bold text-[#F5F5F5]">{member.name}</h3>
              <p className="text-sm text-red-400 font-medium mt-1">{member.role}</p>
              <p className="text-xs text-gray-500 mt-1">{member.college}</p>
              <p className="text-xs text-gray-400 mt-3 italic">"{member.funFact}"</p>

              <a
                href={member.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 mt-4 text-xs text-gray-500 hover:text-red-400 transition-colors"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                </svg>
                LinkedIn
              </a>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Tech Stack */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h2 className="text-2xl font-bold text-[#F5F5F5] text-center mb-8">Technology Stack</h2>
        <div className="flex flex-wrap justify-center gap-3">
          {techStack.map((tech) => (
            <motion.span
              key={tech.name}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className={`px-4 py-2 rounded-full text-sm font-medium border border-[#2A2A2A] ${tech.color}`}
            >
              {tech.name}
            </motion.span>
          ))}
        </div>
      </section>

      {/* GitHub + CTA */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <div className="bg-[#141414] border border-[#2A2A2A] rounded-2xl p-8 sm:p-10 bg-[radial-gradient(ellipse_at_top,_rgba(220,38,38,0.06)_0%,_transparent_60%)]">
          <h2 className="text-2xl font-bold text-[#F5F5F5] mb-4">Join the Mission</h2>
          <p className="text-gray-400 mb-6 max-w-md mx-auto">
            Want to contribute? RaktSetu is open to passionate developers, designers, and volunteers.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/sign-up"
              className="bg-red-600 hover:bg-red-700 text-white font-semibold px-8 py-3 rounded-lg transition-all duration-200 active:scale-95"
            >
              Register Now
            </Link>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 border border-[#2A2A2A] hover:border-red-900 text-gray-300 hover:text-white font-semibold px-8 py-3 rounded-lg transition-all duration-200"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
              </svg>
              GitHub Repo
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}