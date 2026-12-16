function normalize(data, valor, url) {
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(data)
      || !/^[-+]?\d+(?:\.\d+)?$/.test(String(valor))
      || !Number.isFinite(Number(valor))) {
    throw new Error('Resposta inválida do SGS');
  }
  return { data, valor: Number(valor), url };
}

export async function latestSgsValue(code) {
  const bcdata = 'https://api.bcb.gov.br/dados/serie/bcdata.sgs.' + code
    + '/dados/ultimos/1?formato=json';
  try {
    const response = await fetch(bcdata, { signal: AbortSignal.timeout(5000) });
    if (!response.ok) throw new Error('BCData ' + response.status);
    const [latest] = await response.json();
    return normalize(latest?.data, latest?.valor, bcdata);
  } catch {
    // OData is the Banco Central's second official interface to the same SGS.
    const filter = encodeURIComponent('CodigoSerie eq ' + code);
    const odata = 'https://www3.bcb.gov.br/sgspub/rest/odata/Valores?$filter='
      + filter + '&$orderby=Data%20desc&$top=1';
    const response = await fetch(odata, { signal: AbortSignal.timeout(6000) });
    if (!response.ok) throw new Error('SGS OData ' + response.status);
    const { value } = await response.json();
    const latest = value?.[0];
    const date = /^(\d{4})-(\d{2})-(\d{2})$/.exec(latest?.Data);
    if (Number(latest?.CodigoSerie) !== code || !date) {
      throw new Error('Referência inválida do SGS OData');
    }
    return normalize(date[3] + '/' + date[2] + '/' + date[1], latest.Valor, odata);
  }
}
