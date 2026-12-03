import {expect, it} from 'vitest'
import {settle} from './settle'
import {explainLocalCue} from './localCoach'

const summary = {exerciseId:'lat-pulldown',calibration:{thetaTop:160,thetaBottom:80},coverage:1}

const supported = issue => {
  const joint = { x:.5,y:.5,visibility:1 }
  const gripForm = issue === 'shoulder_shrug'
    ? {shrug:{status:'raised',atMs:200,side:'left',rise:.13,ear:joint,shoulder:joint,hip:joint}}
    : {depth:{status:'short',atMs:880,gap:.2,targetY:.4,wrists:[joint,joint]}}
  return {...summary,reps:[
    {status:'verified',qMax:1,durationMs:1500},{status:'verified',qMax:1,durationMs:1500,gripForm},
  ],issues:[{id:issue,repIndexes:[1]}]}
}

it.skipIf(process.env.FITPAL_VERIFY_QWEN !== '1').each(['shoulder_shrug','grip_above_shoulder'])(
    'runs the real local Qwen weights on the %s evidence with the production schema', async issue=>{
    const {spawnSync}=await import('node:child_process')
    const {resolve}=await import('node:path')
    const repo=resolve('..')
    const interpreted=supported(issue)
    const real=await explainLocalCue(interpreted,settle(interpreted,null),async (_url, init)=>{
      const body=JSON.parse(String(init?.body))
      const template=body.messages.map(m=>`<|im_start|>${m.role}\n${m.content}<|im_end|>\n`).join('')+'<|im_start|>assistant\n'
      const run=spawnSync(resolve(repo,'.local-coach/llama-b12633/llama-completion'),[
        '-m',resolve(repo,'.local-coach/qwen-q4_k_m.gguf'),'-c','2048','-n','150','--device','none','-ngl','0','--no-kv-offload','--no-op-offload','-t','4',
        '--no-conversation','--no-display-prompt','--temp','0','--json-schema',JSON.stringify(body.response_format.json_schema.schema),
        '-p',template,
      ],{encoding:'utf8',timeout:20000})
      if (run.status !== 0) throw Error(run.stderr || run.error?.message || 'Qwen did not start')
      const content=run.stdout.match(/\{[^{}]*\}/)?.[0]
      return Response.json({choices:[{message:{content}}]})
    })
    expect(real).toMatch(/第 2 下.*下一组/)
  },25000)
