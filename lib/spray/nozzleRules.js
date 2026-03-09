import {
  Brand,
  CanopyDensity,
  ClimateStatus,
  NozzleFamily,
  SpecialSituation,
  SprayQuality,
  SprayTargetType,
  TargetStructure,
  nozzleFamilyLabels,
  sprayQualityLabels,
  sprayQualityOrder,
} from '../../types/nozzle.js';

const qualityIndex = Object.fromEntries(sprayQualityOrder.map((quality, index) => [quality, index]));

export const baseQualityRanges = {
  [SprayTargetType.HERBICIDE_SYSTEMIC_POST]: [SprayQuality.COARSE, SprayQuality.VERY_COARSE],
  [SprayTargetType.HERBICIDE_CONTACT_POST]: [SprayQuality.MEDIUM, SprayQuality.COARSE],
  [SprayTargetType.HERBICIDE_PRE_SOIL]: [SprayQuality.COARSE, SprayQuality.VERY_COARSE],
  [SprayTargetType.FUNGICIDE_SYSTEMIC]: [SprayQuality.MEDIUM, SprayQuality.MEDIUM],
  [SprayTargetType.FUNGICIDE_CONTACT]: [SprayQuality.FINE, SprayQuality.MEDIUM],
  [SprayTargetType.INSECTICIDE_SYSTEMIC]: [SprayQuality.MEDIUM, SprayQuality.MEDIUM],
  [SprayTargetType.INSECTICIDE_CONTACT]: [SprayQuality.FINE, SprayQuality.MEDIUM],
  [SprayTargetType.GENERAL]: [SprayQuality.MEDIUM, SprayQuality.MEDIUM],
};

const genericPressureBands = {
  [NozzleFamily.FLAT_FAN_AIR_INDUCTION]: {
    [SprayQuality.FINE]: [3.0, 4.0],
    [SprayQuality.MEDIUM]: [2.5, 4.0],
    [SprayQuality.COARSE]: [2.5, 4.0],
    [SprayQuality.VERY_COARSE]: [2.0, 3.5],
    [SprayQuality.EXTREMELY_COARSE]: [2.0, 3.0],
    [SprayQuality.ULTRA_COARSE]: [1.5, 2.5],
  },
  [NozzleFamily.PRE_ORIFICE]: {
    [SprayQuality.FINE]: [2.5, 3.5],
    [SprayQuality.MEDIUM]: [2.0, 3.5],
    [SprayQuality.COARSE]: [2.0, 3.0],
    [SprayQuality.VERY_COARSE]: [1.5, 2.5],
    [SprayQuality.EXTREMELY_COARSE]: [1.5, 2.0],
    [SprayQuality.ULTRA_COARSE]: [1.0, 1.8],
  },
  [NozzleFamily.FLAT_FAN]: {
    [SprayQuality.FINE]: [3.0, 4.5],
    [SprayQuality.MEDIUM]: [2.5, 4.0],
    [SprayQuality.COARSE]: [2.0, 3.0],
    [SprayQuality.VERY_COARSE]: [1.5, 2.5],
    [SprayQuality.EXTREMELY_COARSE]: [1.5, 2.0],
    [SprayQuality.ULTRA_COARSE]: [1.0, 1.8],
  },
  [NozzleFamily.DUAL_FAN]: {
    [SprayQuality.FINE]: [3.0, 4.5],
    [SprayQuality.MEDIUM]: [2.5, 4.0],
    [SprayQuality.COARSE]: [2.0, 3.0],
    [SprayQuality.VERY_COARSE]: [1.5, 2.5],
    [SprayQuality.EXTREMELY_COARSE]: [1.5, 2.0],
    [SprayQuality.ULTRA_COARSE]: [1.0, 1.8],
  },
  [NozzleFamily.HOLLOW_CONE]: {
    [SprayQuality.FINE]: [5.0, 8.0],
    [SprayQuality.MEDIUM]: [4.0, 6.0],
    [SprayQuality.COARSE]: [3.0, 4.5],
    [SprayQuality.VERY_COARSE]: [2.5, 3.5],
    [SprayQuality.EXTREMELY_COARSE]: [2.0, 3.0],
    [SprayQuality.ULTRA_COARSE]: [1.5, 2.5],
  },
  [NozzleFamily.FULL_CONE]: {
    [SprayQuality.FINE]: [3.5, 5.0],
    [SprayQuality.MEDIUM]: [2.5, 4.0],
    [SprayQuality.COARSE]: [2.0, 3.5],
    [SprayQuality.VERY_COARSE]: [1.5, 2.5],
    [SprayQuality.EXTREMELY_COARSE]: [1.5, 2.0],
    [SprayQuality.ULTRA_COARSE]: [1.0, 1.8],
  },
  [NozzleFamily.DEFLECTOR]: {
    [SprayQuality.FINE]: [2.5, 3.5],
    [SprayQuality.MEDIUM]: [2.0, 3.0],
    [SprayQuality.COARSE]: [1.5, 2.5],
    [SprayQuality.VERY_COARSE]: [1.2, 2.0],
    [SprayQuality.EXTREMELY_COARSE]: [1.0, 1.8],
    [SprayQuality.ULTRA_COARSE]: [0.8, 1.5],
  },
};

export function clampQuality(quality) {
  if (!qualityIndex[quality] && quality !== SprayQuality.FINE) {
    return SprayQuality.MEDIUM;
  }
  return quality;
}

export function coarsenQuality(quality, steps = 1) {
  const index = qualityIndex[clampQuality(quality)];
  const nextIndex = Math.min(index + steps, sprayQualityOrder.length - 1);
  return sprayQualityOrder[nextIndex];
}

export function coarsenRange(range, steps = 1) {
  return [coarsenQuality(range[0], steps), coarsenQuality(range[1], steps)];
}

export function getBaseQualityRange(targetType) {
  return baseQualityRanges[targetType] ?? baseQualityRanges[SprayTargetType.GENERAL];
}

export function formatQualityRange(range) {
  const [minQuality, maxQuality] = range;
  if (minQuality === maxQuality) {
    return sprayQualityLabels[minQuality];
  }
  return `${sprayQualityLabels[minQuality]} a ${sprayQualityLabels[maxQuality]}`;
}

export function getSuggestedPressureRange(family, quality) {
  const familyTable = genericPressureBands[family] ?? genericPressureBands[NozzleFamily.FLAT_FAN];
  const qualityKey = clampQuality(quality);
  const [minBar, maxBar] = familyTable[qualityKey] ?? familyTable[SprayQuality.MEDIUM];
  return {
    minBar,
    maxBar,
    label: `${minBar.toFixed(1).replace('.', ',')} a ${maxBar.toFixed(1).replace('.', ',')} bar`,
  };
}

export function isCoverageCritical(targetType, targetStructure, canopyDensity) {
  const contactTarget = [
    SprayTargetType.FUNGICIDE_CONTACT,
    SprayTargetType.INSECTICIDE_CONTACT,
    SprayTargetType.HERBICIDE_CONTACT_POST,
  ].includes(targetType);

  return contactTarget ||
    [TargetStructure.CANOPY_INTERIOR, TargetStructure.WAXY_LEAF].includes(targetStructure) ||
    canopyDensity === CanopyDensity.HIGH;
}

export function isHighDriftRisk(specialSituation, climateStatus) {
  return [
    SpecialSituation.HIGH_DRIFT_SENSITIVITY,
    SpecialSituation.AUXINIC,
    SpecialSituation.SENSITIVE_AREA,
  ].includes(specialSituation) || climateStatus !== ClimateStatus.IDEAL;
}

export function isFamilyCompatible(family, context) {
  const {
    targetType,
    specialSituation,
    climateStatus,
    coverageCritical,
    driftRisk,
  } = context;

  if ([NozzleFamily.AUTOMATIC, NozzleFamily.NO_PREFERENCE].includes(family)) {
    return true;
  }

  if (specialSituation === SpecialSituation.AUXINIC) {
    return [NozzleFamily.FLAT_FAN_AIR_INDUCTION, NozzleFamily.PRE_ORIFICE].includes(family);
  }

  if (driftRisk && [NozzleFamily.HOLLOW_CONE, NozzleFamily.DUAL_FAN].includes(family)) {
    return false;
  }

  if (targetType === SprayTargetType.HERBICIDE_PRE_SOIL && family === NozzleFamily.HOLLOW_CONE) {
    return false;
  }

  if (family === NozzleFamily.HOLLOW_CONE) {
    return climateStatus === ClimateStatus.IDEAL && !driftRisk && coverageCritical;
  }

  if (family === NozzleFamily.DEFLECTOR) {
    return targetType === SprayTargetType.HERBICIDE_PRE_SOIL || targetType === SprayTargetType.GENERAL;
  }

  return true;
}

export function getFamilyPriority(context) {
  const { targetType, climateStatus, specialSituation, coverageCritical, driftRisk } = context;

  if (specialSituation === SpecialSituation.AUXINIC) {
    return [
      NozzleFamily.FLAT_FAN_AIR_INDUCTION,
      NozzleFamily.PRE_ORIFICE,
      NozzleFamily.FLAT_FAN,
    ];
  }

  if (targetType === SprayTargetType.HERBICIDE_PRE_SOIL) {
    return [
      NozzleFamily.FLAT_FAN_AIR_INDUCTION,
      NozzleFamily.PRE_ORIFICE,
      NozzleFamily.DEFLECTOR,
      NozzleFamily.FLAT_FAN,
    ];
  }

  if (driftRisk) {
    return [
      NozzleFamily.FLAT_FAN_AIR_INDUCTION,
      NozzleFamily.PRE_ORIFICE,
      NozzleFamily.FLAT_FAN,
    ];
  }

  if (coverageCritical && climateStatus === ClimateStatus.IDEAL) {
    return [
      NozzleFamily.DUAL_FAN,
      NozzleFamily.FLAT_FAN,
      NozzleFamily.PRE_ORIFICE,
      NozzleFamily.HOLLOW_CONE,
    ];
  }

  return [
    NozzleFamily.FLAT_FAN,
    NozzleFamily.DUAL_FAN,
    NozzleFamily.PRE_ORIFICE,
    NozzleFamily.FLAT_FAN_AIR_INDUCTION,
  ];
}

export function normalizePreferredFamily(preferredFamily) {
  if (!preferredFamily || preferredFamily === NozzleFamily.AUTOMATIC || preferredFamily === NozzleFamily.NO_PREFERENCE) {
    return null;
  }
  return preferredFamily;
}

export function getFamilyGenericObservation(family, brand) {
  const familyLabel = nozzleFamilyLabels[family] ?? 'Família não definida';
  if (brand === Brand.GENERIC || brand === Brand.OTHER) {
    return `Use o catálogo do fabricante para achar o modelo exato dentro da família ${familyLabel.toLowerCase()}.`;
  }
  return `O sistema priorizou ${familyLabel.toLowerCase()} e aguarda catálogo carregado para indicar o modelo exato.`;
}
