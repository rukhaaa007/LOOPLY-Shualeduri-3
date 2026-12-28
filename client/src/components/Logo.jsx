import React from 'react';

export default function Logo() {
  return (
    <span className="brand">
      <svg width="32" height="32" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <rect width="36" height="36" rx="11" fill="url(#looply_grad)" />
        <path
          d="M11 18c0-3.866 3.134-7 7-7h1.5a5.5 5.5 0 0 1 0 11H18a4 4 0 1 1-4-4"
          stroke="#ffffff"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <circle cx="23.5" cy="22.5" r="2.5" fill="#5eead4" />
        <defs>
          <linearGradient id="looply_grad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
            <stop stopColor="#4f46e5" />
            <stop offset="1" stopColor="#0ea5a4" />
          </linearGradient>
        </defs>
      </svg>
      <span>LOOPLY</span>
    </span>
  );
}
