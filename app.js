const $=s=>document.querySelector(s), by=id=>document.getElementById(id)
const motto='永生不朽　替天行道\n匡復大德　代天巡狩'
const data=[
['羅馬競技場','THE COLOSSEUM','萬人齊聲吶喊，角鬥士踏入金色暮光。'],
['世足決賽','WORLD CUP FINAL','金雨落下，世界冠軍捧起夢想。'],
['台灣棒球','TAIWAN BASEBALL','滿壘，兩出局。全場屏息，等這一棒。'],
['極速方程式','GRAND PRIX','夜幕下，引擎轟鳴，彎道迸出火花。'],
['星際遠征','BEYOND ORBIT','跨過寂靜的星海，遇見另一顆藍色星球。'],
['皇家歌劇院','ROYAL OPERA','紅幕升起，金色穹頂下響起第一個音符。'],
['籃球決戰','BASKETBALL FINALS','倒數一秒，飛身灌籃。'],
['中場啦啦隊','HALFTIME SHOW','彩球飛揚，跟著全場一起應援！'],
['祭天大典','OFFERING TO HEAVEN','維今吉日，古堡焚香告天。願風雨以時，四境平安。'],
['祭祖大典','ANCESTRAL RITES','敬奉清酌，告我先祖。承先人之志，守故土之約。'],
['祭人追思','IN REMEMBRANCE','今以千燈，敬悼先烈。山河長在，英名不忘。'],
['討伐檄文','THE PROCLAMATION','古堡告四方：今有寇犯境，擾我鄉里。\n諸軍聽令，嚴守軍紀，護民安境。欽此！'],
['古堡大旗','CASTLE AEGIS',motto],
['全軍出征','THE MARCH','城門開，戰鼓響！\n全軍出征，願諸君平安凱旋！']]
const ritualScenes=[8,9,10,11,12,13]
const groups=[[0,1,2,7,3,4,5,6,...ritualScenes],[1,2,7,6,3],[4,5,0],ritualScenes,[0,1,8,4]]
const packages={0:['史詩開幕',0,5],1:['賽場應援',1,2,7,6,3],8:['古堡典禮',...ritualScenes],4:['星際劇場',4,5]}
$('nav').insertAdjacentHTML('beforeend','<button>場景出租</button>')
const nav=[...document.querySelectorAll('nav button')],rail=by('rail'),ring=by('ring'),music=$('audio'),video=$('video')
let group=0,list,idx=0,current=0,elapsed=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,inside=false,enabled=false,touched=false,ctx,master,noise,angle=0,target=0,drag=null,previous=performance.now(),hold=false
function read(k,d){try{return localStorage.getItem('arena'+k)||d}catch{return d}}
const words=n=>read(n,data[n][2])
const rental=n=>read('r'+n,'租金待定 ｜ 租期未定 ｜ 聯絡方式待公布')
function icon(path){return '<svg viewBox="0 0 24 24"><path d="'+path+'"/></svg>'}
function audioUI(){
 by('sound').innerHTML=icon('M3 9h4l5-4v14l-5-4H3Z '+(enabled?'M16 8q4 4 0 8m3-11q7 7 0 14':'M16 9l6 6m0-6-6 6'))
 by('sound').title=enabled?'靜音':'開啟音效'
}
function toggleSound(on){
 enabled=on;audioUI()
 if(!on){music.pause();ctx?.suspend();return}
 if(music.src){music.play().catch(()=>alert('無法播放這個音訊格式'));return}
 if(!window.AudioContext){enabled=false;audioUI();return}
 if(!ctx){
 ctx=new AudioContext();master=ctx.createGain();master.gain.value=.32;master.connect(ctx.destination)
 noise=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate);let arr=noise.getChannelData(0);for(let i=0;i<arr.length;i++)arr[i]=Math.random()*2-1
 let bed=ctx.createBufferSource(),f=ctx.createBiquadFilter();bed.buffer=noise;bed.loop=true;f.type='lowpass';f.frequency.value=160;bed.connect(f).connect(master);bed.start()
 }
 ctx.resume();impact()
}
function impact(){
 if(!ctx||!enabled||music.src)return
 let t=ctx.currentTime
 for(let freq of [90,current>=8?350:1050,550]){
 let s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noise;f.type='bandpass';f.frequency.value=freq;f.Q.value=2
 g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(freq===90?3:.36,t+(freq===90?.06:.5));g.gain.exponentialRampToValueAtTime(.001,t+3.9);s.connect(f).connect(g).connect(master);s.start()}
}
by('sound').onclick=()=>{touched=true;toggleSound(!enabled)}
function playUI(){
 document.body.classList.toggle('paused',paused)
 by('pause').innerHTML=icon(paused?'M6 4l13 8-13 8Z':'M8 5v14m8-14v14')
 by('run').textContent=by('pause').title=paused?'播放':'暫停'
}
by('run').onclick=by('pause').onclick=()=>{paused=!paused;playUI()}
function select(i){
 idx=((i%list.length)+list.length)%list.length;current=list[idx];elapsed=0
 document.body.classList.toggle('flagView',current===12&&!inside)
 const [title,en]=data[current],rent=group===4&&!inside
 $('h1').textContent=rent?packages[current][0]:title
 by('english').textContent=rent?'RENTAL PREVIEW':en
 by('copy').textContent=rent?rental(current):words(current)
 by('edit').hidden=!rent&&current<8;by('edit').textContent=rent?'設定租借資訊':current===11?'古堡詔令':'編輯文告';by('media').hidden=!by('edit').hidden
 by('enter').lastChild.nodeValue=rent?'預覽套裝':'進入環景'
 let im=new Image(),picked=current;im.alt=''
 im.onload=()=>{if(picked===current){by('back').append(im);setTimeout(()=>{while(im.parentNode&&im.previousSibling)im.previousSibling.remove()},1100)}}
 im.className=current===12?'bannerPhoto':'';im.src=March.src(current)
 $('article').animate([{opacity:.25,transform:'translateY(8px)'},{opacity:1}],{duration:600})
 if(!inside){
 Array.from(rail.children).forEach((b,j)=>b.classList.toggle('active',j===idx))
 const b=rail.children[idx];if(b)rail.scrollTo({left:b.offsetLeft-rail.offsetLeft-(rail.clientWidth-b.clientWidth)/2,behavior:'smooth'})
 }
 $('strong').textContent=String(idx+1).padStart(2,'0');$('#counter span').textContent=String(list.length).padStart(2,'0')
 by('scene').textContent=title;let small=document.createElement('small');small.textContent=current>=8?words(current):'左右拖曳環視 360°';by('scene').append(small)
 impact()
}
function tab(g,i=0){
 group=g;list=groups[g];nav.forEach((b,j)=>b.classList.toggle('active',j===g))
 by('flagInfo').hidden=g!==3
 $('section h2').textContent=['精選場景','體育賽事','電影與劇院','古堡出師典禮','出租套裝 · 籌備中'][g]
 rail.replaceChildren(...list.map((n,j)=>{let b=document.createElement('button');b.style.setProperty('--img','url("'+March.src(n)+'")');if(n===12)b.className='flagTile';b.textContent=g===4?packages[n][0]:data[n][0];b.onclick=()=>select(j);return b}))
 select(i)
}
nav.forEach((b,j)=>b.onclick=()=>tab(j));by('logo').onclick=()=>tab(0)
function step(d){target+=d;select(idx+d)}
by('left').onclick=by('prev').onclick=()=>step(-1)
by('right').onclick=by('next').onclick=()=>step(1)
let returnIdx
by('enter').onclick=()=>{
 if(!touched)toggleSound(true)
 inside=true;returnIdx=idx
 if(group===4){list=packages[current].slice(1);idx=0}
 document.body.classList.add('inside')
 const count=list.length*Math.ceil(6/list.length)
 ring.replaceChildren(...Array.from({length:count},(_,j)=>{let img=new Image();if(list[j%list.length]===12)img.className='bannerPhoto';img.src=March.src(list[j%list.length]);img.alt=data[list[j%list.length]][0];return img}))
 angle=target=idx;select(idx);rotate()
}
function rotate(){
 let a=360/ring.children.length,r=46.3/Math.tan(Math.PI/ring.children.length)
 Array.from(ring.children).forEach((im,j)=>im.style.transform='translateZ('+(r+2)+'vw) rotateY('+((angle-j)*a)+'deg) translateZ(-'+r+'vw)')
}
by('leave').onclick=()=>{inside=false;drag=null;document.body.classList.remove('inside');tab(group,group===4?returnIdx:idx)}
let hall=by('hall')
hall.onpointerdown=e=>{hall.setPointerCapture(e.pointerId);drag=[e.clientX,angle]}
hall.onpointermove=e=>{if(drag){angle=drag[1]+(drag[0]-e.clientX)/innerWidth*1.4;rotate()}}
hall.onlostpointercapture=()=>{if(drag){drag=null;target=Math.round(angle);select(target)}}
by('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{alert('此瀏覽器未支援全螢幕，請使用瀏覽器的全螢幕選項。')}}
by('edit').onclick=()=>{
 hold=true
 const isEdict=group!==4&&current===11
 by('editor').classList.toggle('scroll',isEdict)
 $('#editor h2').textContent=group===4?'租金、租期、聯絡方式':isEdict?'古堡詔令':data[current][0]+' · 編輯文告'
 $('textarea').maxLength=isEdict?1600:140
 $('textarea').value=group===4?rental(current):words(current)
 by('editor').showModal()
}
by('editor').onclose=()=>hold=false
by('cancel').onclick=()=>by('editor').close()
by('save').onclick=()=>{try{localStorage.setItem('arena'+(group===4?'r':'')+current,$('textarea').value.trim());by('editor').close();select(idx)}catch{alert('瀏覽器禁止本機儲存')}}
by('media').onclick=()=>$('input').click()
let restore
$('input').onchange=e=>{
 const f=e.target.files[0];if(!f)return;e.target.value=''
 restore=enabled;toggleSound(false)
 if(f.type.startsWith('audio')){URL.revokeObjectURL(music.src);music.src=URL.createObjectURL(f);touched=true;toggleSound(true)}
 else{hold=true;video.src=URL.createObjectURL(f);by('screen').showModal();video.play().catch(()=>alert('請選擇瀏覽器支援的影片格式'))}
}
by('closeVideo').onclick=()=>by('screen').close()
by('screen').onclose=()=>{video.pause();URL.revokeObjectURL(video.src);video.removeAttribute('src');hold=false;toggleSound(restore)}
document.onkeydown=e=>{if(hold)return;if(e.key==='Escape'&&inside)by('leave').click();if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1);if(e.code==='Space'&&e.target===document.body){e.preventDefault();by('pause').click()}}
const c=$('canvas'),pen=c.getContext('2d'),dots=Array.from({length:120},()=>[Math.random(),Math.random(),Math.random()*2+.4])
let t=0
function frame(now){
 const dt=Math.min(80,now-previous);previous=now
 if(inside&&!drag){angle+=(target-angle)*(1-Math.exp(-dt/220));rotate()}
 if(!paused&&!hold&&!drag){
 elapsed+=dt;t+=dt
 let duration=group===4&&!inside?20000:current>=8?15000:current===0?18000:10000
 if(elapsed>=duration)step(1)
 $('#track i').style.width=100*elapsed/duration+'%'
 let w=innerWidth,h=innerHeight;if(c.width!==w||c.height!==h){c.width=w;c.height=h}
 pen.clearRect(0,0,w,h)
 let party=current===7||current===1
 let x=w*(.6+.04*Math.sin(t/3400)),y=h*.24
 let glow=pen.createRadialGradient(x,y,0,x,y,w*.27);glow.addColorStop(0,party?'#ff48884a':'#ffb44245');glow.addColorStop(1,'transparent');pen.fillStyle=glow;pen.fillRect(0,0,w,h)
 for(let [a,b,s] of dots){
 let u=(a*w+t*.012*s)%w,v=((b+t*.000045*s)%1)*h*.82
 pen.globalAlpha=.52+.46*Math.sin(t*.003+a*77)
 pen.fillStyle=party&&b>.5?'#ff6a9e':'#ffad49'
 pen.fillRect(u,party?v:h*.84-v,s*(party?3:1),s*1.6)
 }pen.globalAlpha=1
 }
 requestAnimationFrame(frame)
}
tab(0);playUI();audioUI();requestAnimationFrame(frame)
