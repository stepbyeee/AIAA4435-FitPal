// Score manually annotated real-video windows through the production MediaPipe tracker and rep engine.
import { createHash } from 'node:crypto'
import { createReadStream } from 'node:fs'
import { access, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { pathToFileURL } from 'node:url'

const { values } = parseArgs({ options: { manifest:{type:'string'}, output:{type:'string'}, minimum:{type:'string',default:'10'}, 'validate-only':{type:'boolean'} } })
if (!values.manifest) throw Error('Use --manifest FILE.json [--output RESULTS.json] [--minimum 10] [--validate-only]')
const root=dirname(resolve(values.manifest))
const files=JSON.parse(await readFile(resolve(values.manifest),'utf8')).clips
const classes=['grip','shrug']
const labels=['positive','negative','unassessable']
const minimum=Number(values.minimum)
if (!Number.isSafeInteger(minimum) || minimum<1 || !Array.isArray(files)) throw Error('Invalid minimum or clip manifest')
const ids=new Set()
const checksums=new Map()
for(const c of files){
  if(typeof c.id!=='string'||!c.id||ids.has(c.id)||typeof c.sourceId!=='string'||!c.sourceId
    ||typeof c.path!=='string'||!c.path||!(c.calibrationEndSec>0)||!Array.isArray(c.reps)||!c.reps.length) throw Error('Invalid clip: '+JSON.stringify(c))
  ids.add(c.id)
  let end=c.calibrationEndSec
  for(const w of c.reps){
    if(![w.startSec,w.bottomSec,w.endSec].every(Number.isFinite)
      ||w.startSec < end-.025 || w.startSec>=w.bottomSec || w.bottomSec>=w.endSec
      ||classes.some(k=>!labels.includes(w[k]))) throw Error('Invalid or overlapping annotation in '+c.id)
    end=w.endSec
  }
  c.file=resolve(root,c.path)
  await access(c.file)
  const hash=createHash('sha256')
  for await(const b of createReadStream(c.file)) hash.update(b)
  c.sha256=hash.digest('hex')
  if(checksums.has(c.sha256) && checksums.get(c.sha256)!==c.sourceId) throw Error('One file was given multiple source identities: '+c.id)
  checksums.set(c.sha256,c.sourceId)
}
function distribution(rows){
  return Object.fromEntries(classes.map(k=>[k,Object.fromEntries(labels.map(label=>[label,{
    clips:new Set(rows.filter(c=>c.reps.some(w=>w[k]===label)).map(c=>c.sha256)).size,
    independentSources:new Set(rows.filter(c=>c.reps.some(w=>w[k]===label)).map(c=>c.sourceId)).size,
  }]))]))
}
const inventory=distribution(files)
if(values['validate-only']){
  console.log(JSON.stringify({inventory, minimum, coverageMet:classes.every(k=>inventory[k].positive.independentSources>=minimum)},null,2))
  process.exit(0)
}
if(!files.length) throw Error('No independently annotated clips to test.')
const origin=new URL(process.env.FITPAL_URL??'http://127.0.0.1:5190')
if(!['127.0.0.1','localhost','[::1]'].includes(origin.hostname))throw Error('Use the local FitPal Vite URL')
const spec=process.env.FITPAL_PLAYWRIGHT
const { chromium }=await import(spec ? pathToFileURL(resolve(spec)).href : 'playwright')
const chrome='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const executablePath=process.env.FITPAL_CHROME ?? (await access(chrome).then(()=>true,()=>false) ? chrome : undefined)
let browser
try{browser=await chromium.launch({executablePath})}
catch(e){
  const failure={backend:'FitPal browser / MediaPipe Pose Landmarker Full',
    passed:false,stage:'browser-launch',reason:String(e.message).split('\n')[0],inventory,minimum,tested:[]}
  const result=JSON.stringify(failure,null,2)+'\n'
  if(values.output)await writeFile(resolve(values.output),result)
  console.error(result.trim())
  process.exit(2)
}
const tested=[]
try {
  const page=await browser.newPage()
  for(const c of files){
    const entry=new URL('/__fitpal_front_form_check__',origin).href
    const asset=new URL('/__fitpal_case__.'+(c.file.toLowerCase().endsWith('.webm')?'webm':'mp4'),origin).href
    await page.route(entry,r=>r.fulfill({contentType:'text/html',body:'<!doctype html><title>FitPal real-video check</title>'}))
    await page.route(asset,r=>r.fulfill({path:c.file,contentType:c.file.toLowerCase().endsWith('.webm')?'video/webm':'video/mp4'}))
    try{
      await page.goto(entry)
      const capture=await page.evaluate(async ({asset, cut})=>{
        const {trackPose}=await import('/src/tracking/poseTracker.ts')
        const {createPulldown}=await import('/src/perception/pulldown.ts')
        const {settle}=await import('/src/feedback/settle.ts')
        const {explainLocalCue}=await import('/src/feedback/localCoach.ts')
        const video=document.createElement('video')
        video.muted=true;video.playsInline=true;video.preload='auto';document.body.append(video)
        let calibrated=null, track=createPulldown(undefined,{assessGrip:true}), scoring=false, calibrationCount=0
        let frames=0
        const found=[]
        await new Promise((ok, fail)=>{
          let stop=()=>{}
          const timer=setTimeout(()=>close(new Error('Replay timed out')),90_000)
          function close(error){clearTimeout(timer);stop();video.pause();error?fail(error):ok()}
          video.addEventListener('ended',()=>close(),{once:true})
          video.addEventListener('error',()=>close(new Error('Video playback failed')),{once:true})
          stop=trackPose(video,frame=>{
            frames++
            const t=frame.timestampMs/1000
            if(t<cut){
              if(!calibrated){
                calibrationCount=track.accept(frame).repCount
                calibrated=track.getCalibration()
              }
              return
            }
            if(!scoring){
              if(!calibrated)return
              track=createPulldown(calibrated,{assessGrip:true,assessForm:true})
              scoring=true
            }
            track.accept(frame)
            const reps=track.endSet().reps
            for(let i=found.length;i<reps.length;i++)found.push({endSec:t,rep:reps[i]})
          },close,()=>{video.play().catch(close)},'full',true)
          video.src=asset
        })
        const summary=scoring?track.endSet():null
        const cue=summary?settle(summary,null).cue:null
        const ai=summary&&cue?await explainLocalCue(summary,settle(summary,null)):null
        return {frames,calibrationCount,calibration:{
          repCounting:!!calibrated,grip:calibrated?.grip?.torso!=null,shrug:calibrated?.grip?.bins.every(Boolean)===true,
        },found,cue,ai,globalLoss:summary?.issues.some(x=>x.id==='out_of_view')??false}
      },{asset,cut:c.calibrationEndSec})
      const unpaired=[...capture.found]
      const reps=c.reps.map(w=>{
        const i=unpaired.findIndex(d=>d.endSec>=w.bottomSec && d.endSec<=w.endSec+.30)
        const row=i>=0?unpaired.splice(i,1)[0]:null
        const rep=row?.rep
        return {window:w,counted:rep?.status==='verified',observedEndSec:row?.endSec??null,
          grip:!row?'missed':rep?.gripForm?.depth?.status==='short'?'positive':rep?.gripForm?.depth?.status==='met'?'negative':'unassessable',
          shrug:!row?'missed':rep?.gripForm?.shrug?.status==='raised'?'positive':rep?.gripForm?.shrug?.status==='steady'?'negative':'unassessable'}
      })
      const unmatchedAlerts=unpaired.filter(d=>d.rep.gripForm?.depth?.status==='short'||d.rep.gripForm?.shrug?.status==='raised').length
      tested.push({id:c.id,sourceId:c.sourceId,sha256:c.sha256,frames:capture.frames, calibration:capture.calibration,
        calibrationCount:capture.calibrationCount,reps,unmatchedAlerts,cue:capture.cue,ai:capture.ai,globalLoss:capture.globalLoss})
    }catch(e){tested.push({id:c.id,sourceId:c.sourceId,error:String(e.message)})}
    finally{await page.unroute(entry);await page.unroute(asset)}
  }
} finally{await browser.close()}
const scores=Object.fromEntries(classes.map(k=>{
  const rows=tested.flatMap(c=>c.reps??[])
  return [k,Object.fromEntries(labels.map(l=>{
    const group=rows.filter(r=>r.window[k]===l)
    return [l,{total:group.length,correct:group.filter(r=>r[k]===l).length,
      falseAlarm:group.filter(r=>l!=='positive'&&r[k]==='positive').length,
      missed:group.filter(r=>r[k]==='missed').length,abstained:group.filter(r=>r[k]==='unassessable').length}]
  }))]
}))
const passed=classes.every(k=>inventory[k].positive.independentSources>=minimum
  && scores[k].positive.correct / scores[k].positive.total>=.9
  && scores[k].negative.correct / scores[k].negative.total>=.9
  && !scores[k].unassessable.falseAlarm)
  && tested.every(c=>!c.error&&!c.unmatchedAlerts&&c.frames>0&&(!c.cue||!!c.ai))
const result=JSON.stringify({backend:'FitPal browser / MediaPipe Pose Landmarker Full',minimum,inventory,scores,passed,tested},null,2)+'\n'
if(values.output)await writeFile(resolve(values.output),result)
else process.stdout.write(result)
if(values.output)console.log(JSON.stringify({passed,scores,clips:tested.length,output:resolve(values.output)}))
if(!passed)process.exitCode=1
