import test from 'node:test';
import assert from 'node:assert/strict';
import { app } from './app.js';
test('API responde e interpreta mensagem sem banco ou serviço de IA', async()=>{
  try {
    const health=await app.inject({method:'GET',url:'/api/health'});
    assert.equal(health.statusCode,200);
    const parsed=await app.inject({method:'POST',url:'/api/parse',payload:{message:'Gastei R$ 35 no almoço hoje',today:'2026-12-18'}});
    assert.equal(parsed.statusCode,200); assert.equal(parsed.json().amountCents,3500);
    const missing=await app.inject({method:'POST',url:'/api/parse',payload:{message:'gastei no almoço',today:'2026-12-18'}});
    assert.equal(missing.statusCode,422);
    const invalid=await app.inject({method:'POST',url:'/api/transactions',payload:{amountCents:-1}});
    assert.equal(invalid.statusCode,400);
  } finally { await app.close(); }
});
