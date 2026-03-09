import { getCatalogByBrand } from '../../data/nozzles/index.js';
import {
  Brand,
  ClimateStatus,
  NozzleFamily,
  SpecialSituation,
  SprayQuality,
  sprayQualityLabels,
  nozzleFamilyLabels,
  climateStatusLabels,
} from '../../types/nozzle.js';
import {
  coarsenRange,
  formatQualityRange,
  getBaseQualityRange,
  getFamilyGenericObservation,
  getFamilyPriority,
  getSuggestedPressureRange,
  isCoverageCritical,
  isFamilyCompatible,
  isHighDriftRisk,
  normalizePreferredFamily,
} from './nozzleRules.js';

function toNumber(value) {
  const parsed = Number(String(value).replace(',', '.'));
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatNumber(value, decimals = 2) {
  return toNumber(value).toFixed(decimals).replace('.', ',');
}

export function validateClimate({ temperatureC, humidityPct, windKmh, gusty, inversion }) {
  const temperature = toNumber(temperatureC);
  const humidity = toNumber(humidityPct);
  const wind = toNumber(windKmh);
  const observations = [];
  const warnings = [];

  if (gusty) {
    warnings.push('Há rajadas ou vento instável no momento.');
  }

  if (inversion) {
    warnings.push('Há suspeita de inversão térmica ou condição de sem vento.');
  }

  if (wind < 3) {
    warnings.push('Vento abaixo de 3 km/h aumenta o risco de inversão térmica.');
  }

  if (wind > 10) {
    warnings.push('Vento acima de 10 km/h aumenta o risco de deriva.');
  }

  if (temperature > 32) {
    warnings.push('Temperatura acima de 32 °C tende a aumentar perdas por evaporação.');
  } else if (temperature > 30) {
    observations.push('Temperatura alta: monitore evaporação e deriva.');
  }

  if (humidity < 50) {
    warnings.push('Umidade relativa abaixo de 50% aumenta o risco de evaporação e gotas finas.');
  } else if (humidity < 55) {
    observations.push('Umidade abaixo da faixa ideal exige atenção.');
  }

  let status = ClimateStatus.ATTENTION;

  if (gusty || inversion || wind < 3 || wind > 10 || temperature > 32 || humidity < 50) {
    status = ClimateStatus.INADEQUATE;
  } else if (temperature < 30 && humidity > 55 && wind >= 3 && wind <= 10) {
    status = ClimateStatus.IDEAL;
  }

  if (status === ClimateStatus.IDEAL) {
    observations.unshift('Janela climática favorável para pulverização, considerando apenas os parâmetros informados.');
  }

  if (status === ClimateStatus.ATTENTION && observations.length === 0) {
    observations.push('Condição intermediária: aplique apenas com ajuste fino de ponta, pressão e deriva.');
  }

  return {
    status,
    statusLabel: climateStatusLabels[status],
    temperature,
    humidity,
    wind,
    observations,
    warnings,
    blockingMessage: status === ClimateStatus.INADEQUATE
      ? 'Condição climática inadequada para pulverização segura. Adie a aplicação.'
      : '',
  };
}

function chooseQuality(range, context) {
  const [minQuality, maxQuality] = range;
  const {
    coverageCritical,
    driftRisk,
    targetStructure,
    specialSituation,
  } = context;

  if (specialSituation === SpecialSituation.AUXINIC) {
    return maxQuality;
  }

  if (driftRisk || targetStructure === 'soil_horizontal') {
    return maxQuality;
  }

  if (coverageCritical) {
    return minQuality;
  }

  return maxQuality;
}

function resolveQualityRecommendation(input, climate) {
  const alerts = [];
  const notes = [];
  const bulaControls = input.bulaQuality && input.bulaQuality !== SprayQuality.NOT_INFORMED;

  let qualityRange = getBaseQualityRange(input.targetType);
  const coverageCritical = isCoverageCritical(input.targetType, input.targetStructure, input.canopyDensity);
  const driftRisk = isHighDriftRisk(input.specialSituation, climate.status);

  if (!bulaControls) {
    if ([SpecialSituation.HIGH_DRIFT_SENSITIVITY, SpecialSituation.SENSITIVE_AREA].includes(input.specialSituation)) {
      qualityRange = coarsenRange(qualityRange, 1);
      notes.push('A classe de gotas foi deslocada para mais grossa por sensibilidade à deriva.');
    }

    if (input.specialSituation === SpecialSituation.AUXINIC) {
      qualityRange = [SprayQuality.VERY_COARSE, SprayQuality.EXTREMELY_COARSE];
      notes.push('Herbicidas auxínicos exigem espectro mais grosso e maior controle de deriva.');
    }

    if (climate.status === ClimateStatus.ATTENTION) {
      qualityRange = coarsenRange(qualityRange, 1);
      notes.push('O clima em atenção deslocou a recomendação para gotas mais grossas.');
    }
  } else {
    notes.push('A bula informou a classe de gotas e foi tratada como prioridade.');
    if (climate.status !== ClimateStatus.IDEAL) {
      alerts.push(`A bula informou classe ${sprayQualityLabels[input.bulaQuality]}, mas o clima atual exige cuidado extra com deriva e evaporação.`);
    }
  }

  const recommendedQuality = bulaControls
    ? input.bulaQuality
    : chooseQuality(qualityRange, {
        coverageCritical,
        driftRisk,
        targetStructure: input.targetStructure,
        specialSituation: input.specialSituation,
      });

  return {
    bulaControls,
    coverageCritical,
    driftRisk,
    qualityRange,
    qualityRangeLabel: formatQualityRange(qualityRange),
    recommendedQuality,
    recommendedQualityLabel: sprayQualityLabels[recommendedQuality],
    notes,
    alerts,
  };
}

function resolveFamilyRecommendation(input, climate, qualityRecommendation) {
  const alerts = [...qualityRecommendation.alerts];
  const notes = [];
  const preferredFamily = normalizePreferredFamily(input.preferredFamily);
  const familyContext = {
    targetType: input.targetType,
    climateStatus: climate.status,
    specialSituation: input.specialSituation,
    coverageCritical: qualityRecommendation.coverageCritical,
    driftRisk: qualityRecommendation.driftRisk,
  };

  const priority = getFamilyPriority(familyContext);
  let family = priority[0];

  if (preferredFamily) {
    const preferredIsCompatible = isFamilyCompatible(preferredFamily, familyContext);
    const preferredAllowedByConeRule = preferredFamily !== NozzleFamily.HOLLOW_CONE ||
      (climate.status === ClimateStatus.IDEAL && !qualityRecommendation.driftRisk && qualityRecommendation.coverageCritical);

    if (preferredIsCompatible && preferredAllowedByConeRule) {
      family = preferredFamily;
      notes.push('A preferência do usuário foi mantida por ser compatível com o cenário técnico.');
    } else {
      alerts.push('Preferência do usuário não é a mais indicada para este cenário; recomendação ajustada automaticamente.');
    }
  }

  if (input.specialSituation === SpecialSituation.AUXINIC && family !== NozzleFamily.FLAT_FAN_AIR_INDUCTION) {
    family = NozzleFamily.FLAT_FAN_AIR_INDUCTION;
    notes.push('A aplicação crítica de deriva priorizou ponta com indução de ar.');
  }

  const pressureRange = getSuggestedPressureRange(family, qualityRecommendation.recommendedQuality);

  return {
    family,
    familyLabel: nozzleFamilyLabels[family],
    priority,
    pressureRange,
    notes,
    alerts,
  };
}

function buildJustification(input, climate, qualityRecommendation, familyRecommendation, genericMode) {
  const reasons = [];

  if (qualityRecommendation.bulaControls) {
    reasons.push(`A bula foi priorizada e manteve a classe ${qualityRecommendation.recommendedQualityLabel.toLowerCase()}`);
  } else {
    reasons.push(`o alvo ${input.targetLabel.toLowerCase()} pede gotas ${qualityRecommendation.qualityRangeLabel.toLowerCase()}`);
  }

  if (qualityRecommendation.driftRisk) {
    reasons.push('o risco de deriva elevou a recomendação para um espectro mais seguro');
  }

  if (qualityRecommendation.coverageCritical && climate.status === ClimateStatus.IDEAL && !qualityRecommendation.driftRisk) {
    reasons.push('a necessidade de cobertura favoreceu uma família com melhor distribuição foliar');
  }

  reasons.push(`a família ${familyRecommendation.familyLabel.toLowerCase()} foi priorizada para trabalhar na faixa de ${familyRecommendation.pressureRange.label}`);

  if (genericMode) {
    reasons.push('a ponta exata depende do catálogo do fabricante carregado no sistema');
  }

  return `Como ${reasons.join(', ')}, a recomendação foi ajustada para equilibrar cobertura, segurança operacional e menor risco de deriva.`;
}

function selectCatalogNozzles(input, familyRecommendation, qualityRecommendation, metrics) {
  const catalog = getCatalogByBrand(input.brand);

  if (!catalog.length) {
    return {
      catalogLoaded: false,
      suggestions: [],
      genericNotice: getFamilyGenericObservation(familyRecommendation.family, input.brand),
    };
  }

  const targetFlow = metrics.targetFlowPerNozzle;
  const families = [familyRecommendation.family, ...familyRecommendation.priority.filter((item) => item !== familyRecommendation.family)];
  const results = [];

  for (const nozzle of catalog) {
    if (!families.includes(nozzle.family)) continue;

    const rangeMid = (toNumber(nozzle.pressureMinBar) + toNumber(nozzle.pressureMaxBar)) / 2;

    for (const entry of nozzle.entries ?? []) {
      const entryFlow = toNumber(entry.flowLmin);
      const pressure = toNumber(entry.pressureBar);
      const tolerance = targetFlow > 0 ? Math.abs(entryFlow - targetFlow) / targetFlow : 999;
      const familyPenalty = families.indexOf(nozzle.family) * 0.08;
      const pressurePenalty = rangeMid > 0 ? Math.abs(pressure - rangeMid) / rangeMid : 0;
      const driftPenalty = qualityRecommendation.driftRisk && ![NozzleFamily.FLAT_FAN_AIR_INDUCTION, NozzleFamily.PRE_ORIFICE].includes(nozzle.family)
        ? 0.25
        : 0;
      const qualityPenalty = entry.sprayQuality === qualityRecommendation.recommendedQuality ? 0 : 0.18;

      if (tolerance > 0.1) continue;
      if (entry.sprayQuality && entry.sprayQuality !== qualityRecommendation.recommendedQuality) continue;

      results.push({
        score: tolerance + familyPenalty + pressurePenalty + driftPenalty + qualityPenalty,
        brand: nozzle.brand,
        model: nozzle.model,
        family: nozzle.family,
        familyLabel: nozzleFamilyLabels[nozzle.family],
        angleDeg: nozzle.angleDeg,
        size: nozzle.size,
        isoColor: nozzle.isoColor,
        pressureMinBar: nozzle.pressureMinBar,
        pressureMaxBar: nozzle.pressureMaxBar,
        recommendedPressureBar: pressure,
        recommendedFlowLmin: entryFlow,
        sprayQuality: entry.sprayQuality,
        sprayQualityLabel: sprayQualityLabels[entry.sprayQuality] ?? 'Não informado',
        note: nozzle.note ?? 'Validar no catálogo oficial do fabricante antes da aplicação.',
      });
    }
  }

  return {
    catalogLoaded: true,
    suggestions: results.sort((a, b) => a.score - b.score).slice(0, 3),
    genericNotice: '',
  };
}

function buildAlerts(input, climate, qualityRecommendation, familyRecommendation, metrics, selection) {
  const alerts = [
    ...qualityRecommendation.alerts,
    ...familyRecommendation.alerts,
  ];

  if (climate.status === ClimateStatus.INADEQUATE) {
    alerts.unshift('Condição climática inadequada para pulverização segura. Adie a aplicação.');
  }

  if (metrics.targetFlowPerNozzle > metrics.currentFlowPerNozzle * 1.08) {
    alerts.push('Evite aumentar apenas a pressão para atingir mais vazão, pois isso tende a reduzir o tamanho das gotas. Considere também ponta de maior vazão/orifício.');
  }

  if (selection.catalogLoaded && selection.suggestions.length === 0) {
    alerts.push('Nenhuma ponta do catálogo carregado atendeu vazão, classe de gotas e família ao mesmo tempo. Revise volume, velocidade, pressão e modelo disponível.');
  }

  if (!selection.catalogLoaded) {
    alerts.push('Sem catálogo do fabricante carregado, a indicação exata da ponta não pode ser garantida.');
  }

  alerts.push('Sempre seguir a bula do produto e a orientação do engenheiro agrônomo responsável.');

  return Array.from(new Set(alerts));
}

function buildNotes(climate, qualityRecommendation, familyRecommendation) {
  return [
    ...climate.observations,
    ...qualityRecommendation.notes,
    ...familyRecommendation.notes,
  ];
}

export function adviseNozzle(input) {
  const climate = validateClimate(input.climate);
  const speedKmh = toNumber(input.speedKmh);
  const spacingCm = toNumber(input.spacingCm);
  const spacingM = spacingCm / 100;
  const targetVolumeLha = toNumber(input.targetVolumeLha);
  const currentFlowPerNozzle = toNumber(input.currentFlowPerNozzle);
  const currentVolumeLha = speedKmh > 0 && spacingCm > 0
    ? (currentFlowPerNozzle * 60000) / (speedKmh * spacingCm)
    : 0;
  const autonomyHa = currentVolumeLha > 0 ? toNumber(input.tankL) / currentVolumeLha : 0;
  const targetFlowPerNozzle = speedKmh > 0 && spacingM > 0
    ? (targetVolumeLha * speedKmh * spacingM) / 600
    : 0;

  const qualityRecommendation = resolveQualityRecommendation(input, climate);
  const familyRecommendation = resolveFamilyRecommendation(input, climate, qualityRecommendation);
  const metrics = {
    currentFlowPerNozzle,
    currentVolumeLha,
    autonomyHa,
    targetFlowPerNozzle,
  };

  const selection = selectCatalogNozzles(input, familyRecommendation, qualityRecommendation, metrics);
  const genericMode = !selection.catalogLoaded || selection.suggestions.length === 0;
  const alerts = buildAlerts(input, climate, qualityRecommendation, familyRecommendation, metrics, selection);
  const notes = buildNotes(climate, qualityRecommendation, familyRecommendation);
  const justification = buildJustification(input, climate, qualityRecommendation, familyRecommendation, genericMode);

  return {
    climate,
    metrics,
    qualityRecommendation,
    familyRecommendation,
    selection,
    genericMode,
    alerts,
    notes,
    justification,
    summary: {
      climateLabel: climate.statusLabel,
      recommendedQualityLabel: qualityRecommendation.recommendedQualityLabel,
      qualityRangeLabel: qualityRecommendation.qualityRangeLabel,
      familyLabel: familyRecommendation.familyLabel,
      pressureRangeLabel: familyRecommendation.pressureRange.label,
      targetFlowLabel: `${formatNumber(targetFlowPerNozzle)} L/min`,
      currentVolumeLabel: `${formatNumber(currentVolumeLha, 1)} L/ha`,
      autonomyLabel: `${formatNumber(autonomyHa, 1)} ha`,
    },
  };
}
