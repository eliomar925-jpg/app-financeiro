import { BCB_SERIES, latestSgsValue } from '../lib/bcb-sgs.js';

export default async function handler(req,res){
  const key=String(req.query.serie||'');
  const code=Object.hasOwn(BCB_SERIES,key)?BCB_SERIES[key]:null;
  if(!code)return res.status(400).json({error:'serie invalida',allowed:Object.keys(BCB_SERIES)});
  try{
    const readSgs = req.latestSgsValue ?? latestSgsValue;
    const { data, valor, url, coletado_em } = await readSgs(code);
    res.setHeader('Cache-Control','s-maxage=900, stale-while-revalidate=3600');
    const money=['primario_rs','juros_rs','nominal_rs','dlsp_rs'].includes(key);
    const fiscal=['primario_pib','nominal_pib','juros_pib','primario_rs','juros_rs','nominal_rs'].includes(key);
    const unidade=({selic:'% a.a.',cambio:'R$/US$',reservas:'US$ milhões'})[key]||(money?'R$ milhões':'% do PIB');
    const observacao=fiscal?'NFSP: déficit positivo; superávit negativo. '+(money?'Fluxo mensal.':'Fluxo acumulado em 12 meses.'):'Preserva a unidade original da série SGS.';
    res.status(200).json({serie:key,codigo:code,fonte:'Banco Central do Brasil',url,territorio:'Brasil',atualizado_em:coletado_em ?? new Date().toISOString(),tipo_atualizacao:'automatica',unidade,observacao,data,periodo:data,valor});
  }catch{res.status(502).json({error:'Fonte temporariamente indisponível.'})}
}
