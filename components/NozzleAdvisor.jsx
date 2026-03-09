import React, { useMemo, useState } from 'react';
import { AlertTriangle, BadgeInfo, CheckCircle2, Droplets, Wind } from 'lucide-react';
import { ClimateBadge } from './ClimateBadge.jsx';
import { NozzleRecommendationCard } from './NozzleRecommendationCard.jsx';
import { adviseNozzle } from '../lib/spray/nozzleAdvisor.js';
import { demoScenarios } from '../lib/spray/demoScenarios.js';
import {
  Brand,
  CanopyDensity,
  NozzleFamily,
  SpecialSituation,
  SprayQuality,
  SprayTargetType,
  TargetStructure,
  brandOptions,
  canopyDensityOptions,
  familyOptions,
  qualityOptions,
  specialSituationOptions,
  sprayTargetLabels,
  targetOptions,
  targetStructureOptions,
} from '../types/nozzle.js';

function SelectField({ label, value, onChange, options, helper }) {
  return (
    <label className="field">
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
      {helper ? <small className="field-helper">{helper}</small> : null}
    </label>
  );
}

function ToggleField({ label, checked, onChange }) {
  return (
    <label className="switch-field">
      <span>{label}</span>
      <button type="button" className={checked ? 'switch active' : 'switch'} onClick={() => onChange(!checked)}>
        <span />
        {checked ? 'Sim' : 'Não'}
      </button>
    </label>
  );
}

function Field({ label, value, onChange, helper }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input value={value} onChange={(e) => onChange(e.target.value)} inputMode="decimal" />
      {helper ? <small className="field-helper">{helper}</small> : null}
    </label>
  );
}

function Metric({ label, value }) {
  return (
    <div className="metric compact-metric">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function formatMetric(value, decimals = 1) {
  return Number(value || 0).toFixed(decimals).replace('.', ',');
}

export function NozzleAdvisor({ currentFlowPerNozzle, computedVolumeLha, spacingCm, speedKmh, tankL }) {
  const [targetType, setTargetType] = useState(SprayTargetType.HERBICIDE_SYSTEMIC_POST);
  const [bulaQuality, setBulaQuality] = useState(SprayQuality.NOT_INFORMED);
  const [specialSituation, setSpecialSituation] = useState(SpecialSituation.NONE);
  const [temperatureC, setTemperatureC] = useState('26');
  const [humidityPct, setHumidityPct] = useState('65');
  const [windKmh, setWindKmh] = useState('6');
  const [gusty, setGusty] = useState(false);
  const [inversion, setInversion] = useState(false);
  const [targetStructure, setTargetStructure] = useState(TargetStructure.EXTERNAL_LEAVES);
  const [canopyDensity, setCanopyDensity] = useState(CanopyDensity.MEDIUM);
  const [brand, setBrand] = useState(Brand.GENERIC);
  const [preferredFamily, setPreferredFamily] = useState(NozzleFamily.AUTOMATIC);
  const [useAutomaticVolume, setUseAutomaticVolume] = useState(true);
  const [manualVolume, setManualVolume] = useState('');

  const resolvedTargetVolume = useAutomaticVolume
    ? computedVolumeLha
    : Number(String(manualVolume).replace(',', '.')) || 0;

  const advisorResult = useMemo(() => adviseNozzle({
    targetType,
    targetLabel: sprayTargetLabels[targetType],
    bulaQuality,
    specialSituation,
    climate: {
      temperatureC,
      humidityPct,
      windKmh,
      gusty,
      inversion,
    },
    targetStructure,
    canopyDensity,
    brand,
    preferredFamily,
    targetVolumeLha: resolvedTargetVolume,
    currentFlowPerNozzle,
    spacingCm,
    speedKmh,
    tankL,
  }), [
    targetType,
    bulaQuality,
    specialSituation,
    temperatureC,
    humidityPct,
    windKmh,
    gusty,
    inversion,
    targetStructure,
    canopyDensity,
    brand,
    preferredFamily,
    resolvedTargetVolume,
    currentFlowPerNozzle,
    spacingCm,
    speedKmh,
    tankL,
  ]);

  const scenarioResults = useMemo(
    () => demoScenarios.map((scenario) => ({ ...scenario, result: adviseNozzle(scenario.inputs) })),
    [],
  );

  return (
    <section className="card advisor-card">
      <div className="card-title advisor-title-row">
        <div>
          <span className="hero-badge advisor-pill"><Droplets size={16} /> Escolha da ponta</span>
          <h3>Orientador de Pontas</h3>
          <p>
            Recomendação modular para ponta, classe de gotas, faixa de pressão e uso de catálogo.
            O sistema respeita a hierarquia técnica: bula, clima, alvo, vazão e disponibilidade do fabricante.
          </p>
        </div>
        {advisorResult.climate.status === 'inadequate' ? (
          <div className="blocking-banner">
            <AlertTriangle size={18} />
            <span>{advisorResult.climate.blockingMessage}</span>
          </div>
        ) : null}
      </div>

      <div className="advisor-grid">
        <div className="advisor-column">
          <NozzleRecommendationCard title="Entradas técnicas" subtitle="Informações que guiam a escolha agronômica.">
            <div className="grid two">
              <SelectField label="Tipo de aplicação / alvo" value={targetType} onChange={setTargetType} options={targetOptions} />
              <SelectField label="Classe de gotas exigida na bula" value={bulaQuality} onChange={setBulaQuality} options={qualityOptions} />
              <SelectField label="Situação especial do produto" value={specialSituation} onChange={setSpecialSituation} options={specialSituationOptions} />
              <SelectField label="Estrutura do alvo / cobertura" value={targetStructure} onChange={setTargetStructure} options={targetStructureOptions} />
              <SelectField label="Densidade do dossel" value={canopyDensity} onChange={setCanopyDensity} options={canopyDensityOptions} />
              <SelectField label="Fabricante da ponta" value={brand} onChange={setBrand} options={brandOptions} />
              <SelectField label="Família de ponta preferida" value={preferredFamily} onChange={setPreferredFamily} options={familyOptions} />
              <div className="field frozen-field">
                <span>Vazão por bico (L/min)</span>
                <input value={formatMetric(currentFlowPerNozzle, 2)} disabled />
                <small className="field-helper">Reaproveitada do módulo de pulverização acima.</small>
              </div>
              <div className="field frozen-field">
                <span>Espaçamento entre bicos (cm)</span>
                <input value={formatMetric(spacingCm, 0)} disabled />
                <small className="field-helper">Valor sincronizado com a configuração do pulverizador.</small>
              </div>
              <div className="field frozen-field">
                <span>Velocidade (km/h)</span>
                <input value={formatMetric(speedKmh, 1)} disabled />
                <small className="field-helper">Velocidade atual calculada no app.</small>
              </div>
            </div>

            <div className="subhead">Clima</div>
            <div className="grid climate-grid">
              <Field label="Temperatura do ar (°C)" value={temperatureC} onChange={setTemperatureC} />
              <Field label="Umidade relativa (%)" value={humidityPct} onChange={setHumidityPct} />
              <Field label="Velocidade do vento (km/h)" value={windKmh} onChange={setWindKmh} />
              <ToggleField label="Rajadas / vento instável" checked={gusty} onChange={setGusty} />
              <ToggleField label="Suspeita de inversão térmica / sem vento" checked={inversion} onChange={setInversion} />
            </div>

            <div className="subhead">Volume alvo (L/ha)</div>
            <div className="toggle-row compact">
              <button className={useAutomaticVolume ? 'choice active' : 'choice'} onClick={() => setUseAutomaticVolume(true)}>Usar cálculo atual</button>
              <button className={!useAutomaticVolume ? 'choice active' : 'choice'} onClick={() => setUseAutomaticVolume(false)}>Editar manualmente</button>
            </div>
            {useAutomaticVolume ? (
              <div className="field frozen-field">
                <span>Volume alvo automático</span>
                <input value={formatMetric(computedVolumeLha, 1)} disabled />
                <small className="field-helper">O valor acompanha automaticamente o volume calculado no pulverizador.</small>
              </div>
            ) : (
              <Field
                label="Volume alvo manual (L/ha)"
                value={manualVolume}
                onChange={setManualVolume}
                helper="Use ajuste manual apenas quando quiser trabalhar com volume alvo diferente do volume calculado."
              />
            )}
          </NozzleRecommendationCard>
        </div>

        <div className="advisor-column">
          <NozzleRecommendationCard title="Resultado da recomendação" subtitle="Resultado informativo e pronto para crescer com catálogos reais.">
            <div className="advisor-summary-grid">
              <div className="metric climate-metric">
                <span>Diagnóstico climático</span>
                <div className="climate-line">
                  <ClimateBadge status={advisorResult.climate.status} />
                  <strong>{advisorResult.climate.statusLabel}</strong>
                </div>
                <small>{formatMetric(advisorResult.climate.temperature, 1)} °C · {formatMetric(advisorResult.climate.humidity, 0)}% UR · {formatMetric(advisorResult.climate.wind, 1)} km/h</small>
              </div>
              <div className="metric recommendation-metric">
                <span>Recomendação principal</span>
                <strong>{advisorResult.summary.familyLabel}</strong>
                <small>{advisorResult.summary.recommendedQualityLabel} · {advisorResult.summary.pressureRangeLabel}</small>
              </div>
            </div>

            <div className="advisor-kpis">
              <Metric label="Classe de gotas" value={advisorResult.summary.recommendedQualityLabel} />
              <Metric label="Faixa técnica" value={advisorResult.summary.qualityRangeLabel} />
              <Metric label="Faixa de pressão" value={advisorResult.summary.pressureRangeLabel} />
              <Metric label="Vazão alvo por bico" value={advisorResult.summary.targetFlowLabel} />
            </div>

            <div className="recommendation-panel">
              <div className="recommendation-row">
                <span>Família recomendada</span>
                <strong>{advisorResult.summary.familyLabel}</strong>
              </div>
              <div className="recommendation-row">
                <span>Volume atual calculado</span>
                <strong>{advisorResult.summary.currentVolumeLabel}</strong>
              </div>
              <div className="recommendation-row">
                <span>Autonomia estimada</span>
                <strong>{advisorResult.summary.autonomyLabel}</strong>
              </div>
              <div className="recommendation-row">
                <span>Modo do sistema</span>
                <strong>{advisorResult.genericMode ? 'Genérico / sem ponta exata' : 'Catálogo carregado'}</strong>
              </div>
            </div>
          </NozzleRecommendationCard>

          <NozzleRecommendationCard title="Pontas sugeridas" subtitle="Top 3 opções quando existir catálogo carregado.">
            {advisorResult.selection.suggestions.length ? (
              <div className="suggestion-list">
                {advisorResult.selection.suggestions.map((item, index) => (
                  <div className="suggestion-card" key={`${item.model}-${item.recommendedPressureBar}-${index}`}>
                    <div className="suggestion-head">
                      <strong>Top {index + 1}</strong>
                      <span>{item.brand} · {item.model}</span>
                    </div>
                    <div className="suggestion-grid">
                      <span>Família: <strong>{item.familyLabel}</strong></span>
                      <span>Ângulo: <strong>{item.angleDeg}°</strong></span>
                      <span>Faixa útil: <strong>{item.pressureMinBar} a {item.pressureMaxBar} bar</strong></span>
                      <span>Pressão recomendada: <strong>{formatMetric(item.recommendedPressureBar, 1)} bar</strong></span>
                      <span>Vazão: <strong>{formatMetric(item.recommendedFlowLmin, 2)} L/min</strong></span>
                      <span>Classe de gotas: <strong>{item.sprayQualityLabel}</strong></span>
                    </div>
                    <p>{item.note}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="generic-panel">
                <div className="generic-badge"><BadgeInfo size={16} /> Modo genérico ativo</div>
                <p>
                  <strong>{advisorResult.summary.familyLabel}</strong> com gotas <strong>{advisorResult.summary.recommendedQualityLabel.toLowerCase()}</strong>
                  {' '}na faixa de <strong>{advisorResult.summary.pressureRangeLabel}</strong>.
                </p>
                <p>{advisorResult.selection.genericNotice}</p>
                <p>Para indicar a ponta exata, selecione um fabricante com catálogo carregado.</p>
              </div>
            )}
          </NozzleRecommendationCard>

          <NozzleRecommendationCard title="Justificativa técnica" subtitle="Texto curto, claro e agronomicamente consistente.">
            <p className="justification">{advisorResult.justification}</p>
            {advisorResult.notes.length ? (
              <ul className="advice-list positive">
                {advisorResult.notes.map((note) => (
                  <li key={note}><CheckCircle2 size={16} /> <span>{note}</span></li>
                ))}
              </ul>
            ) : null}
          </NozzleRecommendationCard>

          <NozzleRecommendationCard title="Alertas e travas" subtitle="A recomendação nunca substitui bula, clima seguro e assistência técnica.">
            <ul className="advice-list">
              {advisorResult.alerts.map((alert) => (
                <li key={alert}><AlertTriangle size={16} /> <span>{alert}</span></li>
              ))}
            </ul>
          </NozzleRecommendationCard>
        </div>
      </div>

      <details className="demo-details">
        <summary><Wind size={16} /> Cenários demonstrativos da lógica</summary>
        <div className="demo-grid">
          {scenarioResults.map((scenario) => (
            <div className="demo-card" key={scenario.id}>
              <strong>{scenario.name}</strong>
              <span>{scenario.expected}</span>
              <div className="demo-result">
                <ClimateBadge status={scenario.result.climate.status} />
                <p>{scenario.result.summary.recommendedQualityLabel} · {scenario.result.summary.familyLabel}</p>
              </div>
            </div>
          ))}
        </div>
      </details>
    </section>
  );
}
