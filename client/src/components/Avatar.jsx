import React from 'react';
import { User } from 'lucide-react';

export default function Avatar({ src, alt = '', size = 'sm' }) {
  const cls = size === 'lg' ? 'avatar-lg' : 'avatar-sm';
  if (src) {
    return <img className={cls} src={src} alt={alt} />;
  }
  return (
    <span className={`${cls} avatar-fallback`} aria-label={alt}>
      <User size={size === 'lg' ? 32 : 16} />
    </span>
  );
}
