import React from 'react';

interface SolvaneLogoMarkProps {
  className?: string;
}

export const SolvaneLogoMark: React.FC<SolvaneLogoMarkProps> = ({ className = 'w-8 h-8' }) => (
  <svg
    viewBox="0 0 34 34"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <circle cx="17" cy="17" r="15.5" stroke="#fbeee3" strokeWidth="2.2" />
    <path
      d="M3 17c4.7-6 9.3-6 14 0s9.3 6 14 0"
      stroke="#fbeee3"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    <circle cx="17" cy="9" r="2.6" fill="#f1b98a" />
  </svg>
);
