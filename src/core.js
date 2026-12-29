/* ---------- أدوات عامة / helpers ---------- */
const $=s=>document.querySelector(s),root=document.documentElement;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const LS={get(k){try{return localStorage.getItem('jm-'+k)}catch(e){return null}},set(k,v){try{v==null?localStorage.removeItem('jm-'+k):localStorage.setItem('jm-'+k,v)}catch(e){}}};
let L=LS.get('lang')==='en'?'en':'ar',mode=LS.get('mode')||'auto';
const tr=(a,e)=>L==='ar'?a:e,cm=()=>tr('، ',', ');
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const clone=o=>o==null?null:JSON.parse(JSON.stringify(o));
const P2=n=>String(n).padStart(2,'0');
const today=()=>{const d=new Date();return d.getFullYear()+'-'+P2(d.getMonth()+1)+'-'+P2(d.getDate())};
const isD=s=>/^\d{4}-\d\d-\d\d$/.test(s||'');
const addM=(iso,i)=>{const[y,m,d]=iso.split('-').map(Number),t=y*12+m-1+i,Y=Math.floor(t/12),K=t%12;return Y+'-'+P2(K+1)+'-'+P2(Math.min(d,new Date(Y,K+1,0).getDate()))};
const count=(s,e)=>{let n=0;while(n<120&&addM(s,n)<=e)n++;return n};
const MN=[['يناير','January'],['فبراير','February'],['مارس','March'],['أبريل','April'],['مايو','May'],['يونيو','June'],['يوليو','July'],['أغسطس','August'],['سبتمبر','September'],['أكتوبر','October'],['نوفمبر','November'],['ديسمبر','December']];
const mn=iso=>MN[+iso.slice(5,7)-1][L==='ar'?0:1];
const mon=iso=>mn(iso)+' '+iso.slice(0,4);
const mshort=iso=>L==='ar'?mn(iso):mn(iso).slice(0,3);
const fd=iso=>isD(iso)?iso.split('-').reverse().join('/'):'';
const pl=(n,a,e)=>{if(L==='en')return n+' '+(n===1?e[0]:e[1]);if(n===1)return a[0]+' واحد';if(n===2)return a[1];const r=n%100;return n+' '+(Number.isInteger(n)&&r>=3&&r<=10?a[2]:Number.isInteger(n)&&r>=11?a[3]:a[0])};
const nM=n=>pl(n,['شهر','شهران','أشهر','شهرًا'],['month','months']),nS=n=>pl(n,['سهم','سهمان','أسهم','سهمًا'],['share','shares']),nP=n=>pl(n,['مشترك','مشتركان','مشتركين','مشتركًا'],['participant','participants']);
const frac=f=>{f=Math.round(f*100)/100;const w=Math.floor(f),r=Math.round((f-w)*100),q={50:'½',25:'¼',75:'¾',33:'⅓',67:'⅔'}[r];return r===0?String(w):q?(w||'')+q:f.toFixed(2).replace(/0$/,'')};
const CUR={BHD:['د.ب',3,'دينار بحريني','Bahraini dinar'],SAR:['ر.س',2,'ريال سعودي','Saudi riyal'],KWD:['د.ك',3,'دينار كويتي','Kuwaiti dinar'],AED:['د.إ',2,'درهم إماراتي','UAE dirham'],QAR:['ر.ق',2,'ريال قطري','Qatari riyal'],OMR:['ر.ع',3,'ريال عماني','Omani rial'],EGP:['ج.م',2,'جنيه مصري','Egyptian pound'],JOD:['د.أ',3,'دينار أردني','Jordanian dinar'],USD:['$',2,'دولار أمريكي','US dollar']};
const cfull=c=>L==='ar'?'ال'+(CUR[c]||CUR.BHD)[2].replace(' ',' ال'):(CUR[c]||CUR.BHD)[3];
const cl=c=>L==='ar'?(CUR[c]||CUR.BHD)[0]:(CUR[c]?c:'BHD');
const IC={home:'M4 11l8-7 8 7M6 9.5V20h12V9.5M10 20v-6h4v6',circles:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 3v5M12 16v5M3 12h5M16 12h5',money:'M3 7h18v12H3zM3 7l3-3h12l3 3M16 13h2',terms:'M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7',users:'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M17 8v6M14 11h6',chat:'M4 5h16v11H10l-4 4v-4H4zM8 9.5h8M8 12.5h5',mail:'M3 6h18v12H3zM3 7l9 7 9-7',swap:'M7 4v14M3.5 14.5L7 18l3.5-3.5M17 20V6M13.5 9.5L17 6l3.5 3.5',share:'M12 15V4M8 8l4-4 4 4M5 13v7h14v-7',overview:'M12 3a9 9 0 1 0 9 9M12 3v5M12 3a9 9 0 0 1 9 9h-5',members:'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.5a3.3 3.3 0 0 1 0 6.3M18 14.4c2.1.8 3.5 2.8 3.5 5.6',shares:'M12 3v9l7.8 4.5M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18z',payments:'M3 7h18v12H3zM3 7l3-3h12l3 3M16 13h2',balance:'M5 3h14v18H5zM9 8h6M9 12h6M9 16h3',reports:'M7 8V3h10v5M7 17H3V8h18v9h-4M7 13h10v8H7z',setup:'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4',menu:'M4 7h16M4 12h16M4 17h16',plus:'M12 5v14M5 12h14',edit:'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3',trash:'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5',check:'M5 13l4.5 4.5L19 7',x:'M6 6l12 12M18 6L6 18',clock:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',dice:'M4 4h16v16H4zM8.5 8.5h.01M15.5 15.5h.01M12 12h.01M15.5 8.5h.01M8.5 15.5h.01',down:'M12 4v11M7 11l5 5 5-5M4 20h16',img:'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 5M15.5 9h.01',copy:'M9 9h11v11H9zM5 15H4V4h11v1',all:'M9 4L7 20M17 4l-2 16M4 9h17M3 15h17',eye:'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',noeye:'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM4 3.5l16 17',undo:'M4 8h10a6 6 0 0 1 0 12H8M4 8l4-4M4 8l4 4',pause:'M9 5v14M15 5v14',sun:'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5',moon:'M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z',phone:'M7 2h10v20H7zM11 18.5h2',prev:'M14 6l-6 6 6 6',next:'M10 6l6 6-6 6',print:'M7 8V3h10v5M7 17H3V8h18v9h-4M7 13h10v8H7z'};
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n]}"/></svg>`;

const nD=n=>pl(n,['يوم','يومان','أيام','يومًا'],['day','days']);
const gap=(a,b)=>Math.round((Date.parse(b+'T00:00Z')-Date.parse(a+'T00:00Z'))/864e5);
const digits=s=>String(s||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
/* رقم واتساب يحتاج رمز الدولة: نضيفه حسب عملة الجمعية إذا كُتب الرقم محليًا */
const CC={BHD:['973',8],SAR:['966',9],KWD:['965',8],AED:['971',9],QAR:['974',8],OMR:['968',8],EGP:['20',10],JOD:['962',9]};
const waNum=(p,cur)=>{let s=digits(p).trim();const plus=/^(\+|00)/.test(s);s=s.replace(/\D/g,'');if(plus)return s.replace(/^00/,'');const[c,n]=CC[cur]||['',0],z=s.replace(/^0+/,'');return c&&z.length===n?c+z:z};
const ibanOk=s=>{s=digits(s).replace(/\s/g,'').toUpperCase();if(!/^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(s))return false;let r=0;for(const ch of s.slice(4)+s.slice(0,4))r=Number(String(r)+parseInt(ch,36))%97;return r===1};

/* ---------- التخزين / store ---------- */
let db=null,dl=null,demo=false,cid=null,dbState='wait',ready=new Set(),slow=false,slowT,soonT=0;
const srv=new Map(),over=new Map(),pend=new Map(),fly=new Set(),live=new Map();
const isDemo=id=>/^demo/.test(id||'');
const get=p=>over.has(p)?over.get(p):srv.get(p);
const list=pre=>{const out=[];for(const k of new Set([...srv.keys(),...over.keys()]))if(k.startsWith(pre+'/')&&!k.slice(pre.length+1).includes('/')){const b=get(k);if(b)out.push({...b,id:k.slice(pre.length+1)})}return out};
/* st على وثيقة الجمعية: stop أوقفها المدير، cancel ألغاها المدير، del حذفها صاحبها. لا تُحذف البيانات في أي حالة */
const allc=()=>list('circles').filter(c=>isDemo(c.id)===demo&&isD(c.start)&&isD(c.end));
const mine=c=>!admin()||!c.owner||c.owner===U.uid;
const cs=()=>allc().filter(c=>mine(c)&&c.st!=='del');
/* المدير في جمعية غيره: مشاهدة فقط */
const vo=()=>{const c=cid&&get('circles/'+cid);return!!c&&!mine(c)};
const vis=id=>(admin()?allc():cs()).some(c=>c.id===id);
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
/* أين يحوّل المشتركون: في البيانات الخاصة، لأن وثيقة الجمعية تصل إلى المدير */
const PAY=id=>`contacts/${id}/list/_pay`,splitPay=({toBen,toIban,...c})=>[c,toBen||toIban?{toBen:toBen||'',toIban:toIban||''}:null];
/* كل جمعية مفتوحة تبقى متابَعة، فتعمل لوحة التحكم والتنقل بلا انتظار */
function drop(id){const o=live.get(id);if(!o)return;live.delete(id);o.subs.forEach(u=>u());for(const k of[...srv.keys()])if(k.startsWith(`circles/${id}/`)||k.startsWith(`contacts/${id}/`))srv.delete(k)}
function ensure(id){
  if(!id||isDemo(id)||!db||live.has(id)||miss.get(id)>4)return;const c0=get('circles/'+id),own=!c0||mine(c0),o={ready:new Set(),subs:[],n:own?4:3};live.set(id,o);arm();
  const lost=()=>setTimeout(()=>{if(live.get(id)!==o)return;drop(id);if(get('circles/'+id)){miss.set(id,(miss.get(id)||0)+1);dbState='lost'}soon()},1500);
  [[`circles/${id}/members`,'m'],[`circles/${id}/shares`,'s'],[`circles/${id}/periods`,'p'],...(own?[[`contacts/${id}/list`,'c']]:[])].forEach(([p,k])=>o.subs.push(watch(p,()=>{o.ready.add(k);if(o.ready.size===o.n)calm()},lost)));
}
const isReady=(id=cid)=>isDemo(id)||(o=>!!o&&o.ready.size===o.n)(live.get(id));
let mainLost=false;const miss=new Map();
const calm=()=>{if(ready.has('circles')&&[...live.values()].every(o=>o.ready.size===o.n)){clearTimeout(slowT);if(!mainLost){slow=false;dbState='on'}}};
function arm(){clearTimeout(slowT);slow=false;slowT=setTimeout(()=>{slow=true;render()},10000)}
async function whenReady(id){ensure(id);for(let i=0;i<120&&!isReady(id);i++)await new Promise(r=>setTimeout(r,100));if(!isReady(id))toast(tr('تعذر فتح البيانات. تأكد من الاتصال.','The data could not be opened. Check your connection.'));return isReady(id)}
function commit(ops,msg){
  const inv=ops.map(([p])=>[p,clone(get(p))]).reverse(),do_=l=>{l.forEach(([p,b])=>put(p,b));render();again()};do_(ops);
  toast(msg,()=>{do_(inv);toast(tr('تم التراجع','Undone'))});
}
function can(){if(demo)return true;if(!db||!isReady()){toast(tr('لحظة، البيانات ما زالت تُفتح','One moment, still opening the data'));return false}if(vo()){toast(tr('جمعيات الأعضاء للمشاهدة فقط.','Other people’s circles are view only.'));return false}if(get('circles/'+cid)?.st){toast(admin()?tr('الجمعية متوقفة. أرجعها أولًا لتعدّل عليها.','This circle is stopped. Restore it first to make changes.'):tr('هذه الجمعية متوقفة، وتستطيع مشاهدتها فقط.','This circle is stopped. You can only view it.'));return false}return true}

/* ---------- الحسابات / the maths, in whole minor units ---------- */
const split=(amt,ws)=>{const S=ws.reduce((a,b)=>a+b,0);if(!S)return ws.map(()=>0);const raw=ws.map(w=>amt*w/S),out=raw.map(x=>Math.floor(x+1e-9));let rest=amt-out.reduce((a,b)=>a+b,0);raw.map((x,i)=>[x-out[i],i]).sort((a,b)=>b[0]-a[0]||a[1]-b[1]).forEach(([,i])=>{if(rest>0){out[i]++;rest--}});return out};
function calc(c,mem,sh,per){
  const dec=(CUR[c.cur]||CUR.BHD)[1],U=10**dec,V=Math.round(c.value*U),n=Math.max(1,count(c.start,c.end)),now=today();
  const mi=x=>Math.round((+x||0)*U),ids=new Set(mem.map(m=>m.id)),due={},cnt={},recv={},gotT={};mem.forEach(m=>{due[m.id]=0;cnt[m.id]=0;recv[m.id]=[];gotT[m.id]=0});
  const R=Array.from({length:n},(_,i)=>({i,date:addM(c.start,i),pay:{},shares:[],exp:0,col:0,out:0,planOut:0}));
  const shares=sh.map(s=>{
    const hs=(s.holders||[]).filter(h=>ids.has(h.m)),am=split(V,hs.map(h=>h.w)),p=Number.isInteger(s.period)&&s.period<n?s.period:null;
    const H=hs.map((h,i)=>{const g=s.got&&s.got[h.m];return{m:h.m,a:am[i],f:V?am[i]/V:0,tot:am[i]*n,got:g?{a:mi(g.a),d:g.d}:null,rem:am[i]*n-(g?mi(g.a):0),full:!!g&&mi(g.a)>=am[i]*n}});
    const o={id:s.id,no:s.no,p,own:s.date||null,date:p==null?null:s.date||R[p].date,H,total:H.length?V*n:0,done:H.length>0&&H.every(h=>h.full),any:H.some(h=>h.got)};
    H.forEach(h=>{due[h.m]+=h.a;cnt[h.m]+=h.f;recv[h.m].push({s:o,h});if(h.got)gotT[h.m]+=h.got.a});if(p!=null)R[p].shares.push(o);return o;
  }).sort((a,b)=>(a.p??999)-(b.p??999)||a.no-b.no);
  const all=mem.reduce((s,m)=>s+due[m.id],0),paidT={},owe={};let bal=0,plan=0,late=0;mem.forEach(m=>{paidT[m.id]=0;owe[m.id]=0});
  R.forEach(r=>{
    const src=(per[r.i]&&per[r.i].pay)||{};r.exp=all;r.isLate=r.date<now;r.paidN=0;r.totN=0;
    mem.forEach(m=>{const g=src[m.id],a=g?mi(g.a):0,d=due[m.id],by=g&&isD(g.until)&&g.until>r.date?g.until:r.date,od=by<now;r.pay[m.id]={a,fut:r.date>now,d:g&&a?g.d:null,due:d,by,od,moved:by!==r.date,rem:Math.max(0,d-a),st:!d&&!a?'none':a>=d?'paid':a>0?'half':od?'late':by!==r.date?'wait':'no'};r.col+=a;paidT[m.id]+=a;if(d){r.totN++;if(a>=d)r.paidN++}if(od){late+=Math.max(0,d-a);owe[m.id]+=Math.max(0,d-a)}});
    r.shares.forEach(s=>s.H.forEach(h=>{r.planOut+=h.tot;if(h.got)r.out+=h.got.a}));
    r.open=bal;bal+=r.col-r.out;r.close=bal;plan+=r.exp-r.planOut;r.plan=plan;r.rem=Math.max(0,r.exp-r.col);
  });
  /* مبالغ سُلّمت لسهم بلا شهر تُحسب في الصندوق الحالي */
  shares.filter(s=>s.p==null).forEach(s=>s.H.forEach(h=>{if(h.got)bal-=h.got.a}));
  let cur=0;R.forEach(r=>{if(r.date<=now)cur=r.i});
  const fr=[V,...Object.values(due),...R.flatMap(r=>[r.col,r.out,...Object.values(r.pay).map(p=>p.a)])].some(x=>x%U);
  return{c,dec,U,V,n,R,mem,shares,due,cnt,recv,gotT,paidT,owe,all,bal,late,cur,fr,name:Object.fromEntries(mem.map(m=>[m.id,m.name])),started:c.start<=now};
}
/* مبالغ جمعية غيرك تظهر نجومًا حتى يضغط المدير «أظهر المبالغ»، وترجع مخفية عند الخروج منها */
const hid=m=>!!m&&!!m.c&&!mine(m.c)&&ui.eye!==m.id;
const nf=(x,M_=M)=>{if(hid(M_))return'****';const s=(Math.abs(x)/M_.U).toLocaleString('en-US',{minimumFractionDigits:M_.fr?M_.dec:0,maximumFractionDigits:M_.fr?M_.dec:0});return x<0?'\u200e-'+s:s};
const mny=(x,m=M)=>nf(x,m)+' '+cl(m.c.cur);
let M=null,sel=null,ui={q:'',mv:'people',rep:'month',rp:null,rm:'',more:10,eye:null,from:'circles',sent:new Set()};
function model(id){
  const c=get('circles/'+id);if(!c||!isD(c.start)||!isD(c.end))return null;const per={};list(`circles/${id}/periods`).forEach(d=>per[+d.id.slice(1)]=d);
  const to=get(PAY(id));return Object.assign(calc(to?{...c,toBen:to.toBen,toIban:to.toIban}:c,list(`circles/${id}/members`).sort((a,b)=>(a.at||0)-(b.at||0)),list(`circles/${id}/shares`),per),{id});
}
function build(){M=cid&&isReady()?model(cid):null;if(M&&(sel==null||sel>=M.n))sel=M.cur}
/* قادمة، حالية، أو منتهية: تنتهي بعد شهر من آخر دفعة حتى لا تختفي وفيها متأخرات */
const stt=c=>c.st==='del'||c.st==='cancel'?'cancel':c.st==='stop'?'stop':stage(c);
const stage=c=>c.start>today()?'next':addM(c.start,Math.max(1,count(c.start,c.end)))<=today()?'past':'now';
/* التوزيع الذي لا يُدخل الصندوق في عجز: عدد المستلمين كل شهر */
const slots=(S,n)=>{const o=[];for(let i=0;i<n;i++)for(let k=Math.floor(S*(i+1)/n)-Math.floor(S*i/n);k>0;k--)o.push(i);return o};
function checks(){
  const o=[],S=M.shares.length,un=M.shares.filter(s=>s.p==null).length,vac=M.shares.filter(s=>!s.H.length);if(!M.mem.length)return o;
  if(vac.length)o.push({t:tr(`سهم بلا صاحب${vac[0].p!=null?' في '+mon(M.R[vac[0].p].date):''}، فلا أحد يدفع عنه.`,`A share${vac[0].p!=null?' for '+mon(M.R[vac[0].p].date):''} has no holder, so nobody pays for it.`),a:'sedit',i:vac[0].id,l:tr('حدد صاحبه','Set holder')});
  if(S>M.n)o.push({t:tr(`الأسهم ${S} والمدة ${nM(M.n)}. كل سهم يحتاج شهرًا يستلم فيه.`,`There are ${nS(S)} but only ${nM(M.n)}. Each share needs its own month.`),a:'fit',l:tr(`اجعل المدة ${nM(S)}`,`Make it ${nM(S)}`)});
  else if(S<M.n)o.push({t:tr(`المدة ${nM(M.n)} والأسهم ${S}. أضف ${nS(M.n-S)}، أو قصّر المدة.`,`The circle runs ${nM(M.n)} with ${nS(S)}. Add ${nS(M.n-S)}, or shorten it.`),a:'fit',l:tr(`اجعل المدة ${nM(S)}`,`Make it ${nM(S)}`)});
  else if(un)o.push({t:tr(`أسهم بلا شهر استلام: ${un}.`,`Shares with no payout month: ${un}.`),a:'draw',l:tr('وزّعها بالقرعة','Draw months')});
  const w=M.R.reduce((a,r)=>r.plan<a.plan?r:a,M.R[0]);
  if(S===M.n&&!un&&w.plan<0)o.push({t:tr(`حتى لو دفع الجميع في موعدهم، سينقص الصندوق ${mny(-w.plan)} في ${mon(w.date)}.`,`Even if everyone pays on time, the fund falls ${mny(-w.plan)} short in ${mon(w.date)}.`),a:'draw',l:tr('أعد التوزيع','Redistribute')});
  return o;
}

/* ---------- الحلقة / the ring of months ---------- */
function ring(n,fill,opt={}){
  const pt=(r,a)=>[200+r*Math.sin(a),200-r*Math.cos(a)].map(v=>v.toFixed(2)).join(' '),arc=(r1,r2,a,b)=>{const g=b-a>Math.PI?1:0;return`M${pt(r1,a)}A${r1} ${r1} 0 ${g} 1 ${pt(r1,b)}L${pt(r2,b)}A${r2} ${r2} 0 ${g} 0 ${pt(r2,a)}Z`};
  let s='';const T=Math.PI*2,gap=n>1?Math.min(.035,T/n*.12):.0001;
  for(let i=0;i<n;i++){const a=T*i/n+gap/2,b=T*(i+1)/n-gap/2,f=fill(i),m=(a+b)/2,big=f.on?6:0;
    s+=`<g ${opt.click?`class="sgm" role="button" tabindex="0" data-a="sel" data-i="${i}" aria-label="${esc(f.label)}" aria-pressed="${!!f.on}"`:''}><path d="${arc(186+big,134,a,b)}" fill="${f.c}"/>${f.part!=null?`<path d="${arc(127,119,a,b)}" fill="var(--line)"/>${f.part>0?`<path d="${arc(127,119,a,a+(b-a)*Math.min(1,f.part))}" fill="var(--okf)"/>`:''}`:''}${n<=18&&f.t?`<text x="${pt(160+big/2,m).split(' ')[0]}" y="${pt(160+big/2,m).split(' ')[1]}" fill="${f.tc}" text-anchor="middle" dominant-baseline="central" ${n>12?'style="font-size:13px"':''}>${f.t}</text>`:''}</g>`}
  return`<svg viewBox="0 0 400 400" ${opt.click?'role="group"':'aria-hidden="true"'}>${s}</svg>`;
}

