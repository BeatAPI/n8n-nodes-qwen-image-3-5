const test = require('node:test');
const assert = require('node:assert/strict');
const pkg = require('../package.json');
const { Qwen35Brief } = require('../'+pkg.n8n.nodes[0]);
test('paired items, explicit export, continue or stop on failure', async () => {
  const node = new Qwen35Brief();
  assert.equal(node.description.properties[0].default,'plan35');
  const ctx = {
    getInputData:()=>[{}, {}, {}],
    getNodeParameter:(key,i)=>key==='mode'?(i===1?'compare21':'plan35'):
      [{prompt:'red'},'{"prompt":"blue"}','{'][i],
    continueOnFail:()=>true
  };
  const [rows] = await node.execute.call(ctx);
  assert.equal(rows[0].json.mode,'plan35');
  assert.equal(rows[1].json.body.model,'qwen-image-2.1');
  assert.equal(rows[2].json.error,'Invalid brief JSON');
  assert.deepEqual(rows.map(r=>r.pairedItem.item),[0,1,2]);
  await assert.rejects(node.execute.call({...ctx,continueOnFail:()=>false}),/Item 2/);
});
