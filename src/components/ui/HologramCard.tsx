import React from 'react';

interface HologramCardProps {
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export const HologramCard: React.FC<HologramCardProps> = ({ title, children, className = '' }) => (
  <div className={`relative p-4 border border-emerald-500/30 bg-emerald-950/10 rounded-lg hover:border-emerald-400/60 transition-all shadow-[0_0_10px_rgba(16,185,129,0.1)] ${className}`}>
    {title && <h3 className="text-emerald-400 font-bold text-xs tracking-widest uppercase mb-2">{title}</h3>}
    {children}
    <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500/5 to-transparent pointer-events-none" />
  </div>
);
