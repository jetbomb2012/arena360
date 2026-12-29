(() => {
 const modal=by('rite'), stage=by('stage'), display=by('parade'), text=by('verseText')
 const synth=window.speechSynthesis
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const names=['祭天','祭祖','追思','宣檄','升旗','出征']
 const titles=['祭天大典','祭祖大典','祭人追思','討伐檄文','戰旗升起','全軍出征']
 const cues=[11,11,12,15,13,13]
 let scene=0,clock=0,prev=0,frameId=0,done=false,stopped=false
 let speaking=!!(synth&&window.SpeechSynthesisUtterance),line=-1,sentences=[],duration=0
 let voiceJob=null,deadline=0,soundOn=false,before=false,lastImpact=-1
 let restoreFocus,wasFull=false
 const buttons=names.map((name,j)=>{
  const b=document.createElement('button');b.textContent=name;b.title=titles[j]
  b.onclick=()=>show(j);by('chapters').append(b);return b
 })
 by('expand').innerHTML=by('full').innerHTML
 by('expand').onclick=by('full').onclick
 function controls(){
  by('voice').textContent=speaking?'朗讀開':'朗讀關'
  by('voice').disabled=!synth||!window.SpeechSynthesisUtterance
  by('effects').textContent=soundOn?'音效開':'音效關'
  by('playRite').textContent=done?'重播大典':stopped?'繼續':'暫停'
  by('goBack').disabled=scene===0
  by('goNext').disabled=done
  by('goNext').textContent=scene===5?'禮成 ›':'下一幕 ›'
 }
 function quiet(){
  if(voiceJob){voiceJob=null;synth.cancel()}
 }
 function recite(){
  if(!speaking||done||stopped||line<0||voiceJob)return
  const u=new SpeechSynthesisUtterance(sentences[line].replaceAll('　','，'));u.lang='zh-TW';u.rate=.9
  const voices=synth.getVoices().filter(a=>a.localService)
  const v=voices.find(a=>/^zh[-_]TW/i.test(a.lang))||voices.find(a=>/^zh/i.test(a.lang))
  if(!v){
   speaking=false;controls()
   by('voice').textContent='僅字幕'
   by('voice').title='未找到本機中文語音，安裝後可按此重試'
   return
  }
  u.voice=v
  voiceJob=u;deadline=clock+Math.max(7,u.text.length*.65)
  u.onend=()=>{if(voiceJob===u)voiceJob=null}
  u.onerror=()=>{if(voiceJob===u){voiceJob=null;speaking=false;controls();by('voice').title='此裝置無法朗讀，請安裝中文語音後重試'}}
  try{synth.speak(u)}catch{u.onerror()}
 }
 by('voice').onclick=()=>{speaking=!speaking;if(speaking)recite();else quiet();controls()}
 function audioState(){
  toggleSound(soundOn&&!stopped&&!done)
  controls()
 }
 by('effects').onclick=()=>{soundOn=!soundOn;audioState()}
 function setLine(index){
  line=index;text.textContent=sentences[line]
  if(!reduced)text.animate([{opacity:.1,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:460})
  recite()
 }
 function show(j){
  if(j>5){finish();return}
  quiet();const replay=done
  done=false;scene=j;clock=0;line=-1;lastImpact=-1;prev=performance.now()
  const id=ritualScenes[j]
  // Keep punctuation and split long custom proclamations into readable captions.
  sentences=words(id).split(/(?<=[。！？；])|\n/u).flatMap(s=>{
   const a=Array.from(s.trim()),parts=[]
   while(a.length>0){
    let n=Math.min(18,a.length)
    if(a.length>18){const comma=a.slice(0,18).findLastIndex(c=>'，、：'.includes(c));if(comma>=5)n=comma+1}
    parts.push(a.splice(0,n).join(''))
   }
   return parts
  })
  if(!sentences.length)sentences=[titles[j]]
  duration=Math.max(cues[j],1+sentences.reduce((a,s)=>a+Math.max(3,s.length*.32),0))
  buttons.forEach((b,k)=>{b.setAttribute('aria-current',String(j===k));b.style.setProperty('--progress',k<j?1:0)})
  modal.classList.toggle('edict',j===3)
  modal.classList.toggle('raising',j===4);modal.classList.remove('complete')
  by('chapter').textContent='第'+'壹貳參肆伍陸'[j]+'幕  ·  '+(j===3?'古堡詔令':j===4?'古堡神盾':'古堡艦隊')
  by('caption').textContent=titles[j]
  if(!reduced)modal.querySelector('.verse').animate([{opacity:.18},{opacity:1}],{duration:640})
  if(j<4){
   const img=new Image();img.alt=titles[j];img.src=March.src(id)
   stage.replaceChildren(img);display.hidden=true
  }else{
   display.hidden=false;stage.replaceChildren()
  }
  if(replay){stopped=false;audioState()}
  controls();paint();setLine(0)
 }
 function paint(){
  let fraction=Math.min(1,clock/duration)
  buttons[scene].style.setProperty('--progress',fraction)
  if(scene>=4){
   const w=Math.min(1920,Math.round(innerWidth*devicePixelRatio))
   const h=Math.round(w*innerHeight/innerWidth)
   if(display.width!==w||display.height!==h){display.width=w;display.height=h}
   March.render(display,scene+8,reduced?2:clock,reduced?1:fraction)
  }else if(!reduced&&stage.firstChild){
   stage.firstChild.style.transform='scale('+(1+.075*fraction)+')'
  }
  if(soundOn&&!stopped&&!music.src){
   const hit=scene===5?Math.floor(clock/.85):scene===4?Math.floor(clock/2.3):0
   if(hit!==lastImpact){lastImpact=hit;impact()}
  }
 }
 function finish(){
  quiet();done=true;stopped=true;toggleSound(false)
  buttons.forEach(b=>b.style.setProperty('--progress',1))
  modal.classList.remove('edict');by('chapter').textContent='古堡出師大典'
  modal.classList.add('complete');display.hidden=true
  const flag=new Image();flag.src=March.src(12);flag.alt='古堡大旗｜古堡神盾';stage.replaceChildren(flag)
  by('caption').textContent='禮成';text.textContent=motto;controls()
 }
 function tick(now){
  if(!modal.open)return
  if(!stopped&&!done){
   clock+=Math.min(.15,(now-prev)/1000)
   if(voiceJob&&clock>deadline)quiet()
   if(!voiceJob){
    if(line+1<sentences.length&&clock>=duration*(line+1)/sentences.length){
     setLine(line+1)
     duration=Math.max(duration,clock+3*(sentences.length-line))
    }else if(clock>=duration)show(scene+1)
   }
   if(!done)paint()
  }
  prev=now;frameId=requestAnimationFrame(tick)
 }
 by('goBack').onclick=()=>show(Math.max(0,scene-1))
 by('goNext').onclick=()=>show(scene+1)
 by('playRite').onclick=()=>{
  if(done){show(0);return}
  stopped=!stopped
  if(stopped)quiet();else recite()
  audioState()
 }
 const info=by('standardInfo')
 by('creedText').textContent=motto
 by('flagInfo').onclick=()=>{hold=true;info.showModal()}
 by('closeInfo').onclick=()=>info.close()
 info.onclose=()=>{if(!modal.open)hold=false}
 by('raiseNow').onclick=()=>{info.close();start(4)}
 by('startRite').onclick=()=>start(0)
 function start(first){
  if(modal.open)return
  restoreFocus=document.activeElement;wasFull=!!document.fullscreenElement;hold=true
  before=enabled;soundOn=touched?enabled:true
  stopped=done=false;modal.showModal()
  if(!wasFull&&document.fullscreenEnabled)document.documentElement.requestFullscreen().catch(()=>{})
  if(synth&&!synth.getVoices().length)synth.addEventListener('voiceschanged',()=>{
   if(modal.open&&by('voice').textContent==='僅字幕'){speaking=true;controls();recite()}
  },{once:true})
  audioState();show(first);frameId=requestAnimationFrame(tick)
  by('playRite').focus()
 }
 by('quitRite').onclick=()=>modal.close()
 modal.onclose=()=>{
  cancelAnimationFrame(frameId);quiet();hold=false;toggleSound(before)
  if(!wasFull&&document.fullscreenElement)document.exitFullscreen().catch(()=>{})
  restoreFocus?.focus()
 }
 modal.onkeydown=e=>{
  e.stopPropagation()
  if(e.key==='ArrowLeft')by('goBack').click()
  if(e.key==='ArrowRight')by('goNext').click()
  if(e.code==='Space'){e.preventDefault();if(!e.repeat)by('playRite').click()}
 }
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&modal.open&&!stopped)by('playRite').click()
 })
})()
