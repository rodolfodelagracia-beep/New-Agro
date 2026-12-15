const hectare = 10000;

export function readValue(raw, { optional, count, percent, allowZero } = {}) {
  const text = raw.trim();
  if (!text) return optional ? null : NaN;
  // Accept Brazilian thousands groups for population and counts only.
  const grouped = count && /^\d{1,3}(\.\d{3})+$/.test(text);
  if (!grouped && !(count ? /^\d+$/ : /^(?:\d+[.,]?\d*|[.,]\d+)$/).test(text)) return NaN;
  const number = Number(grouped ? text.replaceAll('.', '') : text.replace(',', '.'));
  if (!Number.isFinite(number) || number > Number.MAX_SAFE_INTEGER ||
    (!allowZero && number === 0) || (percent && number > 100)) return NaN;
  return number;
}

function compare(observed, target) {
  if (observed == null) return null;
  return 100 * (observed / target - 1);
}

// Dose in kg/ha, row spacing in cm, effective swath and distance in m.
// All test quantities (including measured weight) use g in rows, kg for broadcast.
export function fertilizer({ dose, spacing, width, distance, area, observed }) {
  const broadcast = width != null;
  const strip = broadcast ? width : spacing / 100;
  const perMeter = dose * strip / hectare * (broadcast ? 1 : 1000);
  const target = perMeter * distance;
  return {
    perMeter, target,
    totalKg: area == null ? null : dose * area,
    actualRate: observed == null ? null : observed / target * dose,
    deviation: compare(observed, target),
  };
}

// Population is plants/ha. A direct seeds/ha rate is already corrected.
export function seeds({ population, germination, rate, spacing, distance, area, pms, observed }) {
  const perHa = rate ?? population * 100 / germination;
  const perMeter = perHa * (spacing / 100) / hectare;
  const target = perMeter * distance;
  const kgHa = pms == null ? null : perHa * pms / 1e6;
  return {
    perHa, perMeter, target, gapCm: 100 / perMeter, kgHa,
    totalSeeds: area == null ? null : perHa * area,
    totalKg: area == null || kgHa == null ? null : kgHa * area,
    actualRate: observed == null ? null : observed / distance,
    deviation: compare(observed, target),
  };
}
