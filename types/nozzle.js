export const ClimateStatus = {
  IDEAL: 'ideal',
  ATTENTION: 'attention',
  INADEQUATE: 'inadequate',
};

export const SprayQuality = {
  NOT_INFORMED: 'not_informed',
  FINE: 'fine',
  MEDIUM: 'medium',
  COARSE: 'coarse',
  VERY_COARSE: 'very_coarse',
  EXTREMELY_COARSE: 'extremely_coarse',
  ULTRA_COARSE: 'ultra_coarse',
};

export const NozzleFamily = {
  AUTOMATIC: 'automatic',
  FLAT_FAN: 'flat_fan',
  FLAT_FAN_AIR_INDUCTION: 'flat_fan_air_induction',
  DUAL_FAN: 'dual_fan',
  PRE_ORIFICE: 'pre_orifice',
  HOLLOW_CONE: 'hollow_cone',
  FULL_CONE: 'full_cone',
  DEFLECTOR: 'deflector',
  NO_PREFERENCE: 'no_preference',
};

export const SprayTargetType = {
  HERBICIDE_SYSTEMIC_POST: 'herbicide_systemic_post',
  HERBICIDE_CONTACT_POST: 'herbicide_contact_post',
  HERBICIDE_PRE_SOIL: 'herbicide_pre_soil',
  FUNGICIDE_SYSTEMIC: 'fungicide_systemic',
  FUNGICIDE_CONTACT: 'fungicide_contact',
  INSECTICIDE_SYSTEMIC: 'insecticide_systemic',
  INSECTICIDE_CONTACT: 'insecticide_contact',
  GENERAL: 'general',
};

export const SpecialSituation = {
  NONE: 'none',
  HIGH_DRIFT_SENSITIVITY: 'high_drift_sensitivity',
  AUXINIC: 'auxinic',
  SENSITIVE_AREA: 'sensitive_area',
};

export const TargetStructure = {
  SOIL_HORIZONTAL: 'soil_horizontal',
  EXTERNAL_LEAVES: 'external_leaves',
  CANOPY_INTERIOR: 'canopy_interior',
  NARROW_LEAF: 'narrow_leaf',
  WAXY_LEAF: 'waxy_leaf',
};

export const CanopyDensity = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
};

export const Brand = {
  GENERIC: 'generic',
  JACTO: 'jacto',
  TEEJET: 'teejet',
  HYPRO: 'hypro',
  LECHLER: 'lechler',
  HARDI: 'hardi',
  OTHER: 'other',
};

export const sprayQualityOrder = [
  SprayQuality.FINE,
  SprayQuality.MEDIUM,
  SprayQuality.COARSE,
  SprayQuality.VERY_COARSE,
  SprayQuality.EXTREMELY_COARSE,
  SprayQuality.ULTRA_COARSE,
];

export const sprayQualityLabels = {
  [SprayQuality.NOT_INFORMED]: 'Não informada',
  [SprayQuality.FINE]: 'Fina',
  [SprayQuality.MEDIUM]: 'Média',
  [SprayQuality.COARSE]: 'Grossa',
  [SprayQuality.VERY_COARSE]: 'Muito grossa',
  [SprayQuality.EXTREMELY_COARSE]: 'Extremamente grossa',
  [SprayQuality.ULTRA_COARSE]: 'Ultra grossa',
};

export const climateStatusLabels = {
  [ClimateStatus.IDEAL]: 'Ideal',
  [ClimateStatus.ATTENTION]: 'Atenção',
  [ClimateStatus.INADEQUATE]: 'Inadequado',
};

export const nozzleFamilyLabels = {
  [NozzleFamily.AUTOMATIC]: 'Automático',
  [NozzleFamily.FLAT_FAN]: 'Leque plano',
  [NozzleFamily.FLAT_FAN_AIR_INDUCTION]: 'Leque com indução de ar',
  [NozzleFamily.DUAL_FAN]: 'Leque duplo',
  [NozzleFamily.PRE_ORIFICE]: 'Leque com pré-orifício',
  [NozzleFamily.HOLLOW_CONE]: 'Cone vazio',
  [NozzleFamily.FULL_CONE]: 'Cone cheio',
  [NozzleFamily.DEFLECTOR]: 'Defletora',
  [NozzleFamily.NO_PREFERENCE]: 'Sem preferência',
};

export const sprayTargetLabels = {
  [SprayTargetType.HERBICIDE_SYSTEMIC_POST]: 'Herbicida sistêmico pós-emergência',
  [SprayTargetType.HERBICIDE_CONTACT_POST]: 'Herbicida de contato pós-emergência',
  [SprayTargetType.HERBICIDE_PRE_SOIL]: 'Herbicida pré-emergência / solo',
  [SprayTargetType.FUNGICIDE_SYSTEMIC]: 'Fungicida sistêmico',
  [SprayTargetType.FUNGICIDE_CONTACT]: 'Fungicida de contato',
  [SprayTargetType.INSECTICIDE_SYSTEMIC]: 'Inseticida sistêmico',
  [SprayTargetType.INSECTICIDE_CONTACT]: 'Inseticida de contato',
  [SprayTargetType.GENERAL]: 'Aplicação geral / outro',
};

export const specialSituationLabels = {
  [SpecialSituation.NONE]: 'Nenhuma',
  [SpecialSituation.HIGH_DRIFT_SENSITIVITY]: 'Produto com alta sensibilidade à deriva',
  [SpecialSituation.AUXINIC]: 'Herbicida auxínico / aplicação crítica de deriva',
  [SpecialSituation.SENSITIVE_AREA]: 'Área próxima de cultura sensível / moradia / APP',
};

export const targetStructureLabels = {
  [TargetStructure.SOIL_HORIZONTAL]: 'Solo / superfície horizontal',
  [TargetStructure.EXTERNAL_LEAVES]: 'Folhas externas',
  [TargetStructure.CANOPY_INTERIOR]: 'Interior do dossel',
  [TargetStructure.NARROW_LEAF]: 'Folha estreita / gramíneas',
  [TargetStructure.WAXY_LEAF]: 'Folha cerosa / difícil molhamento',
};

export const canopyDensityLabels = {
  [CanopyDensity.LOW]: 'Baixa',
  [CanopyDensity.MEDIUM]: 'Média',
  [CanopyDensity.HIGH]: 'Alta',
};

export const brandLabels = {
  [Brand.GENERIC]: 'Genérico (sem catálogo)',
  [Brand.JACTO]: 'Jacto',
  [Brand.TEEJET]: 'TeeJet',
  [Brand.HYPRO]: 'Hypro',
  [Brand.LECHLER]: 'Lechler',
  [Brand.HARDI]: 'Hardi',
  [Brand.OTHER]: 'Outro',
};

export const targetOptions = Object.entries(sprayTargetLabels).map(([value, label]) => ({ value, label }));
export const qualityOptions = Object.entries(sprayQualityLabels).map(([value, label]) => ({ value, label }));
export const specialSituationOptions = Object.entries(specialSituationLabels).map(([value, label]) => ({ value, label }));
export const targetStructureOptions = Object.entries(targetStructureLabels).map(([value, label]) => ({ value, label }));
export const canopyDensityOptions = Object.entries(canopyDensityLabels).map(([value, label]) => ({ value, label }));
export const brandOptions = Object.entries(brandLabels).map(([value, label]) => ({ value, label }));
export const familyOptions = Object.entries(nozzleFamilyLabels).map(([value, label]) => ({ value, label }));
