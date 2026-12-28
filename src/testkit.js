/* ---------- أدوات النسخة التجريبية: لا تدخل في التطبيق الأصلي ---------- */
function tkSeed(){
  const own={demo:'tmaryam',demo2:'tnouf',demo3:'tmaryam'},ids={demo:'t1',demo2:'t2',demo3:'t3'},d={},acc=[['tadmin','admin@test.app','المدير'],['tmaryam','maryam@test.app','مريم'],['tnouf','nouf@test.app','نوف'],['tsheikha','sheikha@test.app','شيخة']],now=Date.now();
  makeDemo();for(const[k,v]of[...srv]){const s=k.split('/'),o=s[1];if(!isDemo(o))continue;const b=JSON.parse(JSON.stringify(v).replaceAll('3300 01','1000 01'));if(s.length===2){b.owner=own[o];b.at=now}s[1]=ids[o];d[s.join('/')]=b;srv.delete(k)}
  d['meta/owner']={uid:'tadmin',at:now};acc.forEach(([u,m,n],i)=>{d['users/'+u]={name:n,key:nameKey(n),email:m,role:i===1||i===2?'editor':'pending',verified:true,terms:TV,at:now};d['names/'+nameKey(n)]={uid:u}});
  FB.test.seed(d,acc.map(([uid,email,name])=>({uid,email,name,v:true})));
}
if(FB.test.empty())tkSeed();
Object.assign(A,{
  tkopen(){const l=FB.test.accounts(),me_=FB.test.me();ask(tr('حسابات التجربة','Test accounts'),`<p>${tr('اختر حسابًا لترى التطبيق كما يراه صاحبه. من صفحة الدخول تُقبل أي كلمة مرور، فلا تكتب كلمة مرورك الحقيقية.','Pick an account to see the app as that person does. The sign-in page accepts any password here, so do not type your real one.')}</p><div class="rl">${l.map((a,i)=>`<label><input type="radio" name="tk" value="${esc(a.email)}" ${(me_?a.email===me_:!i)?'checked':''}><span><b>${esc(a.name||a.email)}</b><small class="mute">${a.uid==='tadmin'?tr('المدير، يرى كل الجمعيات','Administrator, sees every circle'):FB.test.role(a.uid)!=='editor'?tr('حساب لم يُوافق عليه بعد','Not approved yet'):tr('صاحب جمعية','Circle owner')}</small></span></label>`).join('')}</div><div class="bar" style="margin:12px 0 0">${btn('tkreset',tr('امسح التجربة وابدأ من جديد','Clear the test and start again'),'trash','d')}</div>`,tr('ادخل','Enter'),f=>{const m=f.get('tk');if(!m)return;location.hash='home';FB.test.login(m)},false)},
  invite(){toast(tr('هذا الرابط للتجربة فقط. انسخ رابط الدعوة من «تطبيق الجمعية».','This link is for testing only. Copy the invite from the real app.'))},
  tkreset(){tkSeed();FB.test.out();location.hash='';location.reload()}
});
const shell0=shell;shell=function(r){shell0(r);let b=$('#tk');if(!b){b=document.createElement('div');b.id='tk';b.style.cssText='display:flex;flex-wrap:wrap;gap:4px 12px;align-items:center;justify-content:space-between;background:var(--hotb);color:var(--hott);border-radius:0 0 10px 10px;padding:6px 12px;padding-top:calc(6px + env(safe-area-inset-top));margin-bottom:10px;font-size:14px;font-weight:600';$('main').prepend(b)}
  b.innerHTML=`<span>${tr('التجريبي: بيانات وهمية','Test app: made-up data')}</span>${btn('tkopen',tr('الحسابات','Accounts'),'users','sm')}`;document.title=tr('تطبيق الجمعية التجريبي','Circle app (test)')};
