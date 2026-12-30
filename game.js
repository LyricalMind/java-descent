const $=id=>document.getElementById(id),video=document.querySelector('video')
const rooms=['Keuken','Stoel','Luiken','Kisten'],names=['Keuken','Salon','Galerij','Zolder']
const spots=[[[31,62],[52,43],[62,78]],[[40,48],[52,72],[28,28]],[[40,56],[55,32],[64,68]]]
let sound=true,r=0,code,found,locations,near=false,entry='',phase='home',step=0,deadline=0,frame
const sounds={}
for(const n of ['rain','thunder','keyturn','locked','torchpress','hingeinside','latchdraw','press']){
 const a=sounds[n]=new Audio(n+'.mp3');a.loop=n==='rain';a.volume=a.loop?.32:.73
}
function play(n){const a=sounds[n];a.currentTime=0;a.muted=!sound;a.play().catch(()=>{})}
$('sound').onclick=()=>{sound=!sound;Object.values(sounds).forEach(a=>a.muted=!sound);$('sound').textContent='Geluid '+(sound?'aan':'uit')}
function show(mode){phase=mode;for(const n of ['home','explore','panel','run'])$(n).hidden=n!==mode;document.querySelector('footer').hidden=mode!=='home';if(mode!=='explore')$('room').textContent='Java · Descent'}
function panel(label,title,msg,button,go,lock=false){
 show('panel');$('label').textContent=label;$('title').textContent=title;$('msg').textContent=msg;$('lock').hidden=!lock;$('ok').hidden=lock;$('ok').textContent=button;$('ok').onclick=go
}
function start(){
 play('rain');play('thunder');found=[false,false,false];code=spots.map(()=>Math.floor(Math.random()*10));locations=spots.map(a=>a[Math.floor(Math.random()*a.length)])
 video.load();rooms.forEach(n=>{const i=new Image;i.src=n+'.png'})
 room(0)
}
$('start').onclick=start
function room(i){
 r=(i+4)%4;show('explore');play('torchpress');near=false
 $('room').textContent=names[r]+' · '+found.filter(Boolean).length+'/3'
 $('scene').style.backgroundImage='url('+rooms[r]+'.png)'
 $('mark').hidden=r===3
 if(r<3){const [x,y]=locations[r];Object.assign($('mark').style,{left:x+'%',top:y+'%',opacity:found[r]?1:.06});$('mark').textContent=code[r]}
 $('hint').textContent=r===3?'De sleutel ligt in de onderste kist.':found[r]?'Cijfer '+code[r]+' gevonden. Ga verder met de pijlen.':'Schijn met je muis of vinger op het verborgen cijfer en tik erop.'
 $('use').textContent=r===3?'Open kist':found[r]?'Verder':'Aanwijzing'
 light(50,50)
}
function light(x,y){
 $('shade').style.cssText='--x:'+x+'%;--y:'+y+'%'
 if(r===3)return
 const [a,b]=locations[r];near=Math.hypot(a-x,(b-y)*.5625)<10
 $('mark').style.opacity=near||found[r]?1:.06
 if(!found[r])$('use').textContent=near?'Pak cijfer':'Aanwijzing'
}
function move(e){const b=$('scene').getBoundingClientRect();light(100*(e.clientX-b.left)/b.width,100*(e.clientY-b.top)/b.height)}
$('scene').onpointermove=move
$('scene').onpointerdown=move
$('scene').onpointerup=e=>{move(e);if(r===3||near&&!found[r])use()}
$('prev').onclick=()=>room(r-1);$('next').onclick=()=>room(r+1)
function use(){
 if(r===3){entry='';panel('De zolder','Het cijferslot',['Keuken','Salon','Galerij'].map((n,i)=>n+' '+(found[i]?code[i]:'?')).join(' · '),'',null,true);digits();return}
 if(found[r])return room(r+1)
 if(!near){light(...locations[r]);$('hint').textContent='Daar glinstert iets. Tik op het cijfer.';return}
 found[r]=true;room(r);play('keyturn');if(found.every(Boolean))$('hint').textContent='Alle cijfers gevonden. Ga naar de zolder.'
}
$('use').onclick=use
function digits(){$('digits').textContent=entry.padEnd(3,'–')}
function key(k){
 if(k==='←')return room(3)
 play('press');entry=k==='⌫'?entry.slice(0,-1):entry+k;digits()
 if(entry.length<3)return
 if(!found.every(Boolean)||entry!==code.join('')){play('locked');entry='';$('title').textContent=found.every(Boolean)?'Verkeerde code':'Zoek alle cijfers';$('digits').textContent='× × ×';return}
 play('latchdraw');panel('De sleutel','Voetstappen op de trap','Druk telkens op de gouden knop of op spatie voordat de rode balk verdwijnt.','Naar de trap',run)
}
for(const k of '123456789←0⌫'){const b=document.createElement('button');b.textContent=k;b.onclick=()=>key(k);$('keys').append(b)}
const cues=[[1,'Ren de trap op'],[4.4,'Draai je om'],[8,'Duik weg'],[11.7,'Draai de sleutel']]
function run(){
 show('run');step=0;deadline=0;$('action').hidden=true;video.currentTime=0;video.muted=true;play('hingeinside')
 video.play().catch(()=>{if(phase==='run')panel('De trap','Laden onderbroken','Probeer de scène opnieuw.','Opnieuw',run)})
 tick()
}
function tick(){
 if(phase!=='run')return
 const t=video.currentTime
 if(step<cues.length&&t>=cues[step][0]&&!deadline){deadline=t+2.65;$('action').textContent=cues[step][1];$('action').hidden=false;play('thunder')}
 if(deadline){
 $('action').style.setProperty('--time',Math.max(0,100*(deadline-t)/2.65)+'%')
 if(t>=deadline){video.pause();play('locked');return panel('De trap','Ze hebben je gezien','Je hebt de sleutel nog. Probeer opnieuw te ontsnappen.','Probeer opnieuw',run)}
 }
 frame=requestAnimationFrame(tick)
}
$('action').onclick=()=>{if(!deadline)return;deadline=0;step++;$('action').hidden=true;play(step===4?'keyturn':'press')}
video.onended=()=>{cancelAnimationFrame(frame);if(step===4)panel('Einde van de webdemo','Buiten bereik','De deur valt dicht. Tussen de bomen zie je Anna’s zaklamp.','Speel opnieuw',start);else panel('De trap','Te laat','Probeer de trap opnieuw.','Opnieuw',run)}
onkeydown=e=>{
 if(e.repeat)return
 if(phase==='explore'&&['ArrowLeft','ArrowRight'].includes(e.key))room(r+(e.key==='ArrowRight'?1:-1))
 if(phase==='panel'&&!$('lock').hidden){if(/^\d$/.test(e.key))key(e.key);if(e.key==='Backspace')key('⌫');if(e.key==='Escape')room(3)}
 if(e.code==='Space'){e.preventDefault();if(phase==='run')$('action').click();else if(phase==='explore')use();else if(phase==='home')start();else if(!$('ok').hidden)$('ok').click()}
}
