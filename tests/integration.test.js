import test from 'node:test';
import assert from 'node:assert/strict';
const base=process.env.TEST_BASE_URL;
test('HTTP health and protected write', {skip:!base},async()=>{
 const health=await fetch(base+'/health');assert.equal(health.status,200);
 const r=await fetch(base+'/api/v1/villages',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});assert.equal(r.status,401);
});
