import http from 'http';import fs from 'fs';
export const DB=new Map();export const log={denied:0};
// JS twin of firestore.rules, used only to drive the page in tests
const role=a=>a&&DB.get('users/'+a.uid)?.role,own=a=>!!a&&DB.get('meta/owner')?.uid===a.uid,mem=a=>!!a&&a.v===true&&!!role(a)&&role(a)!=='blocked',isO=(a,o)=>!!o&&(own(a)||mem(a))&&(o.owner===a.uid||own(a)&&!o.owner),owns=(a,c)=>isO(a,DB.get('circles/'+c)),open=c=>!!c&&!('st'in c);
const only=(o,k)=>Object.keys(o).every(x=>k.includes(x)),diff=(a,b)=>[...new Set([...Object.keys(a),...Object.keys(b)])].filter(k=>JSON.stringify(a[k])!==JSON.stringify(b[k]));
export const state={open:false};
export function allow(op,p,a,b,w,ov=new Map([[p,b]])){ if(state.open)return true;const s=p.split('/'),old=DB.get(p),aft=x=>ov.has(x)?ov.get(x):DB.get(x);
 if(s[0]==='names'){if(op==='get')return !!a;if(own(a))return true;return op==='write'&&!old&&!!b&&!!a&&only(b,['uid'])&&b.uid===a.uid&&aft('users/'+a.uid)?.key===s[1]}
 if(p==='meta/owner')return op==='get'?!!a:op==='write'&&!old&&!!a&&b?.uid===a.uid&&only(b,['uid','at']);
 if(s[0]==='users'){if(op==='list')return own(a);if(op==='get')return !!a&&(s[1]===a.uid||own(a));if(!b)return own(a)&&s[1]!==a.uid;
  if(!old)return !!a&&s[1]===a.uid&&only(b,['name','key','email','role','verified','terms','at'])&&b.role==='editor'&&Math.abs(b.at-Date.now())<6e5&&b.terms===2&&b.email===a.email&&b.verified===a.v&&(b.name===''&&b.key===''||typeof b.name==='string'&&b.name.length>0&&b.name.length<=40&&typeof b.key==='string'&&b.key.length>0&&aft('names/'+b.key)?.uid===a.uid);
  const d=diff(old,b);return !!a&&s[1]===a.uid&&only(Object.fromEntries(d.map(k=>[k,1])),['verified','terms'])&&b.verified===a.v&&(b.terms??2)===2||own(a)&&s[1]!==a.uid&&d.every(k=>k==='role')&&['editor','blocked'].includes(b.role)}
 if(p==='meta/admin')return own(a)&&(op==='get'||!!b&&only(b,['seen']));
 if(p==='meta/count'){if(op==='get')return own(a)||mem(a);if(op!=='write'||!b||!only(b,['n','last']))return false;if(old&&b.n===old.n+1&&b.last&&!DB.get('circles/'+b.last)&&aft('circles/'+b.last)?.no===b.n&&isO(a,aft('circles/'+b.last)))return true;return own(a)&&Number.isInteger(b.n)&&(!old||b.n>=old.n)}
 if(s[0]==='circles'&&op==='list'&&s.length===1)return own(a)||mem(a)&&w?.f==='owner'&&w.v===a.uid;
 if(s[0]==='circles'&&s.length===2){if(op==='get')return own(a)||isO(a,old);if(!b)return false;
  if(!old){const n=aft('meta/count');return open(b)&&(own(a)||mem(a))&&b.owner===a.uid&&!!n&&n.last===s[1]&&n.n===b.no&&DB.get('meta/count')?.n===b.no-1}
  const d=diff(old,b),so=d.every(k=>k==='st'||k==='stAt');if(own(a)&&(so||!('no'in old)&&d.every(k=>k==='no')))return true;if(!isO(a,old)||d.includes('no')||d.includes('owner'))return false;return open(old)?open(b)||b.st==='del'&&so:old.st==='del'&&open(b)&&so}
 if(s[0]==='circles'&&s.length>2||s[0]==='contacts')return op==='write'?owns(a,s[1])&&open(DB.get('circles/'+s[1])):s[0]==='circles'&&own(a)||owns(a,s[1]);return false}
export const server=http.createServer((q,r)=>{if(q.method==='POST'){let t='';q.on('data',d=>t+=d);q.on('end',()=>{const{op,p,a,b,m,w}=JSON.parse(t);if(op==='batch'){const ov=new Map(b.map(([k,v,m])=>[k,m?{...DB.get(k),...v}:v]));if(![...ov].every(([k,v])=>allow('write',k,a,v,null,ov))){log.denied++;r.writeHead(403);return r.end()}for(const[k,v]of ov)v?DB.set(k,v):DB.delete(k);return r.end('{}')}const nb=m?{...DB.get(p),...b}:b;if(!allow(op,p,a,nb,w)){log.denied++;r.writeHead(403);return r.end()}
  let o={};if(op==='get')o=DB.get(p)??null;else if(op==='list')o=[...DB].filter(([k])=>k.startsWith(p+'/')&&!k.slice(p.length+1).includes('/')).filter(([k,v])=>!w||v[w.f]===w.v).map(([k,v])=>[k.slice(p.length+1),v]);else nb?DB.set(p,nb):DB.delete(p);r.end(JSON.stringify(o))});return}
 r.setHeader('content-type','text/html; charset=utf-8');r.end(fs.readFileSync('test.html'))}).listen(8090);
export const mock=`(()=>{let AU;const go=()=>{const F=window.FB,ia=F.initializeAuth;F.initializeAuth=(...x)=>AU=ia(...x);
const call=async(op,p,b,m,w)=>{const u=AU.currentUser,r=await fetch('/fs',{method:'POST',body:JSON.stringify({op,p,b,m,w,a:u&&{uid:u.uid,email:u.email,v:u.emailVerified}})});if(r.status===403)throw Object.assign(new Error('denied'),{code:'permission-denied'});return r.json()};
const S=(id,v)=>({id,exists:()=>v!=null,data:()=>v??undefined,metadata:{fromCache:false}}),Q=l=>({docs:l.map(([i,v])=>S(i,v)),metadata:{fromCache:false}});
Object.assign(F,{initializeFirestore:()=>({}),doc:(f,p)=>{if(p.split('/').length%2)throw Error('bad doc '+p);return{p}},collection:(f,p)=>{if(!(p.split('/').length%2))throw Error('bad col '+p);return{p,c:1}},getDoc:async r=>S(r.p.split('/').pop(),await call('get',r.p)),writeBatch:()=>{const l=[];return{set:(r,b)=>l.push([r.p,b]),update:(r,b)=>l.push([r.p,b,1]),delete:r=>l.push([r.p,null]),commit:()=>call('batch','',l)}},query:(c,w)=>({...c,w}),where:(f,o,v)=>({f,v}),getDocs:async r=>Q(await call('list',r.p,null,false,r.w)),setDoc:(r,b)=>call('write',r.p,b),updateDoc:(r,b)=>call('write',r.p,b,true),deleteDoc:r=>call('write',r.p,null),
onSnapshot:(r,o,n,e)=>{if(typeof o==='function'){e=n;n=o}let on=1,last;const t=async()=>{if(!on)return;try{const v=await call(r.c?'list':'get',r.p,null,false,r.w),j=JSON.stringify(v);if(on&&j!==last){last=j;n(r.c?Q(v):S(r.p.split('/').pop(),v))}}catch(x){if(on&&x.code){on=0;e&&e(x);return}}setTimeout(t,60)};t();return()=>{on=0}}})};
let v;Object.defineProperty(window,'FB',{configurable:true,get:()=>v,set:x=>{v=x;go()}})})()`;
