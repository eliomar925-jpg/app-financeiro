const DATA_URL = 'https://raw.githubusercontent.com/eliomar925-jpg/app-financeiro/dados-publicos-bcb/bcb-sgs.json';
const MAX_AGE_MS = 72 * 60 * 60 * 1000;

export async function readPublishedSgs(code) {
  const response = await fetch(DATA_URL, {
    signal: AbortSignal.timeout(8000),
    cf: { cacheTtl: 300, cacheEverything: true },
  });
  if (!response.ok) throw new Error('Coleta publicada indisponível');
  const { coletado_em, series } = await response.json();
  const age = Date.now() - Date.parse(coletado_em);
  if (!Number.isFinite(age) || age < -60000 || age > MAX_AGE_MS) {
    throw new Error('Coleta publicada fora do prazo de atualização');
  }
  const record = series?.[code];
  if (!record || !Number.isFinite(record.valor) || !/^\d{2}\/\d{2}\/\d{4}$/.test(record.data)) {
    throw new Error('Série ausente ou inválida na coleta publicada');
  }
  return { ...record, coletado_em };
}
