import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_MAP = {
  sm: 'h-9 w-9',
  md: 'h-11 w-11',
  lg: 'h-20 w-20 sm:h-24 sm:w-24',
  xl: 'h-28 w-28 sm:h-32 sm:w-32',
};

export const Logo: React.FC<LogoProps> = ({ size = 'md', className = '' }) => {
  return (
    <div
      className={`relative aspect-square shrink-0 overflow-hidden rounded-full border border-white/20 bg-black ${SIZE_MAP[size]} ${className}`}
    >
      <img
        src="/images/aiqubit-logo.png"
        alt="AIQUBIT Logo"
        className="h-full w-full object-contain"
        draggable={false}
      />
    </div>
  );
};
