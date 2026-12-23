/* The mug shop as a screen reader meets it: a list of things, and what is said when a key is pressed.
   Visitors, the AI shopper and the saved runs all use this one file. */
export const cap1=s=>s[0].toUpperCase()+s.slice(1);

/* ---------- the shop, as a list of things a screen reader reaches ---------- */
export const fresh=()=>({page:'mug',color:'white',size:'small',basket:null,saved:false,at:-1,done:null});
export function items(v,s){
 const b=v==='broken',n=(good,bad='')=>b?bad:good,L=[];
 const add=(id,role,name,x={})=>L.push({id,role,name,...x});
 add('logo','link',n('Corner Cup, home','logo-final-2, image'));
 add('bk','link',n(`Basket, ${s.basket?'1 item':'empty'}`));
 if(s.page==='mug'){
  add('title',n('heading','text'),'Stoneware mug');
  add('pic','image',n('Round mug with a wide handle','IMG_4471'));
  add('price','text','$18');add('cl','text','Color');
  ['white','red','blue'].forEach((c,i)=>add('c-'+c,'radio',n(cap1(c)),{on:s.color===c,pos:i+1,of:3}));
  add('sl','text','Size');
  ['small','large'].forEach((c,i)=>add('s-'+c,'radio',cap1(c),{on:s.size===c,pos:i+1,of:2}));
  add('save','button',n('Save for later'));add('add','button',n('Add to basket'));
  if(s.basket)add('go','button',n('Go to basket'));
 }else{
  add('title',n('heading','text'),'Your basket');
  if(s.basket){add('line','text',n(`Stoneware mug, ${s.basket.color}, ${s.basket.size}, $18`,`Stoneware mug, ${s.basket.size}, $18`));add('pay','text','Pay when you pick it up');add('rm','button',n('Remove mug'));add('place','button',n('Place order'))}
  else{add('line','text','Your basket is empty');add('back','link','Back to the shop')}
 }
 return L}
export const say=i=>!i?'':i.role==='text'?i.name:[i.name,i.role==='heading'?'heading':i.role==='radio'?`radio button, ${i.on?'selected':'not selected'}, ${i.pos} of ${i.of}`:i.role].filter(Boolean).join(', ');
const isCtl=i=>['link','button','radio'].includes(i.role);
export function press(v,s,k){
 const L=items(v,s),go=(test,from,d)=>{for(let j=from;j>=0&&j<L.length;j+=d)if(test(L[j])){s.at=j;return say(L[j])}return null},any=()=>true;
 if(k==='next')return go(any,s.at+1,1)||'End of page';
 if(k==='prev')return go(any,s.at-1,-1)||'Top of page';
 if(k==='tab')return go(isCtl,s.at+1,1)||'End of page';
 if(k==='stab')return go(isCtl,s.at-1,-1)||'Top of page';
 if(k==='h')return go(i=>i.role==='heading',s.at+1,1)||'No more headings';
 const i=L[s.at],b=v==='broken';if(!i||!isCtl(i))return b?'':'Nothing to press here';
 const open=p=>{s.page=p;s.at=-1;return b?'Page loaded':p==='mug'?'Stoneware mug, page loaded':'Your basket, page loaded'};
 const[a,c]=i.id.split('-');
 if(a==='c'){s.color=c;return say(items(v,s)[s.at])}
 if(a==='s'){s.size=c;return say(items(v,s)[s.at])}
 if(i.id==='save'){s.saved=!s.saved;return b?'':s.saved?'Saved for later':'Removed from saved'}
 if(i.id==='add'){s.basket={color:s.color,size:s.size};return b?'':`Added to basket: ${s.color} mug, ${s.size}`}
 if(i.id==='bk'||i.id==='go')return open('basket');
 if(i.id==='logo'||i.id==='back')return open('mug');
 if(i.id==='rm'){s.basket=null;s.at=-1;return b?'':'Mug removed. Your basket is empty'}
 if(i.id==='place'){s.done=s.basket;return 'Order placed'}
}

/* ---------- the keys the AI can use, on top of the ones above ---------- */
const KEYS={next:'next',up:'prev',tab:'tab',shift_tab:'stab',heading:'h',enter:'enter'};
export const AI_KEYS=['find','next','up','down','tab','shift_tab','heading','enter'];
export function act(v,s,k,q){
 if(k==='down'){const o=[];for(let i=0;i<8;i++){const w=press(v,s,'next');o.push(w);if(w==='End of page')break}return o.join(' | ')}
 if(k==='find'){
  const t=String(q||'').trim();if(!t)return 'Type the words to find.';
  const L=items(v,s),h=L.map((x,i)=>[say(x).toLowerCase(),i]).filter(x=>x[0].includes(t.toLowerCase())).map(x=>x[1]);
  if(!h.length)return `"${t}" not found on this page`;
  const to=h.find(i=>i>s.at)??h[0];s.at=to;return `${say(L[to])} (match ${h.indexOf(to)+1} of ${h.length})`}
 return Object.hasOwn(KEYS,k)?press(v,s,KEYS[k])||'(silence)':'Unknown key'}

/* What was wrong with an answer, if anything. `before` is what was heard one step earlier.
   Pressing plain text is the shopper's own slip, so it is not counted against the shop. */
export function fault(heard,before=''){
 if(heard==='(silence)')return /(^|, )(button|link)(,|$)/.test(before.split(' | ').pop().replace(/ \(match .*\)$/,''))?'Silence':'';
 if(/not found on this page$/.test(heard))return 'Not found';
 return heard.split(' | ').some(x=>/^(button|link|radio button)(,|$)/.test(x.replace(/ \(match .*\)$/,'')))?'No name':''}
export const isRight=s=>!!s.done&&s.done.color==='blue'&&s.done.size==='large';
