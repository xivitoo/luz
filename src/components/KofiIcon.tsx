import React from 'react';

interface KofiIconProps {
  className?: string;
  size?: number;
}

export const KofiIcon: React.FC<KofiIconProps> = ({className = 'h-4 w-4', size = 16}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M17 8h1.5a3.5 3.5 0 0 1 0 7H17" />
    <path d="M4 8h13v7a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8Z" />
    <path
      d="M10.5 11.6c-.8-.8-2.2-.3-2.2.9 0 1.2 2.2 2.7 2.2 2.7s2.2-1.5 2.2-2.7c0-1.2-1.4-1.7-2.2-.9Z"
      fill="currentColor"
      stroke="none"
    />
  </svg>
);
