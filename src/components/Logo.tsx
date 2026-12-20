import React from 'react';

interface LogoProps {
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({ className = '' }) => {
  return (
    <span
      className={`inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0 ${className}`}
    >
      <svg
        width="26"
        height="26"
        viewBox="0 0 26 26"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="0.75"
          y="0.75"
          width="24.5"
          height="24.5"
          rx="5.5"
          fill="#0B1122"
          stroke="#D4AF6A"
          strokeWidth="1.2"
        />
        <path
          d="M7.5 7.25H13.4C15.2 7.25 16.35 8.2 16.35 9.7C16.35 10.75 15.65 11.55 14.6 11.9C15.95 12.22 16.85 13.15 16.85 14.55C16.85 16.25 15.5 17.35 13.55 17.35H7.5V7.25Z"
          stroke="#D4AF6A"
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
        <path
          d="M10.4 12.1H13.2"
          stroke="#D4AF6A"
          strokeOpacity="0.85"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        <path
          d="M18.9 7.25V17.35"
          stroke="#F8F9FA"
          strokeOpacity="0.8"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </svg>
      <span className="font-sans text-[14.5px] font-semibold tracking-[0.06em] text-[#F8F9FA]">
        BRIEFORA <span className="font-medium text-[#D4AF6A]">AI</span>
      </span>
    </span>
  );
};
