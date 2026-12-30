'use strict';
const { prepare } = require('./plan');
const { execute: runTask } = require('./live');
class Qwen35Brief {
  constructor() {
    this.description = {
      displayName: 'Qwen-Image-3.5 Brief', name: 'beatApiQwen35Brief',
      group: ['transform'], version: 1, icon: 'file:brief.svg',
      description: 'Plan offline or explicitly submit one paid 2.1 comparison per approved row',
      defaults: { name: 'Qwen-Image-3.5 Brief' },
      inputs: ['main'], outputs: ['main'],
      credentials: [{name:'beatApiImage21Api',required:true,displayOptions:{show:{mode:['live21','resume21']}}}],
      properties: [
        { displayName: 'Mode', name: 'mode', type: 'options', default: 'plan35',
          options: [{ name: 'Plan 3.5 Offline', value: 'plan35' },
                    { name: 'Export 2.1 Comparison Only', value: 'compare21' },
                    { name: 'Paid 2.1 Task', value: 'live21' },
                    { name: 'Resume 2.1 Task', value: 'resume21' }] },
        { displayName:'Job', name:'job', type:'string',default:'',displayOptions:{show:{mode:['live21']}} },
        { displayName:'Confirm Payment', name:'confirm',type:'string',default:'',
          description:'PAY 2.1 followed by resolution, x1 and the job name, separated by spaces',
          displayOptions:{show:{mode:['live21']}} },
        { displayName:'Task ID', name:'task_id', type:'string',default:'',displayOptions:{show:{mode:['resume21']}} },
        { displayName: 'Brief', name: 'brief', type: 'json', required: true, displayOptions:{hide:{mode:['resume21']}},
          default: '{"prompt":"Isolate the mug.","keep":["logo"],"transparent":true}',
          description: 'Use an expression to pass a different brief per input item' },
      ],
    };
  }

  async execute() {
    const output = [];
    for (const [i] of this.getInputData().entries()) {
      try {
        const mode = this.getNodeParameter('mode', i, 'plan35');
        if (mode === 'resume21') {
          const {apiKey} = await this.getCredentials('beatApiImage21Api',i);
          const json = await runTask(mode,{task_id:this.getNodeParameter('task_id',i)},apiKey);
          output.push({json,pairedItem:{item:i}});
          continue;
        }
        const raw = this.getNodeParameter('brief', i);
        const brief = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (mode === 'live21') {
          const {apiKey} = await this.getCredentials('beatApiImage21Api',i);
          const args = {brief, job:this.getNodeParameter('job',i), confirm:this.getNodeParameter('confirm',i)};
          output.push({json:await runTask(mode,args,apiKey),pairedItem:{item:i}});
        } else {
          output.push({ json: prepare(brief, mode), pairedItem: { item: i } });
        }
      } catch (error) {
        const message = error instanceof SyntaxError ? 'Invalid brief JSON' : 'Check mode, brief, credential, state directory and approval.';
        if (!this.continueOnFail()) throw Error('Item ' + i + ': ' + message);
        output.push({ json: { error: message, submitted: false }, pairedItem: { item: i } });
      }
    }
    return [output];
  }
}
module.exports = { Qwen35Brief };
