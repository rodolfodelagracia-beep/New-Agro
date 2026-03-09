import React from 'react';

export function NozzleRecommendationCard({ title, subtitle, children, dense = false }) {
  return (
    <div className={dense ? 'advisor-box dense' : 'advisor-box'}>
      <div className="advisor-box-head">
        <strong>{title}</strong>
        {subtitle ? <span>{subtitle}</span> : null}
      </div>
      <div className="advisor-box-body">{children}</div>
    </div>
  );
}
