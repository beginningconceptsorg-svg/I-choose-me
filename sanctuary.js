const scenes=[
 ['ocean','Ocean retreat','North coast','Salt air. A slow tide. Room to breathe.','Waves',700,.11],
 ['mountain','Mountain sanctuary','Blue Mountains','Rest your gaze where the ridges meet the sky.','Highland wind',450,.18],
 ['river','River escape','River valley','Follow the current for a quiet moment.','River current',1600,.52],
 ['forest','Tropical rainforest','Forest canopy','Take shelter beneath the canopy.','Gentle rain',2400,.29],
 ['waterfall','Waterfall retreat','Limestone falls','Let the falling water fill the silence.','Falling water',1800,.09],
 ['garden','Sunset garden','Evening garden','Stay a little while in the last light.','Evening breeze',540,.14]
];

export function sanctuary(root){
 root.innerHTML=`<section class="san"><header class="sn-head"><div><p class="sn-label">THE SANCTUARY</p><h1>A place to <em>exhale.</em></h1></div><p>Choose a Jamaican landscape and settle in at your own pace.</p></header>
 <div class="sn-retreat"><div class="sn-stage"><div class="sn-layers" aria-hidden="true"></div><div class="sn-top"><span class="sn-locale"></span><button class="sn-full" aria-pressed="false">Full screen</button></div><div class="sn-orbit"><span></span><i>Breathe</i></div><div class="sn-caption"><h2></h2><p></p></div></div>
 <div class="sn-tools"><label>Breathing pace<select class="sn-pace"><option value="8">4 seconds each way</option><option value="10">5 seconds each way</option><option value="12">6 seconds each way</option></select></label>
 <label>Meditation timer<select class="sn-length"><option value="60">1 minute</option><option selected value="300">5 minutes</option><option value="600">10 minutes</option><option value="1200">20 minutes</option></select></label>
 <button class="sn-start">Begin session</button><output aria-live="off" aria-label="Time remaining" class="sn-clock">05:00</output><button class="sn-reset">Reset</button>
 <div class="sn-audio"><button class="sn-sound" aria-pressed="false"></button><label>Volume<input type="range" min="0" max="100" value="35"></label></div></div><p role="status" class="sn-status"></p></div>
 <h2 class="sn-heading">Find your setting</h2><div class="sn-scenes">${scenes.map(([id,name,locale],i)=>`<button data-index="${i}" aria-pressed="false"><img loading="lazy" alt="" src="assets/${id}.webp"><span><small>${locale}</small>${name}</span></button>`).join('')}</div></section>`;
 const $=q=>root.querySelector(q), buttons=[...root.querySelectorAll('.sn-scenes button')],retreat=$('.sn-retreat'),full=$('.sn-full'),sound=$('.sn-sound'), start=$('.sn-start'),status=$('.sn-status');
 let index=0, elapsed=0,since=null,interval,ctx,filter,gain,lfo,active=true;
 function select(i){index=i;const [id,label,loc,description,audio,f,r]=scenes[i];const photo=new Image();
 photo.alt='';photo.onload=()=>{if(!active||index!==i)return;const layer=$('.sn-layers'),prev=layer.lastElementChild;layer.append(photo);requestAnimationFrame(()=>photo.classList.add('visible'));setTimeout(()=>prev?.remove(),800);};photo.src='assets/'+id+'.webp';
 $('.sn-locale').textContent=loc;$('.sn-caption h2').textContent=label;$('.sn-caption p').textContent=description;sound.textContent=audio+' sound';buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 if(ctx&&filter&&lfo){filter.frequency.setTargetAtTime(f,ctx.currentTime,.3);lfo.frequency.setTargetAtTime(r,ctx.currentTime,.3);}}
 function stopSound(){const c=ctx;ctx=filter=gain=lfo=null;c?.close().catch(()=>{});sound.setAttribute('aria-pressed','false');}
 sound.onclick=async()=>{if(ctx){stopSound();return;}try{const c=new (window.AudioContext||window.webkitAudioContext)();ctx=c;await c.resume();if(!active||ctx!==c)return;
 const buffer=c.createBuffer(1,c.sampleRate*4,c.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
 const noise=c.createBufferSource();noise.buffer=buffer;noise.loop=true;filter=c.createBiquadFilter();filter.frequency.value=scenes[index][5];const envelope=c.createGain(),mod=c.createGain();envelope.gain.value=.55;mod.gain.value=.30;
 lfo=c.createOscillator();lfo.frequency.value=scenes[index][6];lfo.connect(mod).connect(envelope.gain);gain=c.createGain();gain.gain.value=Number($('.sn-audio input').value)/100;noise.connect(filter).connect(envelope).connect(gain).connect(c.destination);lfo.start();noise.start();sound.setAttribute('aria-pressed','true');}catch{stopSound();status.textContent='Sound is unavailable in this browser.';}};
 $('.sn-audio input').oninput=e=>{if(gain)gain.gain.setTargetAtTime(e.target.value/100,ctx.currentTime,.05);};
 const time=()=>elapsed+(since===null?0:(performance.now()-since)/1000);
 function tick(){const t=time(),limit=Number($('.sn-length').value),left=Math.max(0,Math.ceil(limit-t)),cycle=Number($('.sn-pace').value),phase=t%cycle/cycle;
 $('.sn-clock').textContent=[Math.floor(left/60),left%60].map(n=>String(n).padStart(2,'0')).join(':');$('.sn-orbit span').style.transform='scale('+(since===null?1:1+.14*(1-Math.cos(phase*2*Math.PI)))+')';
 $('.sn-orbit i').textContent=since===null?'Breathe':phase<.5?'Breathe in':'Breathe out';
 if(!left&&since!==null){clearInterval(interval);since=null;elapsed=0;stopSound();start.textContent='Begin again';$('.sn-orbit i').textContent='Rest';status.textContent='Session complete. Take a moment before you leave.';}}
 function reset(){elapsed=0;since=null;clearInterval(interval);start.textContent='Begin session';status.textContent='';tick();}
 start.onclick=()=>{if(since===null){since=performance.now();interval=setInterval(tick,100);start.textContent='Pause session';status.textContent='';}else{elapsed=time();since=null;clearInterval(interval);start.textContent='Resume session';}tick();};
 $('.sn-reset').onclick=reset;$('.sn-length').onchange=reset;$('.sn-pace').onchange=tick;buttons.forEach((b,i)=>b.onclick=()=>select(i));
 function sync(){const on=!!document.fullscreenElement||retreat.classList.contains('sn-expanded');full.textContent=on?'Exit full screen':'Full screen';full.setAttribute('aria-pressed',String(on));}
 full.onclick=async()=>{if(document.fullscreenElement)await document.exitFullscreen();else if(retreat.classList.contains('sn-expanded'))retreat.classList.remove('sn-expanded');else try{await retreat.requestFullscreen();}catch{retreat.classList.add('sn-expanded');}sync();};
 function escape(e){if(e.key==='Escape'){retreat.classList.remove('sn-expanded');sync();}}
 document.addEventListener('fullscreenchange',sync);document.addEventListener('keydown',escape);select(0);
 return ()=>{active=false;clearInterval(interval);stopSound();document.removeEventListener('fullscreenchange',sync);document.removeEventListener('keydown',escape);};
}
