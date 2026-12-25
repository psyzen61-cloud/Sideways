// Sideways website: small motion helpers and the moving hero scene. Everything still reads and works without this file.
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion:reduce)').matches,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
{const m=$('.menu');document.addEventListener('click',e=>{if(!m.contains(e.target)||e.target.closest('a'))m.open=false});document.addEventListener('keydown',e=>{if(e.key=='Escape')m.open=false})}
{const b=$('.ba');b&&$('input',b).addEventListener('input',e=>b.style.setProperty('--p',e.target.value+'%'))}
{const v=$('video.film'),s=$('.snd');if(v){new IntersectionObserver((l,o)=>{if(l[0].isIntersecting){v.poster=v.dataset.poster;o.disconnect()}},{rootMargin:'900px'}).observe(v);if(!calm&&!navigator.connection?.saveData)new IntersectionObserver(l=>l[0].isIntersecting?v.play().catch(()=>{}):v.pause(),{threshold:.4}).observe(v);
 const t=()=>s.textContent=v.muted||v.paused?'Play with music':'Mute the music';s.hidden=false;s.onclick=()=>{if(v.muted||v.paused){v.muted=false;v.volume=.8;v.currentTime=0;v.play().catch(()=>{})}else v.muted=true;t()};for(const k of['volumechange','play','pause'])v.addEventListener(k,t);t()}}
if(!calm){
 // blocks rise in once
 const R=$$('.places a,.split>*,.cams>div,.posts a,section h2,.keys');document.documentElement.classList.add('js');const io=new IntersectionObserver(l=>{for(const e of l)if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}},{rootMargin:'0px 0px 12% 0px'});for(const e of R){e.classList.add('rv');e.style.setProperty('--i',[...e.parentNode.children].indexOf(e)%4);io.observe(e)}
 // pictures drift inside their frames and the phone stands up while the page scrolls
 const P=$$('.pic'),D=$('.phone');let q=0;const sc=()=>{q=0;const h=innerHeight;for(const e of P){const r=e.getBoundingClientRect();if(r.bottom>0&&r.top<h)e.style.setProperty('--y',(((r.top+r.height/2)/h-.5)*-8).toFixed(2))}if(D){const r=D.parentNode.getBoundingClientRect();D.style.setProperty('--k',clamp(1.25-(r.top+r.height*.3)/h*1.25,0,1).toFixed(3))}};addEventListener('scroll',()=>{q||=requestAnimationFrame(sc)},{passive:true});sc();
 // cards lean towards the mouse
 if(matchMedia('(hover:hover)').matches)for(const e of $$('.places .pic,.posts.two .pic')){e.classList.add('tilt');e.addEventListener('pointermove',m=>{const r=e.getBoundingClientRect();e.style.transform=`perspective(800px) rotateY(${((m.clientX-r.left)/r.width-.5)*12}deg) rotateX(${(.5-(m.clientY-r.top)/r.height)*10}deg)`});e.addEventListener('pointerleave',()=>e.style.transform='')}
}
// opening film: starts by itself; when the phone refuses (battery or data saver) a still picture slides in and the film starts on the first touch
{const b=$('.reel'),v=b&&$('video',b);if(v){const c=$('.city',b),P=[[.9,3.3,'Raipur'],[3.95,6.4,'Ambikapur'],[7.05,9.35,'Bhilai']];let want=true;
 const still=()=>v.currentTime>.05&&!v.paused||b.classList.add('still'),go=()=>{if(want&&!document.hidden)v.play().catch(still)};
 v.addEventListener('playing',()=>b.classList.remove('still'));v.addEventListener('error',still);v.addEventListener('timeupdate',()=>{const p=P.find(p=>v.currentTime>p[0]&&v.currentTime<p[1]);if(p)c.textContent=p[2];c.classList.toggle('on',!!p)});
 // fewer animations asked for: one pass, then a quiet picture
 if(calm){v.loop=false;v.addEventListener('ended',()=>{want=false;still();b.classList.add('still')})}
 go();setTimeout(()=>{if(v.readyState<3)still()},4000);for(const k of['pointerdown','touchend','keydown'])addEventListener(k,()=>v.paused&&go(),{passive:true});
 new IntersectionObserver(l=>{const on=l[0].isIntersecting;if(!on)v.pause();else if(v.paused)go()}).observe(b);document.addEventListener('visibilitychange',go)}}
// when everything here is ready and the line is good, bring the game's engine closer so Play opens faster
addEventListener('load',()=>setTimeout(()=>{const n=navigator.connection;if(!$('.reel')||n&&(n.saveData||!/4g/.test(n.effectiveType||'4g')))return;for(const f of['play/vendor/three.module.min.js','play/src/arena.js','play/poster.webp']){const l=document.createElement('link');l.rel='prefetch';l.href=f;document.head.append(l)}},5000));
