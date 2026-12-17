const percent = new Intl.NumberFormat('pt-BR', {
  style: 'percent',
  minimumFractionDigits: 1,
  maximumFractionDigits: 2,
});

function isObservation(observation) {
  return Number.isFinite(observation?.valor) && typeof observation.periodo === 'string'
    && observation.periodo.length > 0;
}

async function getIndicator(parameters, signal) {
  const response = await fetch('/api/ibge?' + new URLSearchParams(parameters), {
    signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(15000)]) : AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error('Fonte indisponível');
  const data = await response.json();
  if (!isObservation(data)) throw new Error('Referência indisponível');
  return data;
}

function displayResult(card, value, reference) {
  card.querySelector('strong').textContent = value;
  card.querySelector('small').textContent = reference;
}

async function showIndicator(card, parameters, signal) {
  displayResult(card, '—', 'Consultando o IBGE…');
  try {
    const data = await getIndicator(parameters, signal);
    displayResult(card, percent.format(data.valor / 100), data.periodo);
    return data;
  } catch {
    if (signal?.aborted) return;
    displayResult(card, '—', 'Dado temporariamente indisponível.');
  }
}

function renderHistory(list, history, limit = 12) {
  const months = Array.isArray(history) ? history.filter(isObservation).slice(-limit) : [];
  const scale = Math.max(...months.map(month => Math.abs(month.valor)), 0.01);

  for (const { periodo, valor } of months) {
    const item = document.createElement('li');
    const label = document.createElement('span');
    const track = document.createElement('span');
    const bar = document.createElement('span');
    const value = document.createElement('strong');

    label.textContent = periodo;
    track.className = 'chart-track';
    track.setAttribute('aria-hidden', 'true');
    bar.className = valor < 0 ? 'chart-bar signed negative' : 'chart-bar signed';
    bar.style.width = (Math.abs(valor) / scale * 50) + '%';
    value.textContent = percent.format(valor / 100);
    track.append(bar);
    item.append(label, track, value);
    list.append(item);
  }
  return months.length;
}

const coverHistory = document.querySelector('#capa-ipca-history');
if (coverHistory) {
  const status = document.querySelector('#capa-ipca-status');
  status.textContent = 'Consultando a série oficial…';
  officialGet('./api/ibge?serie=ipca_mensal&historico=1')
    .then(data => {
      const count = renderHistory(coverHistory, data.historico, 6);
      status.textContent = count
        ? 'A linha central marca zero.'
        : 'Histórico temporariamente indisponível.';
    })
    .catch(() => { status.textContent = 'Histórico temporariamente indisponível.'; });
}

const monthCard = document.querySelector('#ipca-month');
if (monthCard) {
  const historyList = document.querySelector('#ipca-history');
  const historyStatus = document.querySelector('#ipca-history-status');

  showIndicator(monthCard, { serie: 'ipca_mensal', historico: '1' }).then(data => {
    const count = renderHistory(historyList, data?.historico);
    historyStatus.textContent = count
      ? 'Variações mensais. A linha central marca zero.'
      : 'Histórico temporariamente indisponível. Consulte a tabela oficial abaixo.';
  });
  showIndicator(document.querySelector('#ipca-year'), { serie: 'ipca12m' });
}

const stateSelect = document.querySelector('#labor-state');
if (stateSelect) {
  const stateCard = document.querySelector('#labor-local');
  const nationalCard = document.querySelector('#labor-national');
  let stateRequest;

  async function showState() {
    stateRequest?.abort();
    stateRequest = new AbortController();
    stateCard.querySelector('dt').textContent = stateSelect.selectedOptions[0].textContent;
    await showIndicator(stateCard, {
      serie: 'desemprego_trimestral', level: 'uf', id: stateSelect.value,
    }, stateRequest.signal);
  }

  stateSelect.addEventListener('change', showState);
  showIndicator(nationalCard, { serie: 'desemprego_trimestral' });
  showState();
}
