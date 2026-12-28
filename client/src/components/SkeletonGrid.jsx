import React from 'react';

export default function SkeletonGrid({ count = 6 }) {
  return (
    <div className="items-grid">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="skeleton-card" style={{ animationDelay: `${i * 70}ms` }}>
          <div className="skeleton skeleton-img" />
          <div className="skeleton-body">
            <div className="skeleton skeleton-line lg" />
            <div className="skeleton skeleton-line sm" />
            <div className="skeleton skeleton-line md" />
          </div>
        </div>
      ))}
    </div>
  );
}
