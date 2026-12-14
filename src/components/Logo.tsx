import React from 'react';

interface LogoProps {
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({ className = '' }) => {
  return (
    <span className={`inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1"
          y="1"
          width="26"
          height="26"
          rx="7"
          fill="#0E172E"
          stroke="#D4AF6A"
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />
        <path
          d="M8.5 8.5H15.2C17.1 8.5 18.4 9.55 18.4 11.2C18.4 12.35 17.65 13.25 16.55 13.6C17.95 13.95 18.9 14.95 18.9 16.45C18.9 18.3 17.45 19.5 15.35 19.5H8.5V8.5Z"
          stroke="#E8D5B5"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M11.7 13.85H14.95"
          stroke="#D4AF6A"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M20.5 8.5V19.5"
          stroke="#D4AF6A"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeOpacity="0.85"
        />
      </svg>
      <span className="font-display text-[17px] font-semibold tracking-[0.04em] text-[#F8F3EA]">
        BRIEFORA <span className="text-[#D4AF6A] font-medium">AI</span>
      </span>
    </span>
  );
};
