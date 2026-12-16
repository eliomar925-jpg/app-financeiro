import { writeFile } from 'node:fs/promises';
import { BCB_SERIES, latestSgsValue } from '../lib/bcb-sgs.js';

const destination = process.argv[2];
if (!destination) throw new Error('Informe o caminho de saída do JSON.');
const entries = await Promise.all(Object.values(BCB_SERIES).map(async code => [
  code, await latestSgsValue(code),
]));
const snapshot = { coletado_em: new Date().toISOString(), series: Object.fromEntries(entries) };
await writeFile(destination, JSON.stringify(snapshot, null, 2) + '\n');
