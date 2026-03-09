import React from 'react';
import { climateStatusLabels } from '../types/nozzle.js';

export function ClimateBadge({ status }) {
  return (
    <span className={`climate-badge ${status}`}>
      {climateStatusLabels[status] ?? 'Sem classificação'}
    </span>
  );
}
