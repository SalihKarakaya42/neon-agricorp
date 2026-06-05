import React from 'react';

interface GlassPanelProps {
  children: React.ReactNode;
  className?: string;
}

export const GlassPanel: React.FC<GlassPanelProps> = ({ children, className = '' }) => (
  <div className={`bg-gray-900/40 backdrop-blur-lg border border-white/10 rounded-xl ${className}`}>
    {children}
  </div>
);
