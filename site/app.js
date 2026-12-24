import{act,cap1,fault,fresh,isRight,items,press,say}from'./shop.js';
import{tester}from'./tester.js';
import{RUNS}from'./runs.js';

const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const HEX={white:'#f2f2ee',red:'#d3121f',blue:'#1257e0'},DARK={white:'#d9d9d2',red:'#a50c17',blue:'#0c41ab'};

/* ---------- the shop, as sighted people see it ---------- */
const mug=(c,big)=>`<svg class="mug" viewBox="0 0 220 200" aria-hidden="true"><ellipse cx="102" cy="184" rx="78" ry="9" fill="#e4e4df"/><path d="M152 70h16a34 34 0 0 1 0 74h-20" fill="none" stroke="${DARK[c]}" stroke-width="17"/><path d="M36 38h126l-9 128a18 18 0 0 1-18 16H63a18 18 0 0 1-18-16z" fill="${HEX[c]}" stroke="${c==='white'?'#a9a9a2':DARK[c]}" stroke-width="2"/><path d="M128 40h33l-9 126a18 18 0 0 1-18 15h-22c12-30 17-90 16-141z" fill="${DARK[c]}"/><ellipse cx="99" cy="38" rx="63" ry="13" fill="${DARK[c]}"/><ellipse cx="99" cy="41" rx="53" ry="8" fill="#3a2418"/></svg>`;
const I={heart:'<svg viewBox="0 0 24 24"><path d="M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z"/></svg>',bag:'<svg viewBox="0 0 24 24"><path d="M5 8h14l1 12H4zM9 8a3 3 0 0 1 6 0"/></svg>',plus:'<svg viewBox="0 0 24 24"><path d="M5 8h14l1 12H4zM9 8a3 3 0 0 1 6 0M12 11v6M9 14h6"/></svg>',next:'<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',bin:'<svg viewBox="0 0 24 24"><path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"/></svg>',tick:'<svg viewBox="0 0 24 24"><path d="M5 13l5 5 9-11"/></svg>'};
function shop(v,s,tags){
 const L=items(v,s),cur=L[s.at]?.id,short=i=>i.role==='radio'?(i.name||'radio button'):i.name?i.name.split(',')[0]:i.role;
 const w=(id,cls,html,st='',lab=tags)=>{const i=L.find(x=>x.id===id);return `<span class="it ${cls} ${cur===id?'at':''}" ${lab&&i?`data-say="${short(i)}"`:''} style="${st}">${html}</span>`};
 const head=`<div class="sh">${w('logo','','<b>Corner Cup</b>')}${w('bk','bk',I.bag+(s.basket?1:0))}</div>`;
 const body=s.page==='mug'?`<div class="bd">${w('pic','',mug(s.color))}<div class="info">${w('title','','<h3 style="font-size:23px">Stoneware mug</h3>','',0)}${w('price','','$18','font-size:20px',0)}<div class="grp">${w('cl','','Color','',0)}<div class="opt">${['white','red','blue'].map(c=>w('c-'+c,'sw '+(s.color===c?'on':''),'','background:'+HEX[c])).join('')}</div></div><div class="grp">${w('sl','','Size','',0)}<div class="opt">${['small','large'].map(c=>w('s-'+c,'sz '+(s.size===c?'on':''),cap1(c),'',0)).join('')}</div></div><div class="opt">${w('save','ic',s.saved?I.heart.replace('<path','<path fill="#d3121f"'):I.heart)}${w('add','ic fill',I.plus)}${s.basket?w('go','ic',I.next):''}</div></div></div>`
 :`<div class="bd one">${w('title','','<h3 style="font-size:23px">Your basket</h3>','',0)}${s.basket?`<div class="bask">${mug(s.basket.color)}${w('line','',`<span>Stoneware mug, ${s.basket.size}<br><b>$18</b></span>`,'',0)}</div>${w('pay','','Pay when you pick it up','',0)}<div class="opt">${w('rm','ic',I.bin)}${w('place','ic fill',I.tick)}</div>`:`${w('line','','Your basket is empty','',0)}${w('back','','<u>Back to the shop</u>','',0)}`}</div>`;
 return `<div class="shop ${tags?'tags':''} ${v==='fixed'?'good':''}">${head}${body}</div>`}

/* ---------- voice ---------- */
let voice=true;const synth=window.speechSynthesis;
function speak(t,force){if(!synth||!(voice||force))return;try{synth.cancel();if(t){const u=new SpeechSynthesisUtterance(t);u.lang='en-US';u.rate=1.05;synth.speak(u)}}catch{}}

/* ---------- try it ---------- */
let V='broken',S=fresh(),mode='idle',steps=0,words=true,last='',endT=0;
const JOB='Buy one large blue mug';
function drawTry(){
 $$('[data-v]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===V));
 $$('#keys button').forEach(b=>b.disabled=mode!=='run');$('#keys').hidden=mode!=='run';$('#fast').hidden=mode!=='run';
 const st=$('#stage');
 if(mode==='idle')st.innerHTML=`<div class="idle"><div><b>Can you buy this mug without seeing the shop?</b><ol><li><span>Press Start. The shop opens, but we keep it hidden.</span></li><li><span>Press <strong>Next</strong> to hear what is on the page, one thing at a time.</span></li><li><span>When you hear the one you want, press <strong>Press it</strong>.</span></li></ol><button class="btn go" id="start">Start with the ${V} shop</button></div><div class="goal">${mug('blue')}<strong>Large blue mug</strong>This is the one to buy</div></div>`;
 if(mode==='run')st.innerHTML=`<div class="run"><div class="hd"><span>Your job: ${JOB.toLowerCase()}</span><span id="cnt"></span></div><div id="cap" ${voice?'':'aria-live="assertive"'}></div><p id="hint"></p><div class="ft"><button class="mini" id="words"></button><button class="mini" id="stop">Give up and see the shop</button></div></div>`,cap();
 if(mode==='end'){
  const d=S.done,right=d&&d.color==='blue'&&d.size==='large',seen={...S,at:-1};if(d||S.page==='basket'){seen.page='mug'}
  const show={...seen,basket:null,color:d?d.color:S.color,size:d?d.size:S.size};
  st.innerHTML=`<div class="end lights">${shop(V,show,true)}<div class="verdict"><h2 class="${right?'ok':'bad'}">${right?'You bought the right mug':d?'You bought the wrong mug':'You stopped before ordering'}</h2><dl class="cmp"><dt>Your job</dt><dd>Large blue mug</dd><dt>You bought</dt><dd>${d?`${cap1(d.size)} ${d.color} mug`:'Nothing'}</dd><dt>Keys pressed</dt><dd>${steps}</dd></dl><p>${V==='broken'?(right?'You got there, but the voice never told you which color you picked.':'The labels in red are all the voice had to say for these parts of the page.'):'The labels in green are what the voice said this time. The shop looks the same.'}</p><div class="row">${V==='broken'?'<button class="btn go" id="other">Try the fixed shop</button><a class="btn" href="#watch">Watch the AI try</a>':'<a class="btn go" href="#watch">Watch the AI try</a><button class="btn" id="again">Try again</button>'}</div></div></div>`}
}
function hint(){
 const i=items(V,S)[S.at],b=V==='broken';
 if(!steps)return['Press Next to hear the first thing on the page.','next'];
 if(last==='Order placed')return['Done. Now you can see the shop.',''];
 if(last==='')return['You pressed it and heard nothing back. Something may still have happened. Press Next.','next'];
 if(/page loaded$/i.test(last))return['A new page opened. Press Next to hear it.','next'];
 if(last==='End of page')return['That was the last thing on this page. Press Back to go up.','prev'];
 if(last==='Top of page'||last==='No more headings')return['Press Next to go down the page.','next'];
 if(/^Added to basket/.test(last))return['The mug is in the basket. Press Next to find the way there.','next'];
 if(/^(Nothing to press|Saved for later$|Removed from|Mug removed)/.test(last)||!i)return['Press Next to carry on.','next'];
 if(i.role==='radio'&&i.on)return[i.name?'This one is picked. Press Next to carry on.':'This one is picked, but the shop never says which color it is. Press Next.','next'];
 if(i.role==='radio')return[i.name?`Press it to choose ${i.name.toLowerCase()}, or Next to skip.`:'You can pick this, but the shop never says which color it is. Guess, or press Next.',''];
 if(i.role==='button')return[i.name?`A button for “${i.name}”. Press it, or Next to skip.`:'A button, but the shop never says what it does. Press it, or Next to skip.',''];
 if(i.id==='back')return['Press it to go back to the shop.','enter'];
 if(i.role==='link')return['A link to another page. Press Next to keep going.','next'];
 return['This is only for information. Press Next.','next']}
function cap(){const c=$('#cap');if(!c)return;c.textContent=last?(words?last:'Listening only'):'(silence)';c.classList.toggle('quiet',!last||!words);$('#cnt').textContent=`Keys pressed: ${steps}`;$('#words').textContent=words?'Hide the words':'Show the words';const[t,k]=hint();$('#hint').textContent=t;$$('#keys button').forEach(b=>b.classList.toggle('tip',b.dataset.k===k))}
function start(v){clearTimeout(endT);V=v||V;S=fresh();steps=0;mode='run';last=V==='broken'?'Page loaded':'Stoneware mug, page loaded';drawTry();speak(last);const st=$('#stage');st.focus({preventScroll:true});if($('#keys').getBoundingClientRect().bottom>innerHeight||st.getBoundingClientRect().top<0)st.scrollIntoView()}
function end(){if(mode!=='run')return;mode='end';drawTry();speak('');$('#stage').focus({preventScroll:true})}
function key(k){if(mode!=='run')return;steps++;last=press(V,S,k);cap();speak(last);if(S.done){clearTimeout(endT);endT=setTimeout(end,1100)}}
const route=()=>['try','watch','fix','test','records'].includes(location.hash.slice(1))?location.hash.slice(1):'try';
document.addEventListener('keydown',e=>{
 if(mode!=='run'||S.done||route()!=='try'||e.metaKey||e.ctrlKey||e.altKey)return;
 const inBtn=e.target.closest?.('button,a');
 const k={ArrowDown:'next',ArrowUp:'prev',Tab:e.shiftKey?'stab':'tab',h:'h',H:'h',Enter:'enter',Escape:'esc'}[e.key];
 if(!k||(k==='enter'&&inBtn))return;e.preventDefault();k==='esc'?end():key(k)});
$('#keys').onclick=e=>{const b=e.target.closest('button');if(b&&!S.done){key(b.dataset.k);if(mode==='run')$('#stage').focus({preventScroll:true})}};
$('#stage').onclick=e=>{const id=e.target.closest('button')?.id;if(id==='start'||id==='again')start();if(id==='other')start('fixed');if(id==='stop')end();if(id==='words'){words=!words;cap();$('#stage').focus({preventScroll:true})}};
$$('[data-v]').forEach(b=>b.onclick=()=>{V=b.dataset.v;mode='idle';speak('');drawTry()});
$('#voice').onclick=()=>{voice=!voice;if(!voice&&synth)synth.cancel();$('#voice').textContent=voice?'Voice is on':'Voice is off';if(mode==='run'){drawTry();$('#stage').focus({preventScroll:true})}};

/* ---------- the AI's real runs: the saved keys are pressed again in the same shop to draw the picture ---------- */
const RUN={};
for(const v in RUNS){const s=fresh();let before='';RUN[v]=RUNS[v].steps.filter(x=>!x.error).map(x=>{
 if(x.said)return{...x,k:x.said,bad:'',s:{...s}};
 const w=act(v,s,x.key,x.text);if(w!==x.heard)console.error('replay differs',v,x.key,w,x.heard);
 const bad=fault(x.heard,before),text=x.heard==='(silence)'&&!bad;before=x.heard;
 return{...x,k:x.key,q:x.text,bad,text,s:{...s,basket:s.basket&&{...s.basket}}}})}
const DAY=t=>new Date(t).toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric',timeZone:'UTC'});
const NUM=['no','one','two','three','four','five','six','seven','eight','nine'],num=n=>NUM[n]??n;
const TRIES=v=>{const{won,tries}=RUNS[v];return `${v} shop, right mug ${tries===1?(won?'in its only try':'not bought in its only try'):`in ${num(won).replace('no','none')} of ${num(tries)} tries`}`};
const LIMITS=[...RUNS.broken.limits,...RUNS.fixed.limits],TOP=Math.max(...LIMITS),SHORT=LIMITS.filter(x=>x<TOP).length;
$('#wnote').textContent=`Real runs, the latest from ${DAY([RUNS.broken.at,RUNS.fixed.at].sort().at(-1))}. All tries so far: ${TRIES('broken')}, ${TRIES('fixed')}. ${SHORT?`We stopped the first ${num(SHORT)} at ${Math.min(...LIMITS)} steps, and later ones at ${TOP}. `:''}That is a small test, not a score.`;
const did=r=>({next:'Pressed Down arrow',up:'Pressed Up arrow',tab:'Pressed Tab',shift_tab:'Pressed Shift and Tab',heading:'Pressed H',enter:'Pressed Enter',down:'Read the next few things',find:`Searched for “${r.q}”`,stuck:'Said it was stuck',finished:'Said it was finished'})[r.k]||'Pressed an unknown key';
const heardBy=r=>r.said?(r.why||'Nothing'):r.heard==='(silence)'?'(silence)':r.heard.replace(/ \(match .*\)$/,'').split(' | ').map(x=>`“${x.replace(/"/g,'')}”`).join(', ');

const WHYEND=v=>{const r=RUNS[v];return r.bought?`Asked for a large blue mug and bought a ${r.bought} one`:/limit/.test(r.end)?`We stopped it at our limit of ${r.calls} steps`:/stuck/.test(r.end)?'It said it was stuck and stopped':'It stopped before ordering'};
let W='broken',at=0,timer=0;
function drawWatch(list){
 const R=RUN[W],r=R[at];$$('[data-w]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.w===W));
 if(list)$('#log').innerHTML=R.map((r,i)=>`<li><button data-i="${i}"><span class="n">${i+1}</span><b>${esc(did(r))}</b><i>${r.said?'It said':'Heard'}: ${esc(heardBy(r))}</i>${r.bad?`<span class="loop">${r.bad}</span>`:''}</button></li>`).join('');
 $$('#log button').forEach((b,i)=>i===at?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));
 const o=$('#log'),b=$$('#log button')[at];if(b)o.scrollTop=b.offsetTop-o.offsetTop-120;
 $('#wshop').innerHTML=shop(W,r.s);$('#scrub').max=R.length-1;$('#scrub').value=at;$('#scrub').setAttribute('aria-valuetext',`Step ${at+1} of ${R.length}`);
 $('#play').textContent=timer?'Pause':at===R.length-1?'Play again':'Play';
 const d=R[R.length-1].s.done,ok=isRight(R[R.length-1].s),n=R.filter(x=>x.bad).length;
 $('#outcome').innerHTML=`<strong class="${ok?'ok':'bad'}">${ok?'Right mug':d?'Wrong mug':'No order'}</strong><span>${ok?'Asked for a large blue mug and bought one':WHYEND(W)}</span><span><b>${R.length}</b> steps</span><span><b>${n}</b> with no name, no answer or nothing found</span>`}
const halt=()=>{clearInterval(timer);timer=0};
$$('[data-w]').forEach(b=>b.onclick=()=>{halt();W=b.dataset.w;at=0;drawWatch(1)});
$('#log').onclick=e=>{const b=e.target.closest('button');if(b){halt();at=+b.dataset.i;drawWatch()}};
$('#scrub').oninput=e=>{halt();at=+e.target.value;drawWatch()};
$('#sb').onclick=()=>{halt();at=Math.max(0,at-1);drawWatch()};
$('#sf').onclick=()=>{halt();at=Math.min(RUN[W].length-1,at+1);drawWatch()};
$('#play').onclick=()=>{if(timer)halt();else{if(at===RUN[W].length-1)at=0;timer=setInterval(()=>{if(at>=RUN[W].length-1){halt()}else at++;drawWatch()},2200)}drawWatch()};

/* ---------- fixes ---------- */
const hl=s=>esc(s).replace(/\[\[/g,'<mark>').replace(/\]\]/g,'</mark>');
const F=[
['Color choices have no names','People can hear that there are three choices, but not which color each one is. This is why the wrong mug gets bought.','radio button, not selected, 3 of 3','Blue, radio button, not selected, 3 of 3','<input type="radio" name="color"\n       value="blue">','<input type="radio" name="color"\n       value="blue" [[aria-label="Blue"]]>'],
['Icon buttons say only “button”','A heart, a bag and an arrow mean something only if you can see them. Give the button a name and hide the drawing.','button','Add to basket, button','<button>\n  <svg>…</svg>\n</button>','<button [[aria-label="Add to basket"]]>\n  <svg [[aria-hidden="true"]]>…</svg>\n</button>'],
['Nothing is said after adding the mug','The number on the basket changes, but only on screen. A status message is read out without moving the person.','','Added to basket: blue mug, large','<span class="count">1</span>','<span class="count">1</span>\n[[<p role="status">]]\n  Added to basket: blue mug, large\n[[</p>]]'],
['The photo reads out its file name','With no description, some screen readers fall back to the file name.','IMG_4471, image','Round mug with a wide handle, image','<img src="IMG_4471.jpg">','<img src="IMG_4471.jpg"\n     [[alt="Round mug with a wide handle"]]>'],
['The title only looks like a heading','Many people move from heading to heading to find their place. Big bold text is not a heading unless the code says so.','No more headings','Stoneware mug, heading','<div class="title">Stoneware mug</div>','[[<h1>]]Stoneware mug[[</h1>]]']];
const PL='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>';
const PIC=[['white','red','blue'].map(c=>`<span class="sw" style="background:${HEX[c]}"></span>`).join(''),
 `<span class="ic">${I.heart}</span><span class="ic fill">${I.plus}</span><span class="ic">${I.next}</span>`,
 `<span class="bk">${I.bag}1</span>`,mug('white'),'<span class="big">Stoneware mug</span>'];
$('#faults').innerHTML=F.map((f,i)=>`<article class="fault"><div class="pic" aria-hidden="true">${PIC[i]}</div><div><h2>${f[0]}</h2><p>${f[1]}</p><div class="hear"><button data-h="${i}-2">${PL}<span>Before</span><b>${f[2]||'(silence)'}</b></button><button data-h="${i}-3">${PL}<span>After</span><b>${f[3]}</b></button></div></div><details class="dev"><summary>Show the code</summary><div><div class="code"><header>Before</header><pre tabindex="0">${hl(f[4])}</pre></div><div class="code"><header>After<button data-c="${i}">Copy</button></header><pre tabindex="0">${hl(f[5])}</pre></div></div></details></article>`).join('');
$('#tryfixed').onclick=()=>{V='fixed';mode='idle';drawTry();location.hash='#try'};
$('#faults').onclick=async e=>{const h=e.target.closest('[data-h]'),c=e.target.closest('[data-c]');
 if(h){const[i,j]=h.dataset.h.split('-');speak(F[i][j],true)}
 if(c){try{await navigator.clipboard.writeText(F[c.dataset.c][5].replace(/\[\[|\]\]/g,''));c.textContent='Copied'}catch{c.textContent='Select the code to copy'}setTimeout(()=>c.textContent='Copy',1800)}};

/* ---------- records ---------- */
let R='broken',sel=0;$('#rnote').textContent=`Real numbers from ${DAY(RUNS.broken.at)}.${RUNS.broken.traceId&&RUNS.fixed.traceId?' The same steps are recorded in Sentry.':''}`;const nf=n=>n.toLocaleString('en-US');
const secs=m=>(m/1000).toFixed(1)+' s';
const WHY={'Silence':'The shop said nothing back','Not found':'The page never says that word','No name':'It met a control with no name'};
function drawRec(){
 const run=RUN[R],d=run[run.length-1].s.done,ok=isRight(run[run.length-1].s),lost=run.filter(r=>r.bad).reduce((a,r)=>a+(r.input||0)+(r.output||0),0),timed=run.some(r=>r.ms);
 $$('[data-r]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.r===R));
 $('#figs').innerHTML=[[ok?'Right mug':d?'Wrong mug':'No order',ok?'large and blue, as asked':WHYEND(R)],[RUNS[R].calls,'times the AI was asked'],[nf(RUNS[R].tokens),lost?`tokens used (pieces of text), ${nf(lost)} of them on red steps`:'tokens used (pieces of text)'],[run.filter(r=>r.bad).length,'steps with no name, no answer or nothing found']].map(x=>`<div><b>${x[0]}</b><span>${x[1]}</span></div>`).join('');
 $('#spans').innerHTML=run.map((r,i)=>`<button class="st${r.bad?' r':''}" data-s="${i}" ${i===sel?'aria-current="true"':''}><span>${i+1}. ${esc(did(r))}</span><span class="ms">${r.bad||(r.said?'Ended':r.text?'Not a button':'Clear')}${r.ms?`<small>${secs(r.ms)}</small>`:''}</span></button>`).join('');det()}
function det(){const r=RUN[R][sel];$('#det').innerHTML=`<h3>Step ${sel+1}</h3><dl>${[['The AI did',esc(did(r))],[r.said?'It said':'The voice said',esc(heardBy(r))]].concat(r.bad?[['Problem',WHY[r.bad]]]:[],r.ms?[['The AI took',secs(r.ms)],['Tokens',`${nf(r.input)} read, ${nf(r.output)} written`]]:[]).map(x=>`<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('')}</dl>`}
$('#spans').onclick=e=>{const b=e.target.closest('button');if(!b)return;sel=+b.dataset.s;$$('#spans button').forEach(x=>x===b?x.setAttribute('aria-current','true'):x.removeAttribute('aria-current'));det()};
$$('[data-r]').forEach(b=>b.onclick=()=>{R=b.dataset.r;sel=0;drawRec();$('#spans').scrollTop=0});

/* ---------- your site ---------- */

const leaf=(c,x=0)=>`<svg viewBox="0 0 200 170" width="100%" height="150"><path d="M72 112h56l-7 48H79z" fill="#b5532a"/><path d="M100 114V${40+x}M100 90C60 92 50 66 52 46c30 0 48 18 48 44M100 78c36 0 50-24 48-48-30 2-48 20-48 48" fill="${c}" stroke="${c}" stroke-width="4"/></svg>`;
const pic=c=>'data:image/svg+xml,'+encodeURIComponent(leaf(c).replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"'));
const PLANT=`<!DOCTYPE html><html lang="en"><head><title>Leaf Shop</title><style>body{margin:0;font:16px/1.5 Verdana,sans-serif;color:#1b1b1b}header{display:flex;gap:16px;align-items:center;justify-content:space-between;padding:16px 24px;border-bottom:1px solid #bcd5d6}.t{font-size:22px;font-weight:700}.g{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:28px;padding:24px}.g img{width:100%;height:150px}.p{display:flex;justify-content:space-between;align-items:center;margin-top:8px}button{width:46px;height:46px;border:2px solid #2c7a0a;border-radius:6px;background:#fff;cursor:pointer}button svg{width:22px;height:22px;fill:none;stroke:#2c7a0a;stroke-width:2;display:block;margin:auto}form{display:flex;gap:12px;padding:8px 24px 28px;align-items:center;flex-wrap:wrap}input{min-height:44px;border:2px solid #777;border-radius:6px;padding:0 12px;font:inherit}form button{width:auto;padding:0 18px;font:inherit}</style></head><body><header><div class="t">Leaf Shop</div><div>Basket: <span id="n">0</span></div></header><div class="g">${[['Fern','$12','#2c7a0a','IMG_2093'],['Tall palm','$30','#1f6b3a',''],['Rubber plant','$24','#3f7d16','']].map(p=>`<div><img src="${pic(p[2])}"${p[3]?` alt="${p[3]}"`:''}><div><b>${p[0]}</b></div><div class="p"><span>${p[1]}</span><button class="add" type="button"><svg viewBox="0 0 24 24"><path d="M5 8h14l1 12H4zM9 8a3 3 0 016 0M12 11v6M9 14h6"/></svg></button></div></div>`).join('')}</div><form><span>Get plant tips</span><input type="email"><button type="button">Join</button></form></body></html>`;
const pf=$('#pf');pf.addEventListener('load',()=>{const D=pf.contentDocument;let n=0;D.querySelectorAll('.add').forEach(b=>b.addEventListener('click',()=>{D.getElementById('n').textContent=++n}))});pf.srcdoc=PLANT;
$('#prun').onclick=()=>{pf.contentWindow.__eyesClosed?.();tester(pf.contentWindow);pf.scrollIntoView({block:'center'})};
const bm=$('#bm');bm.setAttribute('href','javascript:'+encodeURIComponent('('+tester+')(window)'));
bm.onclick=e=>{e.preventDefault();tester(window)};
const txt=(t,x,c)=>{const e=document.createElement(t);e.textContent=x;if(c)e.className=c;return e};
$('#chk').onclick=()=>{const o=$('#out'),c=$('#src').value.trim();if(!c)return o.replaceChildren(txt('p','Paste your page’s code first.'));
 const r=tester(null,c),n=r.groups.reduce((a,g)=>a+g.list.length,0);
 if(r.items<3&&!n)return o.replaceChildren(txt('p','We found almost nothing to check. Copy the code from Inspect, not from View source.'));
 const b=txt('button','Copy for my AI helper','btn go');b.style.justifySelf='start';b.onclick=async()=>{try{await navigator.clipboard.writeText(r.brief);b.textContent='Copied. Paste it into your AI'}catch{const t=document.createElement('textarea');t.id='src2';t.rows=7;t.readOnly=true;t.value=r.brief;t.setAttribute('aria-label','Copy this text');t.style.cssText='width:100%;font:inherit;padding:12px';b.replaceWith(t);t.focus();t.select()}};
 o.replaceChildren(txt('h2',n?`${n} ${n===1?'thing':'things'} to fix`:'No faults of the kinds we check'),...(n?[b]:[]),...r.groups.map(g=>{const x=document.createElement('section');x.append(txt('h3',g.title+(g.list.length>1?` (${g.list.length} like this)`:'')),txt('p',g.why),...(g.fix[0]?[txt('pre',g.fix[0])]:[]),txt('pre',g.fix[1],'g'));return x}))};

/* ---------- pages ---------- */
let first=true;
function show(){const r=route();$('.lights')?.classList.remove('lights');halt();speak('');if(r!=='test')pf.contentWindow?.__eyesClosed?.();if(r!=='try'&&mode==='run'){mode='idle';drawTry()}
 for(const x of['try','watch','fix','test','records'])$('#v-'+x).hidden=x!==r;
 $$('nav a').forEach(a=>a.hash==='#'+r?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 if(r==='watch')drawWatch(1);if(r==='records'){drawRec();const b=$('#spans [aria-current]');if(b)$('#spans').scrollTop=b.offsetTop-$('#spans').offsetTop-120}
 if(!first)scrollTo(0,0);first=false}
addEventListener('hashchange',show);drawTry();show();