import test from 'node:test';
import assert from 'node:assert/strict';
import { parseMessage, summarize, validDate } from './finance.js';
test('interpreta reais e ontem na virada do mês',()=>{
  const row = parseMessage('Gastei R$ 1.234,56 no mercado ontem','2026-12-01');
  assert.equal(row.amountCents,123456); assert.equal(row.date,'2026-11-30'); assert.equal(row.category,'Alimentação');
});
test('receita e centavos',()=>{assert.equal(parseMessage('Recebi 10,25 hoje','2026-12-18').type,'income'); assert.deepEqual(summarize([{type:'income',amountCents:1025},{type:'expense',amountCents:1000}]),{income:1025,expense:1000,result:25});});
test('não inventa valor, tipo ou data',()=>{
  for(const text of ['gastei no almoço','35 reais','gastei 25 em 31/02/2026','gastei 20 amanhã']) assert.throws(()=>parseMessage(text,'2026-12-18'));
  assert.equal(validDate('2026-02-30'),false);
});
test('aceita separadores monetários sem usar a data como valor',()=>{
  assert.equal(parseMessage('Gastei R$ 35.90 hoje','2026-12-18').amountCents,3590);
  assert.equal(parseMessage('Recebi 2.500 hoje','2026-12-18').amountCents,250000);
  assert.throws(()=>parseMessage('Gastei em 18/12/2026','2026-12-18'));
});
