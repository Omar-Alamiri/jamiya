h=open('old/helpers.js').read();m=open('old/math.js').read()
def sub(s,a,b,n=1):
    assert s.count(a)==n,(s.count(a),a[:90]);return s.replace(a,b)
h=sub(h,"['عضو','عضوان','أعضاء','عضوًا'],['member','members']","['مشترك','مشتركان','مشتركين','مشتركًا'],['participant','participants']")
h=sub(h,"const IC={overview:","const IC={home:'M4 11l8-7 8 7M6 9.5V20h12V9.5M10 20v-6h4v6',circles:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 3v5M12 16v5M3 12h5M16 12h5',money:'M3 7h18v12H3zM3 7l3-3h12l3 3M16 13h2',terms:'M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7',users:'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M17 8v6M14 11h6',chat:'M4 5h16v11H10l-4 4v-4H4zM8 9.5h8M8 12.5h5',mail:'M3 6h18v12H3zM3 7l9 7 9-7',swap:'M7 4v14M3.5 14.5L7 18l3.5-3.5M17 20V6M13.5 9.5L17 6l3.5 3.5',share:'M12 15V4M8 8l4-4 4 4M5 13v7h14v-7',overview:")
h+="""const nD=n=>pl(n,['يوم','يومان','أيام','يومًا'],['day','days']);
const gap=(a,b)=>Math.round((Date.parse(b+'T00:00Z')-Date.parse(a+'T00:00Z'))/864e5);
const digits=s=>String(s||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
/* رقم واتساب يحتاج رمز الدولة: نضيفه حسب عملة الجمعية إذا كُتب الرقم محليًا */
const CC={BHD:['973',8],SAR:['966',9],KWD:['965',8],AED:['971',9],QAR:['974',8],OMR:['968',8],EGP:['20',10],JOD:['962',9]};
const waNum=(p,cur)=>{let s=digits(p).trim();const plus=/^(\\+|00)/.test(s);s=s.replace(/\\D/g,'');if(plus)return s.replace(/^00/,'');const[c,n]=CC[cur]||['',0],z=s.replace(/^0+/,'');return c&&z.length===n?c+z:z};
const ibanOk=s=>{s=digits(s).replace(/\\s/g,'').toUpperCase();if(!/^[A-Z]{2}\\d{2}[A-Z0-9]{10,30}$/.test(s))return false;let r=0;for(const ch of s.slice(4)+s.slice(0,4))r=Number(String(r)+parseInt(ch,36))%97;return r===1};

"""
store=r"""/* ---------- التخزين / store ---------- */
let db=null,dl=null,demo=false,cid=null,dbState='wait',ready=new Set(),slow=false,slowT,soonT=0;
const srv=new Map(),over=new Map(),pend=new Map(),fly=new Set(),live=new Map();
const isDemo=id=>/^demo/.test(id||'');
const get=p=>over.has(p)?over.get(p):srv.get(p);
const list=pre=>{const out=[];for(const k of new Set([...srv.keys(),...over.keys()]))if(k.startsWith(pre+'/')&&!k.slice(pre.length+1).includes('/')){const b=get(k);if(b)out.push({...b,id:k.slice(pre.length+1)})}return out};
const cs=()=>list('circles').filter(c=>isDemo(c.id)===demo&&isD(c.start)&&isD(c.end));
const pm=id=>`circles/${cid}/members/${id}`,ps=id=>`circles/${cid}/shares/${id}`,pp=i=>`circles/${cid}/periods/m${i}`,pc=id=>`contacts/${cid}/list/${id}`;
const soon=()=>{if(!soonT)soonT=setTimeout(()=>{soonT=0;render()},30)};
function put(path,body){
  if(isDemo(path.split('/')[1])){body?srv.set(path,body):srv.delete(path);return}
  over.set(path,body);pend.set(path,body);pump();
}
function pump(){
  for(const[p,b]of pend){if(fly.size>=5)break;if(fly.has(p))continue;pend.delete(p);fly.add(p);
    send(p,b).then(()=>{if(!pend.has(p)){b?srv.set(p,b):srv.delete(p);over.delete(p)}},()=>{pend.delete(p);over.delete(p);render();toast(tr('لم يُحفظ آخر تغيير. تأكد من الاتصال وأعده.','The last change was not saved. Check your connection and redo it.'))}).finally(()=>{fly.delete(p);pump();saveNote()})}
  saveNote();
}
async function send(p,b){const go=()=>b?db.doc(p).set(b):db.doc(p).delete();try{await go()}catch(e){if(e&&e.code==='unavailable'){await new Promise(r=>setTimeout(r,500+Math.random()*900));await go()}else throw e}}
const saveNote=()=>{$('#sv').textContent=demo||!db?'':pend.size+fly.size?tr('جارٍ الحفظ…','Saving…'):''};
function watch(path,ok,lost){
  return db.collection(path).onSnapshot(s=>{
    for(const k of[...srv.keys()])if(k.startsWith(path+'/')&&!isDemo(k.split('/')[1])&&!k.slice(path.length+1).includes('/'))srv.delete(k);
    s.docs.forEach(d=>srv.set(path+'/'+d.id,clone(d.data())));
    if(!s.metadata.fromCache)ok();
    if(!demo)soon();
  },lost);
}
/* كل جمعية مفتوحة تبقى متابَعة، فتعمل لوحة التحكم والتنقل بلا انتظار */
function drop(id){const o=live.get(id);if(!o)return;live.delete(id);o.subs.forEach(u=>u());for(const k of[...srv.keys()])if(k.startsWith(`circles/${id}/`)||k.startsWith(`contacts/${id}/`))srv.delete(k)}
function ensure(id){
  if(!id||isDemo(id)||!db||live.has(id)||miss.get(id)>4)return;const o={ready:new Set(),subs:[]};live.set(id,o);arm();
  const lost=()=>setTimeout(()=>{if(live.get(id)!==o)return;drop(id);if(get('circles/'+id)){miss.set(id,(miss.get(id)||0)+1);dbState='lost'}soon()},1500);
  [[`circles/${id}/members`,'m'],[`circles/${id}/shares`,'s'],[`circles/${id}/periods`,'p'],[`contacts/${id}/list`,'c']].forEach(([p,k])=>o.subs.push(watch(p,()=>{o.ready.add(k);if(o.ready.size===4)calm()},lost)));
}
const isReady=(id=cid)=>isDemo(id)||live.get(id)?.ready.size===4;
let mainLost=false;const miss=new Map();
const calm=()=>{if(ready.has('circles')&&[...live.values()].every(o=>o.ready.size===4)){clearTimeout(slowT);if(!mainLost){slow=false;dbState='on'}}};
function arm(){clearTimeout(slowT);slow=false;slowT=setTimeout(()=>{slow=true;render()},10000)}
async function whenReady(id){ensure(id);for(let i=0;i<120&&!isReady(id);i++)await new Promise(r=>setTimeout(r,100));if(!isReady(id))toast(tr('تعذر فتح البيانات. تأكد من الاتصال.','The data could not be opened. Check your connection.'));return isReady(id)}
function commit(ops,msg){
  const inv=ops.map(([p])=>[p,clone(get(p))]).reverse(),do_=l=>{l.forEach(([p,b])=>put(p,b));render();again()};do_(ops);
  toast(msg,()=>{do_(inv);toast(tr('تم التراجع','Undone'))});
}
function can(){if(demo)return true;if(!db||!isReady()){toast(tr('لحظة، البيانات ما زالت تُفتح','One moment, still opening the data'));return false}return true}

"""
# --- math: postponed payments
m=sub(m,"d=due[m.id];r.pay[m.id]={a,fut:r.date>now,d:g?g.d:null,due:d,rem:Math.max(0,d-a),st:!d&&!a?'none':a>=d?'paid':a>0?'half':r.isLate?'late':'no'}","d=due[m.id],by=g&&isD(g.until)&&g.until>r.date?g.until:r.date,od=by<now;r.pay[m.id]={a,fut:r.date>now,d:g&&a?g.d:null,due:d,by,od,moved:by!==r.date,rem:Math.max(0,d-a),st:!d&&!a?'none':a>=d?'paid':a>0?'half':od?'late':by!==r.date?'wait':'no'}")
m=sub(m,"if(r.isLate){late+=Math.max(0,d-a);owe[m.id]+=Math.max(0,d-a)}","if(od){late+=Math.max(0,d-a);owe[m.id]+=Math.max(0,d-a)}")
m=sub(m,"const mny=x=>nf(x)+' '+cl(M.c.cur);","const mny=(x,m=M)=>nf(x,m)+' '+cl(m.c.cur);")
m=sub(m,"got:g?{a:mi(g.a),d:g.d}:null}})","got:g?{a:mi(g.a),d:g.d}:null,rem:am[i]*n-(g?mi(g.a):0),full:!!g&&mi(g.a)>=am[i]*n}})")
m=sub(m,"done:H.length>0&&H.every(h=>h.got)","done:H.length>0&&H.every(h=>h.full)")
i=m.index("let M=null,sel=null,ui=");j=m.index("/* التوزيع الذي لا")
m=m[:i]+r"""let M=null,sel=null,ui={q:'',mv:'people',rep:'month',rp:null,rm:'',more:10,sent:new Set()};
function model(id){
  const c=get('circles/'+id);if(!c||!isD(c.start)||!isD(c.end))return null;const per={};list(`circles/${id}/periods`).forEach(d=>per[+d.id.slice(1)]=d);
  return Object.assign(calc(c,list(`circles/${id}/members`).sort((a,b)=>(a.at||0)-(b.at||0)),list(`circles/${id}/shares`),per),{id});
}
function build(){M=cid&&isReady()?model(cid):null;if(M&&(sel==null||sel>=M.n))sel=M.cur}
/* قادمة، حالية، أو منتهية: تنتهي بعد شهر من آخر دفعة حتى لا تختفي وفيها متأخرات */
const stage=c=>c.start>today()?'next':addM(c.start,Math.max(1,count(c.start,c.end)))<=today()?'past':'now';
"""+m[j:]
k=m.index("function checks(){")
m=m[:k]+r"""function checks(){
  const o=[],S=M.shares.length,un=M.shares.filter(s=>s.p==null).length,vac=M.shares.filter(s=>!s.H.length);if(!M.mem.length)return o;
  if(vac.length)o.push({t:tr(`سهم بلا صاحب${vac[0].p!=null?' في '+mon(M.R[vac[0].p].date):''}، فلا أحد يدفع عنه.`,`A share${vac[0].p!=null?' for '+mon(M.R[vac[0].p].date):''} has no holder, so nobody pays for it.`),a:'sedit',i:vac[0].id,l:tr('حدد صاحبه','Set holder')});
  if(S>M.n)o.push({t:tr(`الأسهم ${S} والمدة ${nM(M.n)}. كل سهم يحتاج شهرًا يستلم فيه.`,`There are ${nS(S)} but only ${nM(M.n)}. Each share needs its own month.`),a:'fit',l:tr(`اجعل المدة ${nM(S)}`,`Make it ${nM(S)}`)});
  else if(S<M.n)o.push({t:tr(`المدة ${nM(M.n)} والأسهم ${S}. أضف ${nS(M.n-S)}، أو قصّر المدة.`,`The circle runs ${nM(M.n)} with ${nS(S)}. Add ${nS(M.n-S)}, or shorten it.`),a:'fit',l:tr(`اجعل المدة ${nM(S)}`,`Make it ${nM(S)}`)});
  else if(un)o.push({t:tr(`أسهم بلا شهر استلام: ${un}.`,`Shares with no payout month: ${un}.`),a:'draw',l:tr('وزّعها بالقرعة','Draw months')});
  const w=M.R.reduce((a,r)=>r.plan<a.plan?r:a,M.R[0]);
  if(S===M.n&&!un&&w.plan<0)o.push({t:tr(`حتى لو دفع الجميع في موعدهم، سينقص الصندوق ${mny(-w.plan)} في ${mon(w.date)}.`,`Even if everyone pays on time, the fund falls ${mny(-w.plan)} short in ${mon(w.date)}.`),a:'draw',l:tr('أعد التوزيع','Redistribute')});
  return o;
}

"""
open('core.js','w').write(h+store+m+open('old/ring.js').read())
