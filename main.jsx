import React, { useMemo, useState } from 'react';
import ReactDOM from 'react-dom/client';
import { Calculator, Droplets, Tractor, Gauge, Sprout, Beaker, ArrowRight } from 'lucide-react';
import { NozzleAdvisor } from './components/NozzleAdvisor.jsx';
import './styles.css';

function App() {
  const [tab, setTab] = useState('calagem');

  const [k, setK] = useState('0');
  const [ca, setCa] = useState('0');
  const [mg, setMg] = useState('0');
  const [hal, setHal] = useState('0');
  const [p, setP] = useState('0');
  const [vAlvo, setVAlvo] = useState('70');
  const [prnt, setPrnt] = useState('80');

  const [vazao, setVazao] = useState('0.8');
  const [espacamento, setEspacamento] = useState('50');
  const [tanque, setTanque] = useState('600');
  const [metodo, setMetodo] = useState('painel');
  const [velPainel, setVelPainel] = useState('5');
  const [dist, setDist] = useState('50');
  const [tempo, setTempo] = useState('30');

  const n = (v) => {
    const x = Number(String(v).replace(',', '.'));
    return Number.isFinite(x) ? x : 0;
  };

  const calagem = useMemo(() => {
    const sb = n(k) + n(ca) + n(mg);
    const ctc = sb + n(hal);
    const vAtual = ctc > 0 ? (sb / ctc) * 100 : 0;
    const ncBruta = n(prnt) > 0 ? ((n(vAlvo) - vAtual) * ctc) / n(prnt) : 0;
    const nc = Math.max(0, ncBruta);
    return { sb, ctc, vAtual, nc };
  }, [k, ca, mg, hal, vAlvo, prnt]);

  const velocidade = useMemo(() => {
    if (metodo === 'painel') return n(velPainel);
    return n(tempo) > 0 ? (n(dist) / n(tempo)) * 3.6 : 0;
  }, [metodo, velPainel, dist, tempo]);

  const pulverizador = useMemo(() => {
    const vol = velocidade > 0 && n(espacamento) > 0
      ? (n(vazao) * 60000) / (velocidade * n(espacamento))
      : 0;
    const autonomia = vol > 0 ? n(tanque) / vol : 0;
    return { vol, autonomia };
  }, [velocidade, vazao, espacamento, tanque]);

  const faixa = pulverizador.vol < 100 ? 'Baixo' : pulverizador.vol <= 250 ? 'Ideal' : 'Alto';

  return (
    <div className="page-shell">
      <div className="hero-bg" />
      <main className="app-shell">
        <section className="hero-card">
          <div>
            <div className="hero-badge"><Tractor size={16} /> Plataforma agronômica</div>
            <h1>Agroapp</h1>
            <p>
              Ferramentas para <strong>calagem do solo</strong> e <strong>calibração de pulverizador</strong>
              {' '}com uma interface moderna, clara e pronta para uso no campo.
            </p>
          </div>
          <div className="hero-stats">
            <div className="mini-card"><Sprout size={18} /><span>Solo</span></div>
            <div className="mini-card"><Droplets size={18} /><span>Pulverização</span></div>
            <div className="mini-card"><Calculator size={18} /><span>Cálculos rápidos</span></div>
          </div>
        </section>

        <section className="toolbar">
          <button className={tab === 'calagem' ? 'tab active' : 'tab'} onClick={() => setTab('calagem')}>
            <Beaker size={18} /> Calagem
          </button>
          <button className={tab === 'pulverizador' ? 'tab active' : 'tab'} onClick={() => setTab('pulverizador')}>
            <Gauge size={18} /> Pulverizador
          </button>
        </section>

        {tab === 'calagem' ? (
          <section className="panel-grid">
            <article className="card">
              <div className="card-title">Entradas da calagem</div>
              <div className="grid two">
                <Field label="Potássio (K)" value={k} onChange={setK} />
                <Field label="Cálcio (Ca)" value={ca} onChange={setCa} />
                <Field label="Magnésio (Mg)" value={mg} onChange={setMg} />
                <Field label="H+Al (Acidez)" value={hal} onChange={setHal} />
                <Field label="Fósforo (P)" value={p} onChange={setP} />
                <Field label="V% desejada" value={vAlvo} onChange={setVAlvo} />
                <Field label="PRNT (%)" value={prnt} onChange={setPrnt} />
              </div>
              <p className="hint">Obs.: o fósforo foi mantido na interface, mas não entra no cálculo da saturação por bases.</p>
            </article>

            <article className="card results-card">
              <div className="card-title">Resultado da calagem</div>
              <div className="metrics">
                <Metric label="Soma de bases" value={calagem.sb.toFixed(2)} />
                <Metric label="CTC" value={calagem.ctc.toFixed(2)} />
                <Metric label="V% atual" value={`${calagem.vAtual.toFixed(1)}%`} />
              </div>
              <div className="result-highlight">
                <div>
                  <span className="result-label">Necessidade de calagem</span>
                  <strong>{calagem.nc.toFixed(2)} ton/ha</strong>
                </div>
                <ArrowRight size={18} />
              </div>
              <p className="status ok">
                {calagem.nc > 0 ? 'Aplicação recomendada com base nos valores informados.' : 'Solo já corrigido para a V% desejada.'}
              </p>
            </article>
          </section>
        ) : (
          <>
            <section className="panel-grid">
              <article className="card">
                <div className="card-title">Configuração do pulverizador</div>
                <div className="grid two">
                  <Field label="Vazão (L/min)" value={vazao} onChange={setVazao} />
                  <Field label="Espaçamento (cm)" value={espacamento} onChange={setEspacamento} />
                  <Field label="Tanque (L)" value={tanque} onChange={setTanque} />
                </div>

                <div className="subhead">Velocidade</div>
                <div className="toggle-row">
                  <button className={metodo === 'painel' ? 'choice active' : 'choice'} onClick={() => setMetodo('painel')}>Painel</button>
                  <button className={metodo === 'cronometro' ? 'choice active' : 'choice'} onClick={() => setMetodo('cronometro')}>Cronômetro</button>
                </div>

                {metodo === 'painel' ? (
                  <Field label="Velocidade (km/h)" value={velPainel} onChange={setVelPainel} />
                ) : (
                  <div className="grid two">
                    <Field label="Distância (m)" value={dist} onChange={setDist} />
                    <Field label="Tempo (s)" value={tempo} onChange={setTempo} />
                  </div>
                )}
              </article>

              <article className="card results-card">
                <div className="card-title">Resultado da pulverização</div>
                <div className="metrics">
                  <Metric label="Velocidade" value={`${velocidade.toFixed(1)} km/h`} />
                  <Metric label="Volume" value={`${pulverizador.vol.toFixed(1)} L/ha`} />
                  <Metric label="Autonomia" value={`${pulverizador.autonomia.toFixed(1)} ha`} />
                </div>
                <div className="result-highlight">
                  <div>
                    <span className="result-label">Faixa de volume</span>
                    <strong>{faixa}</strong>
                  </div>
                  <ArrowRight size={18} />
                </div>
                <p className={`status ${faixa === 'Ideal' ? 'ok' : faixa === 'Baixo' ? 'warn' : 'danger'}`}>
                  {faixa === 'Ideal' && 'Volume dentro da faixa normalmente adequada.'}
                  {faixa === 'Baixo' && 'Atenção: volume abaixo de 100 L/ha.'}
                  {faixa === 'Alto' && 'Atenção: volume acima de 250 L/ha.'}
                </p>
              </article>
            </section>

            <NozzleAdvisor
              currentFlowPerNozzle={n(vazao)}
              computedVolumeLha={pulverizador.vol}
              spacingCm={n(espacamento)}
              speedKmh={velocidade}
              tankL={n(tanque)}
            />
          </>
        )}
      </main>
    </div>
  );
}

function Field({ label, value, onChange }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input value={value} onChange={(e) => onChange(e.target.value)} inputMode="decimal" />
    </label>
  );
}

function Metric({ label, value }) {
  return (
    <div className="metric">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
