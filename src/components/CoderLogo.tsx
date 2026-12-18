import React, { useId } from 'react';

interface CoderLogoProps {
  size?: number | string;
  className?: string;
  variant?: 'badge' | 'icon' | 'rounded';
}

export const CoderLogo: React.FC<CoderLogoProps> = ({
  size = 32,
  className = '',
  variant = 'badge',
}) => {
  const uid = useId().replace(/:/g, '');
  const gradientId = `coderLogoBg-${uid}`;
  const isBadge = variant === 'badge' || variant === 'rounded';
  const rxValue = variant === 'rounded' ? '240' : '180';

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 1000 1000"
      width={size}
      height={size}
      className={`inline-block flex-shrink-0 transition-transform ${className}`}
      aria-label="xusniddin coder logo"
    >
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0a0d14" />
          <stop offset="100%" stopColor="#020305" />
        </linearGradient>
      </defs>

      {/* Optional dark squircle background */}
      {isBadge && (
        <rect
          width="1000"
          height="1000"
          rx={rxValue}
          fill={`url(#${gradientId})`}
          stroke="#27272a"
          strokeWidth="16"
        />
      )}

      {/* Code Emblem: Left chevron, Right chevron, Diagonal Slash */}
      <g
        fill="none"
        stroke="#ffffff"
        strokeWidth="70"
        strokeLinecap="butt"
        strokeLinejoin="miter"
        strokeMiterlimit="4"
      >
        {/* Left Chevron < */}
        <path d="M 426 286 L 244 436 L 390 582" />

        {/* Right Chevron > (180 deg rotation) */}
        <path d="M 574 714 L 756 564 L 610 418" />

        {/* Upper Diagonal Slash */}
        <line x1="586" y1="180" x2="442" y2="512" />

        {/* Lower Diagonal Slash */}
        <line x1="414" y1="576" x2="354" y2="752" />
      </g>

      {/* Central Collinear Dots */}
      <g fill="#ffffff">
        <circle cx="530" cy="452" r="35" />
        <circle cx="494" cy="536" r="35" />
      </g>
    </svg>
  );
};
