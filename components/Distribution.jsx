import React, { useState } from 'react';
import { Ruler, RotateCcw } from 'lucide-react';
import { fertilizer, seeds, readValue } from '../lib/distribution.js';

const modes = {
  adubo: [['row', 'Em linha'], ['broadcast', 'A lanço']],
  sementes: [['plants', 'Plantas/ha'], ['seeds', 'Sementes/ha']],
};

const spacing = { id: 'spacing', label: 'Espaçamento entre linhas (cm)', example: '50' };
const area = { id: 'area', label: 'Área total (ha)', example: '10' };

function fieldsFor(mode) {
  const broadcast = mode === 'broadcast';
  const seed = mode === 'seeds' || mode === 'plants';
  const required = seed
    ? mode === 'plants'
      ? [
          { id: 'population', label: 'População desejada (plantas/ha)', example: '60000', count: true },
          { id: 'germination', label: 'Germinação (%)', example: '90', percent: true },
        ]
      : [{ id: 'rate', label: 'Dose (sementes/ha)', example: '70000', count: true }]
    : [{ id: 'dose', label: 'Dose de adubo (kg/ha)', example: '300' }];

  required.push(
    broadcast ? { id: 'width', label: 'Largura efetiva da faixa (m)', example: '12' } : spacing,
    { id: 'distance', label: 'Distância do teste (m)', example: '50' },
  );
  const extra = [area];
  if (seed) extra.push({ id: 'pms', label: 'Peso de mil sementes (g)', example: '300' });
  extra.push({
    id: 'observed', allowZero: true, count: seed,
    label: seed ? 'Sementes contadas em uma linha' :
      broadcast ? 'Peso total coletado (kg)' : 'Peso coletado em uma linha (g)',
    example: seed ? '165' : broadcast ? '18' : '750',
  });
  return [...required, ...extra.map(field => ({ ...field, optional: true }))];
}

function format(value, digits = 2) {
  if (value > 0 && value < 10 ** -digits) return '< ' + format(10 ** -digits, digits);
  return value.toLocaleString('pt-BR', { maximumFractionDigits: digits });
}

function Result({ label, value, unit, digits }) {
  if (value == null) return null;
  return (
    <div className="dist-row">
      <dt>{label}</dt>
      <dd>{format(value, digits)} {unit}</dd>
    </div>
  );
}

function Results({ seed, broadcast, values, result }) {
  const weight = broadcast ? 'kg' : 'g';
  const diff = result.deviation;
  const delta = diff == null || Math.abs(diff) < 1e-8 ? 0 : diff;
  return (
    <>
      <div className="result-highlight">
        <div>
          <span className="result-label">
            {broadcast ? 'Total da máquina' : 'Por linha'} em {format(values.distance)} m
          </span>
          <strong>{seed ? format(result.target, 0) + ' sementes' : format(result.target, broadcast ? 3 : 2) + ' ' + weight}</strong>
        </div>
        <Ruler size={28} aria-hidden="true" />
      </div>
      <dl className="dist-list">
        <Result label={broadcast ? 'Por metro percorrido' : 'Por metro de linha'}
          value={result.perMeter} digits={broadcast ? 4 : 3} unit={seed ? 'sementes' : weight} />
        <Result label="Distância entre sementes" value={result.gapCm} unit="cm" />
        <Result label="Sementes por hectare" value={result.perHa} digits={0} />
        <Result label="Peso por hectare" value={result.kgHa} unit="kg/ha" />
        <Result label="Total de sementes" value={result.totalSeeds} digits={0} />
        <Result label={seed ? 'Peso total' : 'Adubo para a área'} value={result.totalKg} unit="kg" />
      </dl>
      {diff != null && (
        <p className="status ok">
          {seed ? 'Contagem' : 'Dose medida'} de {format(result.actualRate)} {seed ? 'sementes/m' : 'kg/ha'}
          {delta === 0 ? ', igual à meta.' :
            ' · ' + format(Math.abs(delta)) + '% ' + (delta > 0 ? 'acima' : 'abaixo') + ' da meta.'}
        </p>
      )}
      <p className="hint">
        {broadcast ? 'Use a largura útil entre passadas, já considerando a sobreposição. Compare com a massa total distribuída no percurso.' :
          seed ? 'Conte as sementes de uma única linha no trecho de teste. A contagem exibida é aproximada.' :
          'Pese o adubo de uma única linha no trecho de teste. Desconte o peso do recipiente.'}
      </p>
    </>
  );
}

export function Distribution({ kind }) {
  const [mode, setMode] = useState(modes[kind][0][0]);
  const [inputs, setInputs] = useState({ distance: '50' });
  const seed = kind === 'sementes';
  const broadcast = mode === 'broadcast';
  const fields = fieldsFor(mode);
  const values = Object.fromEntries(fields.map(f => [f.id, readValue(inputs[f.id] ?? '', f)]));
  const valid = Object.values(values).every(v => v == null || Number.isFinite(v));
  const result = valid ? (seed ? seeds(values) : fertilizer(values)) : null;

  function renderInput(f) {
    const value = inputs[f.id] ?? '';
    const invalid = value.trim() !== '' && Number.isNaN(values[f.id]);
    const errorId = kind + '-' + f.id + '-error';
    const error = f.percent ? 'Informe mais de 0 e até 100%.' :
      f.count ? (f.allowZero ? 'Use um inteiro a partir de zero.' : 'Use um inteiro positivo.') :
      f.allowZero ? 'Informe zero ou um peso positivo.' : 'Informe um valor maior que zero.';
    return (
      <label className="field" key={f.id}>
        <span>{f.label}</span>
        <input inputMode={f.count ? 'numeric' : 'decimal'} value={value}
          placeholder={'Ex. ' + f.example} aria-invalid={invalid}
          aria-describedby={invalid ? errorId : undefined}
          onChange={e => setInputs({ ...inputs, [f.id]: e.target.value })} />
        {invalid && <small id={errorId}>{error}</small>}
      </label>
    );
  }

  return (
    <section className="panel-grid distribution" aria-label={'Distribuição de ' + kind}>
      <article className="card">
        <div className="dist-header">
          <h2 className="card-title">Distribuição de {kind}</h2>
          <button className="dist-clear" onClick={() => setInputs({})}>
            <RotateCcw size={14} aria-hidden="true" /> Limpar
          </button>
        </div>
        <div className="toggle-row" role="group" aria-label={seed ? 'Base de cálculo' : 'Tipo de distribuição'}>
          {modes[kind].map(([key, label]) => (
            <button key={key} className={mode === key ? 'choice active' : 'choice'}
              aria-pressed={mode === key} onClick={() => {
                if (mode !== key) {
                  setMode(key);
                  setInputs({ ...inputs, observed: '' });
                }
              }}>{label}</button>
          ))}
        </div>
        <div className="grid two">{fields.filter(f => !f.optional).map(renderInput)}</div>
        {seed && <p className="hint">{mode === 'plants'
          ? 'O cálculo corrige apenas a germinação informada. Perdas no campo podem reduzir a população final.'
          : 'Informe a quantidade a semear, já corrigida para as perdas previstas.'}</p>}
        <h3 className="subhead">Dados opcionais</h3>
        <div className="grid two">{fields.filter(f => f.optional).map(renderInput)}</div>
      </article>
      <article className="card results-card" aria-live="polite" aria-atomic="true">
        <h2 className="card-title">Meta de distribuição</h2>
        {result ? <Results seed={seed} broadcast={broadcast} values={values} result={result} /> :
          <p className="dist-empty">{fields.some(f => inputs[f.id]?.trim() && Number.isNaN(values[f.id]))
            ? 'Corrija os valores indicados para calcular a distribuição.'
            : 'Preencha os campos obrigatórios para ver ' + (seed ? 'quantas sementes contar por linha.' :
              broadcast ? 'o peso total a distribuir no percurso.' : 'quantos gramas coletar por linha.')}</p>}
      </article>
    </section>
  );
}
