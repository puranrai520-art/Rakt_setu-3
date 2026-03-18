import { useState, useEffect } from 'react';

export default function AppLoader({ onComplete }) {
  const [phase, setPhase] = useState('enter');

  useEffect(() => {
    // Phase timings
    const timers = [
      setTimeout(() => setPhase('text'), 600),   // 0.6s
      setTimeout(() => setPhase('exit'), 2400), // 2.4s
      setTimeout(() => onComplete(), 3000),     // 3s
    ];

    return () => timers.forEach(clearTimeout);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 bg-[#0A0A0A] flex flex-col items-center justify-center z-50"
         style={{
           opacity: phase === 'exit' ? 0 : 1,
           transition: 'opacity 0.6s ease'
         }}>
      
      {/* Blood Drop SVG */}
      <div className="mb-8">
        <svg width="80" height="120" viewBox="0 0 80 120" className="drop-shadow-lg">
          <defs>
            <clipPath id="dropClip">
              <path d="M40 10 C40 10, 70 40, 70 65 C70 85, 55 100, 40 100 C25 100, 10 85, 10 65 C10 40, 40 10, 40 10 Z" />
            </clipPath>
          </defs>
          
          {/* Drop outline */}
          <path 
            d="M40 10 C40 10, 70 40, 70 65 C70 85, 55 100, 40 100 C25 100, 10 85, 10 65 C10 40, 40 10, 40 10 Z" 
            fill="none" 
            stroke="#DC2626" 
            strokeWidth="2"
          />
          
          {/* Animated fill */}
          <rect 
            x="10" 
            y="10" 
            width="60" 
            height="90" 
            fill="#DC2626"
            clipPath="url(#dropClip)"
            style={{
              transform: phase === 'enter' ? 'translateY(90px)' : 'translateY(0)',
              transition: 'transform 1.8s ease-out',
              transformOrigin: 'bottom'
            }}
          />
        </svg>
      </div>

      {/* App Name */}
      <div className="text-center mb-2">
        <h1 className="text-4xl font-bold">
          <span className="text-[#F5F5F5]">Rakt</span>
          <span className="text-[#DC2626]">Setu</span>
        </h1>
      </div>

      {/* Tagline */}
      <div 
        className="text-center text-[#6B7280] text-sm tracking-[0.15em] mb-8"
        style={{
          opacity: phase === 'enter' ? 0 : 1,
          transform: phase === 'enter' ? 'translateY(20px)' : 'translateY(0)',
          transition: 'opacity 0.8s ease 0.6s, transform 0.8s ease 0.6s'
        }}
      >
        रक्त सेतु · The Bridge of Blood
      </div>

      {/* Progress Bar */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#1A1A1A]">
        <div 
          className="h-full bg-[#DC2626]"
          style={{
            width: phase === 'exit' ? '100%' : '0%',
            transition: 'width 2.4s ease'
          }}
        />
      </div>

    </div>
  );
}
