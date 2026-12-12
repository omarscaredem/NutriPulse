import React from 'react';
import { CountryCode } from '../types';

interface CountryFlagProps {
  code: CountryCode;
  className?: string;
}

export const CountryFlag: React.FC<CountryFlagProps> = ({ code, className = 'h-5 w-7' }) => {
  const renderSvg = () => {
    switch (code) {
      case 'GH':
        return (
          <svg viewBox="0 0 36 24" className="h-full w-full">
            <rect width="36" height="8" fill="#CE1126" />
            <rect y="8" width="36" height="8" fill="#FCD116" />
            <rect y="16" width="36" height="8" fill="#006B3F" />
            <polygon points="18,8.8 19.1,12.1 22.6,12.1 19.7,14.1 20.8,17.4 18,15.3 15.2,17.4 16.3,14.1 13.4,12.1 16.9,12.1" fill="#111111" />
          </svg>
        );
      case 'NG':
        return (
          <svg viewBox="0 0 36 24" className="h-full w-full">
            <rect width="12" height="24" fill="#008751" />
            <rect x="12" width="12" height="24" fill="#FFFFFF" />
            <rect x="24" width="12" height="24" fill="#008751" />
          </svg>
        );
      case 'KE':
        return (
          <svg viewBox="0 0 36 24" className="h-full w-full">
            <rect width="36" height="7" fill="#111111" />
            <rect y="7" width="36" height="1.5" fill="#FFFFFF" />
            <rect y="8.5" width="36" height="7" fill="#BB0000" />
            <rect y="15.5" width="36" height="1.5" fill="#FFFFFF" />
            <rect y="17" width="36" height="7" fill="#006600" />
            <ellipse cx="18" cy="12" rx="3.2" ry="5.4" fill="#BB0000" stroke="#FFFFFF" strokeWidth="0.9" />
          </svg>
        );
      case 'ZA':
        return (
          <svg viewBox="0 0 36 24" className="h-full w-full">
            <rect width="36" height="12" fill="#DE3831" />
            <rect y="12" width="36" height="12" fill="#002395" />
            <polygon points="0,0 14,12 0,24" fill="#000000" />
            <path d="M0,0 L15,10 L36,10 L36,14 L15,14 L0,24" fill="none" stroke="#FFFFFF" strokeWidth="5.2" />
            <path d="M0,0 L15,10.5 L36,10.5 L36,13.5 L15,13.5 L0,24" fill="none" stroke="#007A4D" strokeWidth="3.2" />
            <polygon points="0,4.5 9,12 0,19.5" fill="#000000" stroke="#FFB612" strokeWidth="1.4" />
          </svg>
        );
      case 'US':
        return (
          <svg viewBox="0 0 36 24" className="h-full w-full">
            <rect width="36" height="24" fill="#FFFFFF" />
            {[0, 4, 8, 12, 16, 20].map((y) => (
              <rect key={y} y={y} width="36" height="2.2" fill="#B22234" />
            ))}
            <rect width="16" height="13" fill="#3C3B6E" />
            <circle cx="4" cy="4" r="0.9" fill="#FFF" />
            <circle cx="8" cy="4" r="0.9" fill="#FFF" />
            <circle cx="12" cy="4" r="0.9" fill="#FFF" />
            <circle cx="6" cy="7" r="0.9" fill="#FFF" />
            <circle cx="10" cy="7" r="0.9" fill="#FFF" />
            <circle cx="4" cy="10" r="0.9" fill="#FFF" />
            <circle cx="8" cy="10" r="0.9" fill="#FFF" />
            <circle cx="12" cy="10" r="0.9" fill="#FFF" />
          </svg>
        );
      case 'GB':
        return (
          <svg viewBox="0 0 36 24" className="h-full w-full">
            <rect width="36" height="24" fill="#012169" />
            <path d="M0,0 L36,24 M36,0 L0,24" stroke="#FFFFFF" strokeWidth="4.5" />
            <path d="M0,0 L36,24 M36,0 L0,24" stroke="#C8102E" strokeWidth="2.2" />
            <path d="M18,0 V24 M0,12 H36" stroke="#FFFFFF" strokeWidth="6" />
            <path d="M18,0 V24 M0,12 H36" stroke="#C8102E" strokeWidth="3.4" />
          </svg>
        );
      case 'IN':
        return (
          <svg viewBox="0 0 36 24" className="h-full w-full">
            <rect width="36" height="8" fill="#FF9933" />
            <rect y="8" width="36" height="8" fill="#FFFFFF" />
            <rect y="16" width="36" height="8" fill="#138808" />
            <circle cx="18" cy="12" r="2.8" fill="none" stroke="#000080" strokeWidth="1" />
          </svg>
        );
      case 'JP':
        return (
          <svg viewBox="0 0 36 24" className="h-full w-full">
            <rect width="36" height="24" fill="#FFFFFF" />
            <circle cx="18" cy="12" r="6" fill="#BC002D" />
          </svg>
        );
      case 'MX':
        return (
          <svg viewBox="0 0 36 24" className="h-full w-full">
            <rect width="12" height="24" fill="#006847" />
            <rect x="12" width="12" height="24" fill="#FFFFFF" />
            <rect x="24" width="12" height="24" fill="#CE1126" />
            <circle cx="18" cy="12" r="2.6" fill="#8B5A2B" />
          </svg>
        );
      case 'IT':
        return (
          <svg viewBox="0 0 36 24" className="h-full w-full">
            <rect width="12" height="24" fill="#009246" />
            <rect x="12" width="12" height="24" fill="#FFFFFF" />
            <rect x="24" width="12" height="24" fill="#CE2B37" />
          </svg>
        );
      case 'BR':
        return (
          <svg viewBox="0 0 36 24" className="h-full w-full">
            <rect width="36" height="24" fill="#009C3B" />
            <polygon points="18,2.5 33,12 18,21.5 3,12" fill="#FFDF00" />
            <circle cx="18" cy="12" r="4.6" fill="#002776" />
            <path d="M13.6,11.2 Q18,10 22.4,12.8" stroke="#FFFFFF" strokeWidth="1" fill="none" />
          </svg>
        );
      case 'JM':
        return (
          <svg viewBox="0 0 36 24" className="h-full w-full">
            <rect width="36" height="24" fill="#009B3A" />
            <polygon points="0,0 16,12 0,24" fill="#111111" />
            <polygon points="36,0 20,12 36,24" fill="#111111" />
            <path d="M0,0 L36,24 M36,0 L0,24" stroke="#FED100" strokeWidth="4" />
          </svg>
        );
      case 'LB':
        return (
          <svg viewBox="0 0 36 24" className="h-full w-full">
            <rect width="36" height="6" fill="#ED1C24" />
            <rect y="6" width="36" height="12" fill="#FFFFFF" />
            <rect y="18" width="36" height="6" fill="#ED1C24" />
            <polygon points="18,7.5 14,15.5 22,15.5" fill="#00A651" />
          </svg>
        );
      case 'CN':
        return (
          <svg viewBox="0 0 36 24" className="h-full w-full">
            <rect width="36" height="24" fill="#DE2910" />
            <polygon points="7,4.2 7.9,7 10.8,7 8.4,8.7 9.3,11.5 7,9.8 4.7,11.5 5.6,8.7 3.2,7 6.1,7" fill="#FFDE00" />
            <circle cx="13.5" cy="4.8" r="0.9" fill="#FFDE00" />
            <circle cx="15" cy="7.5" r="0.9" fill="#FFDE00" />
            <circle cx="14.5" cy="10.4" r="0.9" fill="#FFDE00" />
            <circle cx="12.5" cy="12.4" r="0.9" fill="#FFDE00" />
          </svg>
        );
      default:
        return (
          <svg viewBox="0 0 36 24" className="h-full w-full">
            <defs>
              <linearGradient id="globeGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#0EA5E9" />
                <stop offset="100%" stopColor="#10B981" />
              </linearGradient>
            </defs>
            <rect width="36" height="24" fill="url(#globeGrad)" />
            <circle cx="18" cy="12" r="7.5" fill="none" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.9" />
            <ellipse cx="18" cy="12" rx="3.5" ry="7.5" fill="none" stroke="#FFFFFF" strokeWidth="1" opacity="0.8" />
            <line x1="10.5" y1="12" x2="25.5" y2="12" stroke="#FFFFFF" strokeWidth="1" opacity="0.8" />
          </svg>
        );
    }
  };

  return (
    <span
      className={`inline-flex shrink-0 overflow-hidden rounded-[5px] shadow-sm ring-1 ring-black/15 dark:ring-white/20 ${className}`}
      aria-hidden="true"
    >
      {renderSvg()}
    </span>
  );
};
