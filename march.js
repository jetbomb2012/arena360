// Two real-time theatre backdrops, in a 1600 × 900 stage coordinate system.
const March = (() => {
 const art = document.createElement('canvas'), painted = new Map()
 const clamp = v => Math.max(0,Math.min(1,v))
 const {sin,cos,PI} = Math
 function render(canvas,scene,time,progress){
  const p=canvas.getContext('2d'), march=scene===13
  const W=canvas.width,H=canvas.height
  const scale=Math.max(W/1600,H/900)
  p.setTransform(scale,0,0,scale,(W-1600*scale)*.5,(H-900*scale)*.5)
  function path(color,...points){
   p.beginPath();p.moveTo(points[0],points[1])
   for(let i=2;i<points.length;i+=2)p.lineTo(points[i],points[i+1])
   p.closePath();p.fillStyle=color;p.fill()
  }
  function rect(color,x,y,w,h){p.fillStyle=color;p.fillRect(x,y,w,h)}
  function oval(color,x,y,w,h){p.fillStyle=color;p.beginPath();p.ellipse(x,y,w,h,0,0,2*PI);p.fill()}
  function gradient(x,y,X,Y,...colors){
   const g=p.createLinearGradient(x,y,X,Y)
   colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g
  }
  function gate(x,y,s){
   p.save();p.translate(x,y);p.scale(s,s)
   for(let k=0;k<3;k++){
    const a=225-35*k,b=-k*85
    rect('#290f12',-a*.76,b-70,a*1.52,72)
    for(let z=-a*.7;z<=a*.7;z+=19)rect('#ec923e',z,b-53,6,20)
    for(let j of [-1,1]){
     p.save();p.scale(j,1)
     p.fillStyle='#1b1015';p.beginPath();p.moveTo(-1,b-65);p.lineTo(a*.88,b-65)
     p.quadraticCurveTo(a,b-74,a*1.12,b-117);p.quadraticCurveTo(a,b-85,a*.62,b-102)
     p.lineTo(a*.44,b-130);p.lineTo(-1,b-130);p.fill()
     path('#e6a449',0,b-130,a*.45,b-130,a*.62,b-102,a*.44,b-126,0,b-126)
     path('#190e12',a*.43,b-125,a*.55,b-156,a*.53,b-119)
     p.restore()
    }
    rect('#120e13',-a*.88,b-9,a*1.76,10)
   }
   p.restore()
  }
  if(!painted.has(scene)){
   let base=document.createElement('canvas');base.width=1600;base.height=900
   // Cache the sky and the distant mountains.
   const sky=base.getContext('2d')
   sky.fillStyle=gradient(0,0,0,770,'#211427','#88332d','#e06a2d','#ffce66','#903722')
   sky.fillRect(0,0,1600,900)
   const sx=march?795:1080,sy=march?400:452
   let light=sky.createRadialGradient(sx,sy,32,sx,sy,650)
   light.addColorStop(0,'#fff7b4');light.addColorStop(.36,'#ffb74d99');light.addColorStop(1,'#a02c1000')
   sky.fillStyle=light;sky.fillRect(0,0,1600,900)
   sky.fillStyle='#fffbd7';sky.beginPath();sky.arc(sx,sy,123,0,PI*2);sky.fill()
   let seed=123
   function rnd(){return (seed=seed*16807%2147483647)/2147483647}
   for(let j=0;j<130;j++){
    let x=rnd()*1800,y=60+rnd()*480
    sky.fillStyle=j%3?'#5c23221e':'#ffe5a126'
    sky.beginPath();sky.ellipse(x,y,10+rnd()*240,1+rnd()*8,-.06,0,PI*2);sky.fill()
   }
   for(let layer=0;layer<6;layer++){
    sky.beginPath();sky.moveTo(0,900)
    let h=0
    for(let x=0;x<=1603;x+=3){
     h=h*.95+8*(rnd()-.5)
     sky.lineTo(x,410+layer*54+sin(x/160+layer)*68+sin(x/55-layer)*29+sin(x/19)*6+h)
    }
    sky.lineTo(1600,900);sky.fillStyle=['#bd593a99','#ae4a2f','#913429','#652129','#401923','#21101a'][layer];sky.fill()
   }
   for(let j=0;j<42000;j++) {sky.fillStyle=rnd()>.5?'#fff4b711':'#12070810';sky.fillRect(rnd()*1600,rnd()*900,1.5,1.5)}
   painted.set(scene,base)
  }
  p.drawImage(painted.get(scene),0,0)
  if(!march){
   gate(300,570,1.33);gate(1460,616,.55)
   rect('#1a1017',0,565,510,335)
   rect('#22121a',0,725,1600,175)
   for(let x=0;x<1650;x+=99){
    rect('#22121a',x,686,61,55);rect('#f2af5e',x,685,61,3)
    for(let y=747;y<900;y+=33)rect('#3c1c1c',x+(y%2)*45,y,95,30)
   }
   const narrow=W/H<1
   const mast=narrow?589:784, size=narrow?.365:.635
   const hoist=1-(1-clamp(progress*1.85))**3
   const height=50+(1-hoist)*450
   p.save();p.translate(mast,0);p.scale(size,size)
   rect(gradient(55,0,105,0,'#130907','#794624','#fcbb61','#4b210c','#100909'),55,92,50,2500)
   if(standard.complete&&standard.naturalWidth){
    // Keep the finial fixed. The fabric and its two ties travel up the mast together.
    p.save()
    p.beginPath();p.moveTo(81,5);p.lineTo(134,103);p.lineTo(108,125)
    p.lineTo(108,161);p.lineTo(54,161);p.lineTo(54,125);p.lineTo(30,103);p.closePath();p.clip()
    p.drawImage(standard,0,0);p.restore()
    p.save();p.translate(0,height-50)
    p.beginPath();p.moveTo(54,160);p.lineTo(117,163)
    p.bezierCurveTo(295,168,384,263,540,224)
    p.bezierCurveTo(660,204,813,275,963,242)
    p.bezierCurveTo(1030,240,1034,346,1186,337)
    p.bezierCurveTo(1059,447,1145,512,1127,591)
    p.bezierCurveTo(1143,755,1196,922,1175,1037)
    p.bezierCurveTo(1000,974,821,1040,684,1017)
    p.bezierCurveTo(485,993,279,919,107,999)
    p.lineTo(105,1012);p.lineTo(54,1008);p.lineTo(54,667);p.lineTo(9,639)
    p.lineTo(48,548);p.lineTo(8,534);p.lineTo(54,338);p.closePath();p.clip()
    p.drawImage(standard,0,0)
    const x=610+650*sin(time*.95)
    rect(gradient(x-200,0,x+200,0,'#ffe39c00','#ffe39c21','#ffe39c00'),0,0,1200,1040)
    p.restore()
   }
   p.restore()
  }else{
   // The doors part as the vanishing point recedes behind the marching ranks.
   const open=Math.min(1,progress*3.4)
   for(let j of [-1,1]){
    p.save();p.translate(800,0);p.scale(j,1)
    rect('#24111b',240,255,600,395)
    for(let x=245;x<835;x+=66){rect('#24111b',x,221,41,36);rect('#ffc469',x,221,41,3)}
    for(let y=267;y<650;y+=37)for(let x=242;x<840;x+=92)rect('#341920',x,y,86,33)
    p.save();p.beginPath();p.rect(0,0,243,650);p.clip();p.translate(240*open,0)
    rect('#541912',0,0,240,650);rect('#c08435',0,0,7,650)
    for(let y=150;y<650;y+=53)for(let x=24;x<242;x+=42)oval('#e7ac54',x,y,5,5)
    p.restore();p.restore()
   }
   rect('#180e14',0,0,1600,150);rect('#eaa153',0,142,1600,5)
   path(gradient(0,570,0,900,'#ffbd58','#77281a','#1e0e16'),0,650,560,547,1040,547,1600,650,1600,900,0,900)
   if(open>.16){
    for(let row=17;row>=0;row--){
     let depth=((17-row+time*1.5)%18)/18
     const s=.17+2.4*depth**3
     for(let col=-8;col<=8;col++){
      const x=800+col*66*s,y=563+470*depth**3
      if(x< -85||x>1685||Math.abs(x-800)>open*230+(y-563)*5)continue
      let beat=time*7+row*3.1+col*.3
      p.save();p.translate(x,y);p.scale(s,s)
      oval('#240b137f',0,0,31,6)
      for(let j of [-1,1])path('#1b0f14',j*12,-41, j*9+sin(beat)*j*9,0,j*18+sin(beat)*j*9,0,j*24,-37)
      p.translate(0,-Math.abs(sin(beat))*3)
      path('#220f15',-15,-79,15,-79,28,-25,-28,-25)
      oval('#130c14',0,-88,12,15)
      path('#200e13',-16,-88,0,-112,16,-88)
      rect('#f3ad4c',-14,-90,29,2)
      path('#a82d12',-1,-108,5,-118,20,-110,31,-95,14,-104)
      path('#db9441',-17,-72,0,-68,22,-76,0,-62)
      rect('#1d1012',23,-159,3,154)
      if(col%4===0&&row%3===0){
       path('#111015',26,-154,83,-148+sin(beat*.34)*7,72,-128,83,-108,26,-112)
       oval('#ffc969',47,-133,9,9)
      }else path('#ffe1a4',21,-157,25,-176,29,-157)
      p.restore()
     }
    }
   }
  }
  p.setTransform(1,0,0,1,0,0)
 }
 const standard=new Image();standard.src='standard.png'
 const still={}
 function src(id){
  if(id===12)return 'standard.png'
  if(id<12)return id+'.webp'
  if(!still[id]){art.width=1280;art.height=720;render(art,id,2,.88);still[id]=art.toDataURL('image/jpeg',.94)}
  return still[id]
 }
 return {render,src}
})()
