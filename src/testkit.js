/* ---------- أدوات النسخة التجريبية: لا تدخل في التطبيق الأصلي ---------- */
function tkSeed(){
  const d={},acc=[['tadmin','admin@test.app','المدير',1],['tmaryam','maryam@test.app','مريم',1],['tnouf','nouf@test.app','نوف',1],['tsheikha','sheikha@test.app','شيخة',0]],now=Date.now(),day=864e5;
  makeDemo();const src=[...srv].filter(([k])=>isDemo(k.split('/')[1]));src.forEach(([k])=>srv.delete(k));
  [['t1','demo','tadmin','جمعية الأهل'],['t2','demo','tmaryam','جمعية العائلة'],['t3','demo2','tnouf','جمعية العمل'],['t4','demo3','tmaryam','جمعية الجيران'],['t5','demo2','tnouf','جمعية الصديقات','del']].forEach(([id,from,owner,name,st],i)=>{for(const[k,v]of src){const s=k.split('/');if(s[1]!==from)continue;const b=JSON.parse(JSON.stringify(v).replaceAll('3300 01','1000 01'));if(s.length===2){Object.assign(b,{owner,name,at:now-(20-i)*day});if(st)Object.assign(b,{st,stAt:today()})}s[1]=id;d[s.join('/')]=b}});
  d['meta/owner']={uid:'tadmin',at:now-30*day};acc.forEach(([u,m,n,v])=>{d['users/'+u]={name:n,key:nameKey(n),email:m,role:'editor',verified:!!v,terms:TV,at:now-25*day};d['names/'+nameKey(n)]={uid:u}});
  FB.test.seed(d,acc.map(([uid,email,name,v])=>({uid,email,name,v:!!v})));
}
if(FB.test.empty())tkSeed();
Object.assign(A,{
  tkopen(){const l=FB.test.accounts(),me_=FB.test.me();ask(tr('حسابات التجربة','Test accounts'),`<p>${tr('اختر حسابًا لترى التطبيق كما يراه صاحبه. من صفحة الدخول تُقبل أي كلمة مرور، فلا تكتب كلمة مرورك الحقيقية.','Pick an account to see the app as that person does. The sign-in page accepts any password here, so do not type your real one.')}</p><div class="rl">${l.map((a,i)=>`<label><input type="radio" name="tk" value="${esc(a.email)}" ${(me_?a.email===me_:!i)?'checked':''}><span><b>${esc(a.name||a.email)}</b><small class="mute">${a.uid==='tadmin'?tr('المدير، يرى كل الجمعيات','Administrator, sees every circle'):!a.v?tr('لم يؤكّد بريده بعد','Email not confirmed yet'):tr('صاحب جمعية','Circle owner')}</small></span></label>`).join('')}</div><div class="bar" style="margin:12px 0 0">${btn('tkreset',tr('امسح التجربة وابدأ من جديد','Clear the test and start again'),'trash','d')}</div>`,tr('ادخل','Enter'),f=>{const m=f.get('tk');if(!m)return;location.hash='home';FB.test.login(m)},false)},
  tkmail(){FB.test.confirm();toast(tr('تأكد البريد. اضغط «أكّدت بريدي»، أو انتظر ثواني.','Confirmed. Press "I have confirmed it", or wait a few seconds.'))},
  invite(){toast(tr('هذا الرابط للتجربة فقط. انسخ رابط الدعوة من «تطبيق الجمعية».','This link is for testing only. Copy the invite from the real app.'))},
  tkreset(){tkSeed();FB.test.out();location.hash='';location.reload()}
});
const shell0=shell;shell=function(r){shell0(r);let b=$('#tk');if(!b){b=document.createElement('div');b.id='tk';b.style.cssText='display:flex;flex-wrap:wrap;gap:4px 12px;align-items:center;justify-content:space-between;background:var(--hotb);color:var(--hott);border-radius:0 0 10px 10px;padding:6px 12px;padding-top:calc(6px + env(safe-area-inset-top));margin-bottom:10px;font-size:14px;font-weight:600';$('main').prepend(b)}
  b.innerHTML=`<span>${tr('التجريبي: بيانات وهمية','Test app: made-up data')}</span>${btn('tkopen',tr('الحسابات','Accounts'),'users','sm')}`;document.title=tr('تطبيق الجمعية التجريبي','Circle app (test)')};
/* النسخة التجريبية لا ترسل بريدًا، فتظهر الرسالة هنا */
const gate0=gate;gate=function(){return gate0()+(scr==='verify'?`<section class="card nar" style="margin-top:22px"><h2>${tr('بديل الرسالة في النسخة التجريبية','Stand-in for the email, test app only')}</h2><p>${tr('في «تطبيق الجمعية» تصل هذه الرسالة إلى البريد. هنا اضغط الزر كأنك فتحت الرابط.','In the real app this arrives by email. Here, press the button as if you had opened the link.')}</p>${btn('tkmail',tr('رابط تأكيد البريد','Confirm email link'),'mail')}</section>`:'')};
