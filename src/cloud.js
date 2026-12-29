/* ---------- الحسابات والموافقات / accounts and approval ---------- */
const FBC={"apiKey":"AIzaSyBb6Xpmfb_AccYmK311DQiBMZOCHGKxYNc","authDomain":"jamiya-98a11.firebaseapp.com","projectId":"jamiya-98a11","storageBucket":"jamiya-98a11.firebasestorage.app","messagingSenderId":"609132056850","appId":"1:609132056850:web:9ef1bd27eb5eac4e7063cb"};
let auth=null,fs=null,U=null,me,ownerId,role=null,scr='wait',users=[],uSubs=[],busy=false,signing=false,iso=0,numb=false,seen=null,known=null;
const admin=()=>role==='owner'&&!demo;
const TV=2;let reg=null,agreed=null,lawOk=false;
const nm=x=>x.name||x.email;
const cleanN=n=>String(n||'').normalize('NFKC').replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g,'').replace(/\s+/g,' ').trim().slice(0,40);
/* مفتاح الاسم: «شيخة» و«شيخه» و«شـيخة» تُعد اسمًا واحدًا */
const nameKey=n=>cleanN(n).toLowerCase().replace(/[\u0640\p{M}]/gu,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/[ىی]/g,'ي').replace(/ک/g,'ك').replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-+|-+$/g,'');
const LAW=()=>[[tr('الخصوصية','Privacy'),[
  tr('يدير التطبيق مطوره عمر العميري، ويُشار إليه هنا باسم «إدارة التطبيق».','The app is run by its developer, Omar Alamiri, referred to here as "the app administration".'),
  tr('تشاهد إدارة التطبيق جمعياتك ودفعاتها وأسماء المشتركين فيها، ولا تعدّلها من التطبيق. ولا تستطيع رؤية كلمة مرورك.','The app administration can see your circles, payments and participants’ names, and cannot change them from the app. It cannot see your password.'),
  tr('أرقام الجوال والبريد والبنفت والآيبان وبيانات الكفيل لا تظهر لإدارة التطبيق داخله. لكنها محفوظة في قاعدة بيانات تملك الإدارة حسابها.','Phone numbers, emails, Benefit numbers, IBANs and guarantor details are not shown to the app administration in the app. They are stored in a database whose account the administration owns.'),
  tr('إذا حذفت جمعية تختفي من حسابك، وتبقى معلوماتها كاملة محفوظة لدى إدارة التطبيق.','If you delete a circle it disappears from your account, and all of its information stays with the app administration.'),
  tr('أصحاب الجمعيات الآخرون لا تظهر لهم جمعياتك ولا بياناتك.','Your circles and data are not shown to other circle owners.'),
  tr('أسماء المشتركين وحالة دفعهم خاصة بصاحب الجمعية. لا ترسل لأي مشترك إلا الكشف الخاص به.','Participants’ names and payment status are for the circle owner only. Send each participant only their own statement.'),
  tr('تُحفظ البيانات لدى Google في خدمة Firebase.','The data is stored with Google, in its Firebase service.'),
  tr('لا تُدخل بيانات أي شخص قبل أن يعلم ويوافق.','Do not enter anyone’s details before they know and agree.')]],
 [tr('اللوائح والأحكام','Rules and terms'),[
  tr('التطبيق واجهة لتنظيم عمل الجمعيات فقط، ولا يستلم أموالًا ولا يحوّلها.','The app is only a tool for organising savings circles. It does not receive or transfer money.'),
  tr('لإدارة التطبيق الحق في إيقاف الحساب أو حذفه أو حذف بياناته عند المخالفة، مثل انتحال شخصية، أو إدخال بيانات كاذبة، أو استخدام التطبيق في غير إدارة الجمعيات.','The app administration may stop or delete an account, or delete its data, if the terms are broken. Examples: posing as someone else, entering false data, or using the app for anything other than running savings circles.'),
  tr('لإدارة التطبيق الحق في إيقاف أي جمعية أو إلغائها أو إرجاعها.','The app administration may stop, cancel or restore any circle.'),
  tr('احتفظ دائمًا بنسخة من معلومات جمعيتك خارج التطبيق، لترجع إليها إذا حدث خلل أو حُذف الحساب.','Always keep a copy of your circle’s information outside the app, in case something goes wrong or the account is deleted.'),
  tr('أنت مسؤول عن صحة ما تسجله وعن حفظ كلمة مرورك.','You are responsible for the accuracy of what you record and for keeping your password safe.')]],
 [tr('إخلاء المسؤولية','Disclaimer'),[
  tr('صاحب الجمعية هو المسؤول عنها وحده.','Each circle is the responsibility of its owner alone.'),
  tr('إدارة التطبيق لا تتحمل أي مسؤولية عن الجمعيات، ومن ذلك الأموال والدفعات والتأخير والخلافات بين المشتركين.','The app administration accepts no responsibility for any circle, including money, payments, delays and disputes between participants.')]]];
const lawH=()=>LAW().map(([h,l])=>`<h3 style="margin:16px 0 6px;font-size:17px">${h}</h3><ol style="margin:0;padding-inline-start:22px;display:grid;gap:8px">${l.map(x=>`<li>${x}</li>`).join('')}</ol>`).join('');
const ownName=c=>!c.owner||c.owner===U?.uid?tr('أنا','Me'):(x=>x?nm(x):tr('حساب محذوف','Removed account'))(users.find(x=>x.id===c.owner));
/* الجمعية ورقمها يُحفظان معًا. إذا سبقنا أحد إلى الرقم نأخذ التالي. meta/count آخر رقم أُعطي */
const mk=(id,c)=>{
  const go=async()=>{for(let k=0;;k++){const q=FB.doc(fs,'meta/count'),s=await FB.getDoc(q),n=(s.exists()?s.data().n:0)+1,b={...c,no:n},w=FB.writeBatch(fs);w.set(FB.doc(fs,'circles/'+id),b);w.set(q,{n,last:id});
    try{await w.commit();return b}catch(e){if(!e||e.code!=='permission-denied'||k>5)throw e;await new Promise(z=>setTimeout(z,60+Math.random()*200*(k+1)))}}};
  return Promise.race([go(),new Promise((_,j)=>setTimeout(()=>j(new Error('slow')),15000))]).then(b=>{srv.set('circles/'+id,clone(b))},()=>{throw{net:1}});
};
const NOSAVE=()=>tr('لم تُحفظ الجمعية. تأكد من الاتصال وأعد المحاولة.','The circle was not saved. Check your connection and try again.');
const setScr=s=>{scr=s;render()};
const ERR={'auth/email-already-in-use':['هذا البريد مسجّل من قبل. اضغط «لدي حساب».','This email is already registered. Choose "I have an account".'],'auth/invalid-credential':['البريد أو كلمة المرور غير صحيحة.','The email or password is wrong.'],'auth/wrong-password':['البريد أو كلمة المرور غير صحيحة.','The email or password is wrong.'],'auth/user-not-found':['البريد أو كلمة المرور غير صحيحة.','The email or password is wrong.'],'auth/invalid-email':['البريد الإلكتروني غير صحيح.','That email address is not valid.'],'auth/weak-password':['كلمة المرور ضعيفة. استخدم 8 أحرف أو أكثر.','That password is weak. Use 8 or more characters.'],'auth/too-many-requests':['محاولات كثيرة. انتظر دقائق ثم أعد المحاولة.','Too many attempts. Wait a few minutes, then try again.'],'auth/network-request-failed':['لا يوجد اتصال بالإنترنت.','There is no internet connection.'],'auth/operation-not-allowed':['التسجيل بالبريد غير مفعّل في Firebase. فعّل Email/Password.','Email sign-up is off in Firebase. Turn on Email/Password.'],'auth/user-disabled':['هذا الحساب موقوف.','This account is disabled.']};
const authErr=e=>tr(...(ERR[e&&e.code]||['لم تكتمل العملية. أعد المحاولة.','That did not go through. Try again.']));
const pwd=(id,l,ac,h)=>`<div class="f"><label for="${id}">${l}</label><input class="inp" id="${id}" type="password" autocomplete="${ac}" dir="ltr" maxlength="100">${h?`<small>${h}</small>`:''}</div>`;
const mailF=(v='')=>`<div class="f"><label for="a-mail">${tr('البريد الإلكتروني','Email')}</label><input class="inp" id="a-mail" value="${esc(v)}" type="email" autocomplete="email" inputmode="email" dir="ltr" maxlength="120"></div>`;
const nameF=v=>`<div class="f"><label for="a-name">${tr('الاسم الظاهر (اختياري)','Display name (optional)')}</label><input class="inp" id="a-name" value="${esc(v||'')}" autocomplete="nickname" maxlength="40"><small>${tr('يظهر لك ولإدارة التطبيق، ولا يتكرر بين حسابين. إذا تركته فارغًا يظهر بريدك.','Shown to you and the app administration. Two accounts cannot share a name. Leave it empty to show your email.')}</small></div>`;
const alt=(s,l)=>`<button type="button" class="btn" data-a="ascr" data-i="${s}">${l}</button>`;
function gate(){
  const F=(id,b,ok,more='')=>`<form id="${id}" novalidate>${b}<p class="err" id="ferr" role="alert"></p><div class="bar" style="margin:0"><button class="btn p">${ok}</button>${more}</div></form>`,out=U?btn('out',tr('تسجيل الخروج','Sign out')):'',demoB=`<p style="margin:18px 0 0">${btn('demo',tr('شاهد مثالًا جاهزًا','See a sample'))}</p>`;
  const X={
    wait:['','',`<p class="mute">${tr('جارٍ الفتح…','Opening…')}</p>`],
    config:[tr('التطبيق بانتظار الإعداد','This app is not set up yet'),tr('لم تُضف إعدادات قاعدة البيانات بعد. يمكنك مشاهدة المثال الجاهز.','The database settings have not been added yet. You can look at the sample.'),demoB],
    login:[tr('تسجيل الدخول','Sign in'),tr('ادخل ببريدك وكلمة مرورك.','Use your email and password.'),F('lf',mailF()+pwd('a-pass',tr('كلمة المرور','Password'),'current-password'),tr('دخول','Sign in'),alt('register',tr('حساب جديد','New account'))+alt('reset',tr('نسيت كلمة المرور','Forgot password')))+demoB+`<p style="margin:10px 0 0">${btn('law',tr('اللوائح والأحكام وإخلاء المسؤولية','Rules, terms and disclaimer'))}</p>`],
    register:[tr('حساب جديد','New account'),tr('نرسل لك رسالة لتأكيد بريدك، ثم تنشئ جمعياتك وتديرها. لا يراها أصحاب الجمعيات الآخرون، وإدارة التطبيق تشاهدها فقط، دون أرقام المشتركين.','We email you a link to confirm your address, then you create and run your own circles. Other owners cannot see them; the app administration can only view them, without participants’ numbers.'),F('rf',mailF()+pwd('a-pass',tr('كلمة المرور','Password'),'new-password',tr('8 أحرف أو أكثر، ولا تستخدم كلمة مرور بريدك أو بنكك.','8 or more characters. Do not reuse your email or bank password.'))+nameF(),tr('أنشئ الحساب','Create account'),alt('login',tr('لدي حساب','I have an account')))+demoB],
    terms:[tr('اللوائح والأحكام وإخلاء المسؤولية','Rules, terms and disclaimer'),me?tr('تغيّرت منذ آخر مرة. اقرأها قبل المتابعة.','These have changed since last time. Read them before you continue.'):tr('اقرأها قبل المتابعة.','Read these before you continue.'),`${lawH()}<p style="margin:18px 0 12px"><b>${tr('بالضغط على «موافق» تؤكد أنك قرأت اللوائح والأحكام وإخلاء المسؤولية وتوافق عليها.','By pressing "I agree" you confirm that you have read and accept the rules, terms and disclaimer.')}</b></p><p class="err" id="ferr" role="alert"></p><div class="bar" style="margin:0">${btn('agree',tr('موافق','I agree'),'','p')}${btn('disagree',tr('رفض','Decline'))}</div>`],
    name:[tr('هذا الاسم مستخدم','That name is taken'),tr('اختر اسمًا مختلفًا، مثل «مريم م» بدل «مريم»، أو اتركه فارغًا ليظهر بريدك.','Choose a different name, such as "Maryam M" instead of "Maryam", or leave it empty to show your email.'),F('nf',nameF(reg?.n),tr('أكمل التسجيل','Finish registering'),out)],
    reset:[tr('كلمة مرور جديدة','New password'),tr('نرسل لك رابطًا على بريدك لتغييرها.','We email you a link to change it.'),F('pf',mailF(),tr('أرسل الرابط','Send link'),alt('login',tr('رجوع','Back')))],
    sent:[tr('تفقّد بريدك','Check your email'),tr('إذا كان البريد مسجّلًا فسيصله رابط التغيير. تفقّد مجلد الرسائل غير المرغوبة أيضًا.','If that email is registered, a link is on its way. Look in the spam folder too.'),`<div class="bar">${alt('login',tr('رجوع إلى الدخول','Back to sign in'))}</div>`],
    claim:[tr('لم تُحدد إدارة التطبيق بعد','No app administration yet'),tr('إدارة التطبيق ترى كل الجمعيات وتتحكم بالحسابات. أكمل فقط إذا كنت صاحب التطبيق، فلا يمكن تغيير ذلك لاحقًا من هنا.','The app administration sees every circle and controls the accounts. Continue only if you own this app: this cannot be changed here later.'),`<div class="bar">${btn('claim',tr('أتولى إدارة التطبيق','I run this app'),'','p')}${out}</div>`],
    verify:[tr('أكّد بريدك','Confirm your email'),tr('أرسلنا رسالة إلى','We sent a message to')+` <bdi dir="ltr"><b>${esc(U?.email||'')}</b></bdi>. `+tr('افتحها واضغط الرابط الذي فيها، ثم ارجع إلى هنا. إذا لم تجدها فابحث في الرسائل غير المرغوبة.','Open it, press the link inside, then come back here. If you cannot find it, look in your spam folder.'),`<div class="bar">${btn('recheck',tr('أكّدت بريدي','I have confirmed it'),'check','p')}${btn('resend',tr('أعد إرسال الرسالة','Send it again'))}${out}</div>${demoB}`],
    blocked:[tr('الدخول متوقف','Access is stopped'),tr('أوقفت إدارة التطبيق هذا الحساب. تواصل معها لإعادة تفعيله.','The app administration has stopped this account. Contact it to have the account turned back on.'),`<div class="bar">${out}</div>`],
    gone:[tr('حُذف حسابك','Your account was removed'),tr('حذفته إدارة التطبيق. تستطيع التسجيل من جديد.','The app administration removed it. You can register again.'),`<div class="bar">${btn('recheck',tr('سجّل من جديد','Register again'),'','p')}${out}</div>`],
    rules:[tr('توقف: قواعد الحماية غير مفعّلة','Stop: the security rules are not on'),tr('قواعد الحماية في Firebase قديمة أو غير منشورة. على إدارة التطبيق نشر القواعد الجديدة أولًا. لا تُدخل أي بيانات قبل ذلك.','The security rules in Firebase are old or not published. The app administration must publish the new rules first. Do not enter any data before that.'),`<div class="bar">${btn('recheck',tr('أعد الفحص','Check again'),'','p')}${out}</div>`],
    offline:[tr('تعذر الاتصال','Could not connect'),tr('تأكد من الإنترنت ثم أعد المحاولة.','Check your internet connection, then try again.'),`<div class="bar">${btn('recheck',tr('أعد المحاولة','Try again'),'','p')}${out}</div>`]
  }[scr];
  return`<div class="wel" id="gate" data-s="${scr+L+!!(me&&me.verified)}"><div><div class="rw">${RING0()}</div></div><div>${X[0]?`<h2>${X[0]}</h2><p>${X[1]}</p>`:''}${X[2]}</div></div>`;
}
const say=t=>{const e=$('#gate #ferr');if(e)e.textContent=t};
async function authSubmit(id){
  if(busy)return;const m=val('a-mail'),p=$('#a-pass')?.value||'',n=cleanN(val('a-name'));
  if(['rf','nf'].includes(id)&&n&&!nameKey(n))return say(tr('اكتب اسمًا فيه حروف.','Enter a name that contains letters.'));
  if(id==='nf'){busy=true;const b=$('#gate form .btn.p');b.disabled=true;reg={...reg,n};try{await enter(U)}finally{busy=false;if(b.isConnected)b.disabled=false}return}
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m))return say(tr('اكتب بريدًا إلكترونيًا صحيحًا.','Enter a valid email address.'));
  if(id==='rf'&&p.length<8)return say(authErr({code:'auth/weak-password'}));if(id==='lf'&&!p)return say(tr('اكتب كلمة المرور.','Enter your password.'));
  if(id==='rf'&&!lawOk)return lawAsk();
  busy=true;const b=$('#gate form .btn.p');b.disabled=true;say('');auth.languageCode=L;
  try{
    if(id==='lf')await FB.signInWithEmailAndPassword(auth,m,p);
    else if(id==='pf'){await FB.sendPasswordResetEmail(auth,m).catch(e=>{if(e.code!=='auth/user-not-found')throw e});setScr('sent')}
    if(id==='rf'){signing=true;const c=await FB.createUserWithEmailAndPassword(auth,m,p);reg={n};agreed=c.user.uid;if(n)await FB.updateProfile(c.user,{displayName:n}).catch(()=>{});await FB.sendEmailVerification(c.user).catch(()=>{});await enter(c.user)}
  }catch(e){say(authErr(e))}finally{signing=false;busy=false;if(b.isConnected)b.disabled=false}
}
/* تظهر فور الضغط على «حساب جديد». الرفض أو الإغلاق يعيد إلى صفحة الدخول */
function lawAsk(){
  lawOk=false;ask(tr('اللوائح والأحكام وإخلاء المسؤولية','Rules, terms and disclaimer'),lawH(),tr('موافق','I agree'),()=>{lawOk=true;$('#a-mail')?.focus({preventScroll:true})},false);
  $('#ask [data-a=aclose]').textContent=tr('رفض','Decline');$('#ask .df').insertAdjacentHTML('afterbegin',`<p style="flex:1 1 100%;font-size:14px">${tr('بالضغط على «موافق» تؤكد أنك قرأت اللوائح والأحكام وإخلاء المسؤولية وتوافق عليها.','By pressing "I agree" you confirm that you have read and accept the rules, terms and disclaimer.')}</p>`);
  $('#ask .df').style.cssText='border-top:1px solid var(--line);padding-top:12px';$('#ask .db').scrollTop=0;$('#ask').addEventListener('close',()=>{if(!lawOk&&!U){setScr('login');scrollTo(0,0)}},{once:true});
}
async function agree(b){
  if(busy)return;busy=true;b.disabled=true;say('');
  try{
    agreed=U.uid;if(me){await U.getIdToken(true);await FB.updateDoc(FB.doc(fs,'users/'+U.uid),{terms:TV,verified:U.emailVerified})}await enter(U);
  }catch(e){say(tr('لم يُحفظ. أعد المحاولة.','Not saved. Try again.'))}finally{busy=false;if(b.isConnected)b.disabled=false}
}
/* الاسم والحساب يُحفظان معًا: إذا كان الاسم محجوزًا لا يُحفظ شيء */
async function claimName(u,name){
  const n=cleanN(name),k=nameKey(n),ref=k&&FB.doc(fs,'names/'+k),mine=async()=>{const s=await FB.getDoc(ref);return s.exists()?s.data().uid===u.uid?1:-1:0};
  const h=k?await mine():0;if(h<0)return false;await u.getIdToken(true);
  const b=FB.writeBatch(fs);if(k&&!h)b.set(ref,{uid:u.uid});b.set(FB.doc(fs,'users/'+u.uid),{name:k?n:'',key:k,email:u.email,role:'editor',verified:u.emailVerified,terms:TV,at:Date.now()});
  try{await b.commit()}catch(e){if(k&&!h&&e&&e.code==='permission-denied'&&await mine()<0)return false;throw e}
  return true;
}
/* قبل حفظ أي شيء: نتأكد أن القواعد تمنع فعلًا من لم يسجّل */
async function probe(u){
  const denied=async f=>{try{await f();return false}catch(e){if(e&&e.code==='permission-denied')return true;throw e}},x='probe'+uid(),D_=p=>FB.doc(fs,p);
  if(!await denied(()=>FB.getDocs(FB.collection(fs,'circles')))||!await denied(()=>FB.getDocs(FB.collection(fs,`contacts/${x}/list`)))||!await denied(()=>FB.getDocs(FB.collection(fs,'users')))||!await denied(()=>FB.getDoc(D_('meta/admin'))))return false;
  if(!await denied(()=>FB.setDoc(D_('circles/'+x),{name:'probe',owner:u.uid}))){await FB.deleteDoc(D_('circles/'+x)).catch(()=>{});return false}
  if(!await denied(()=>FB.setDoc(D_('users/'+u.uid),{name:'',key:'',email:u.email,role:'admin',verified:u.emailVerified,terms:TV,at:1}))){await FB.deleteDoc(D_('users/'+u.uid)).catch(()=>{});return false}
  return true;
}
function stop(){toastEl.textContent='';[...live.keys()].forEach(drop);uSubs.forEach(f=>f());uSubs=[];for(const k of[...srv.keys()])if(!isDemo(k.split('/')[1]))srv.delete(k);over.clear();pend.clear();ready.clear();clearTimeout(slowT);slow=false;users=[];iso=0;seen=null;known=null;cntOk=false;ui.sent.clear();mainLost=false;miss.clear();if(!demo){cid=null;M=null;sel=null}role=null;db=null;dbState='wait'}
async function enter(u){
  stop();if($('#dlg').open)$('#dlg').close();U=u;me=undefined;ownerId=undefined;if(!u){agreed=null;return setScr('login')}setScr('wait');
  try{
    try{await u.reload()}catch(e){}
    const ref=FB.doc(fs,'users/'+u.uid),s=await FB.getDoc(ref);if(U!==u)return;
    if(!s.exists()){if(!await probe(u))return setScr('rules');if(U!==u)return;if(agreed!==u.uid)return setScr('terms');if(!await claimName(u,reg?reg.n:u.displayName)){reg={...reg,n:reg?reg.n:u.displayName};return setScr('name')}if(reg&&reg.n!==(u.displayName||''))await FB.updateProfile(u,{displayName:reg.n}).catch(()=>{});reg=null}
    else if(u.emailVerified){/* الرمز القديم لا يحمل تأكيد البريد، والقواعد تقرأ منه */if(!(await u.getIdTokenResult()).claims.email_verified)await u.getIdToken(true);if(!s.data().verified)await FB.updateDoc(ref,{verified:true}).catch(()=>{})}
    if(U!==u)return;const bad=()=>{if(U===u&&!role)setScr('offline')},opt={includeMetadataChanges:true};
    uSubs.push(FB.onSnapshot(FB.doc(fs,'meta/owner'),opt,x=>{if(x.exists())ownerId=x.data().uid;else if(!x.metadata.fromCache)ownerId=null;else return;decide()},bad),FB.onSnapshot(ref,opt,x=>{if(x.exists())me=x.data();else if(!x.metadata.fromCache)me=null;else return;decide()},bad));
  }catch(e){if(U===u)setScr(e&&e.code==='permission-denied'?'rules':'offline')}
}
function decide(){
  if(!U||ownerId===undefined||me===undefined)return;
  const r=ownerId===U.uid?'owner':ownerId===null?'claim':me===null?'gone':me.role==='blocked'?'blocked':me.terms!==TV?'terms':!U.emailVerified?'verify':'editor';
  if(r==='editor'&&iso!==1){if(iso===-1){scr='rules';return render()}if(!iso){iso=2;const u=U;FB.getDocs(FB.collection(fs,'circles')).then(q=>q.metadata&&q.metadata.fromCache?-2:-1,e=>e&&e.code==='permission-denied'?1:-2).then(v=>{if(U!==u)return;if(v===-2){iso=0;return setScr('offline')}iso=v;decide()})}return}
  if(['owner','editor'].includes(r)){if(role!==r){if(role)return enter(U);role=r;boot()}}
  else{if(role){const u=U;stop();U=u;if(r!=='gone')return enter(u);if($('#dlg').open)$('#dlg').close();me=null}scr=r}
  render();
}
function boot(){
  const D_=p=>FB.doc(fs,p),C_=p=>FB.collection(fs,p),Q_=p=>p==='circles'&&role!=='owner'?FB.query(C_(p),FB.where('owner','==',U.uid)):C_(p);
  db={doc:p=>({set:b=>FB.setDoc(D_(p),b),delete:()=>FB.deleteDoc(D_(p))}),collection:p=>({get:()=>FB.getDocs(Q_(p)),onSnapshot:(n,e)=>FB.onSnapshot(Q_(p),{includeMetadataChanges:true},n,e)})};
  dbState='on';arm();uSubs.push(watch('circles',()=>{ready.add('circles');const l=new Set(list('circles').map(c=>c.id));[...live.keys()].forEach(i=>{if(!l.has(i)){drop(i);if(i===cid)cid=null}});calm();number();tidy()},()=>{mainLost=true;dbState='lost';soon()}));
  if(role==='owner')uSubs.push(FB.onSnapshot(D_('meta/admin'),{includeMetadataChanges:true},x=>{if(x.exists())seen=x.data().seen||0;else if(x.metadata.fromCache)return;else{seen=Date.now();FB.setDoc(D_('meta/admin'),{seen}).catch(()=>{})}if(!demo)soon()},()=>{}));
  if(role==='owner')uSubs.push(FB.onSnapshot(C_('users'),s=>{users=s.docs.map(d=>({...d.data(),id:d.id})).filter(x=>x.id!==U.uid).sort((a,b)=>(b.at||0)-(a.at||0));keepNames(s.docs.map(d=>({id:d.id,...d.data()})));const w=known&&users.find(x=>!known.has(x.id));known=new Set(users.map(x=>x.id));if(w&&!demo)toast(tr('تسجيل حساب جديد: ','New account: ')+nm(w));if(!demo)soon()},()=>{}));
}
/* حسابات سُجّلت بعد آخر مرة ضغط فيها المدير «تم» */
const fresh=()=>admin()&&seen!=null?users.filter(x=>(x.at||0)>seen):[];
const news=()=>{const l=fresh();return l.length?`<div class="chk" id="news"><div><p>${l.slice(0,5).map(x=>`${tr('تسجيل حساب جديد','New account')}: <b>${esc(nm(x))}</b>`).join('<br>')}${l.length>5?`<br>${tr(`وغيرهم: ${l.length-5}`,`and ${l.length-5} more`)}`:''}</p><span class="bar" style="margin:0"><a class="btn" href="#users">${tr('المستخدمون','Users')}</a>${btn('nseen',tr('تم','Done'),'check')}</span></div></div>`:''};
/* جمعيات قديمة بلا رقم: يرقّمها حساب المدير مرة واحدة حسب تاريخ إنشائها */
let cntOk=false;async function number(){
  if(role!=='owner'||numb||!ready.has('circles')||cntOk&&![...srv].some(([k,v])=>/^circles\/[^/]+$/.test(k)&&!isDemo(k.slice(8))&&!v.no))return;numb=true;
  try{const q=FB.doc(fs,'meta/count'),s=await FB.getDoc(q),all=[...srv].filter(([k])=>/^circles\/[^/]+$/.test(k)&&!isDemo(k.slice(8))),l=all.filter(([,v])=>!v.no).sort((a,b)=>(a[1].at||0)-(b[1].at||0)||(a[0]<b[0]?-1:1)).slice(0,300);
    if(s.exists()&&!l.length){cntOk=true;return}let n=Math.max(s.exists()?s.data().n:0,...all.map(([,v])=>v.no||0));const w=FB.writeBatch(fs);l.forEach(([k])=>w.update(FB.doc(fs,k),{no:++n}));w.set(q,{n,last:''});await w.commit();
  }catch(e){}finally{setTimeout(()=>{numb=false},1500)}
}
/* رقم التحويل القديم كان في وثيقة الجمعية ويصل إلى المدير: ينقله صاحبها إلى بياناته الخاصة */
const tidied=new Set();
function tidy(){for(const c of cs()){if(demo||c.st||tidied.has(c.id)||!('toBen'in c||'toIban'in c))continue;tidied.add(c.id);const[b,p]=splitPay(get('circles/'+c.id)),w=FB.writeBatch(fs);w.set(FB.doc(fs,'circles/'+c.id),b);if(p)w.set(FB.doc(fs,PAY(c.id)),p);w.commit().catch(()=>{})}}
/* يحجز أسماء الحسابات القديمة، ومنها اسم المدير */
let kept=false;async function keepNames(l){if(kept)return;kept=true;for(const x of l){const k=nameKey(x.name);if(!k)continue;try{const r_=FB.doc(fs,'names/'+k),s=await FB.getDoc(r_);if(!s.exists())await FB.setDoc(r_,{uid:x.id})}catch(e){}}}
const dup=x=>{const k=nameKey(x.name);return!!k&&[...users,{...me,id:U.uid}].some(y=>y.id!==x.id&&nameKey(y.name)===k)};
V_.users=()=>{
  const nw=new Set(fresh().map(x=>x.id)),row=x=>{const l=allc().filter(c=>c.owner===x.id).sort((a,b)=>(a.no||0)-(b.no||0));return`<li style="flex-wrap:wrap"><span class="g" style="flex:1 1 220px"><b>${x.name?esc(x.name):`<bdi dir="ltr">${esc(x.email)}</bdi>`}${nw.has(x.id)?` <span class="chip cancel">${tr('جديد','New')}</span>`:''}</b>${x.name?`<small><bdi dir="ltr">${esc(x.email)}</bdi></small>`:''}${dup(x)?`<small><b style="color:var(--hott)">${tr('الاسم مكرر: تأكد من صاحبه','Duplicate name: check who this is')}</b></small>`:''}<small>${x.verified?tr('البريد مؤكّد','Email confirmed'):`<b style="color:var(--hott)">${tr('لم يؤكّد بريده، فلا يستطيع الدخول بعد','Email not confirmed, so they cannot get in yet')}</b>`}</small><small>${tr('سجّل في','Registered')} <span class="num">${fd(new Date(x.at-new Date(x.at).getTimezoneOffset()*6e4).toISOString().slice(0,10))}</span></small></span><span class="bar" style="margin:0"><select class="inp" id="ur-${esc(x.id)}" data-ur="${esc(x.id)}" aria-label="${tr('حالة حساب','Account of')} ${esc(nm(x))}">${[['editor',tr('مسموح','Allowed')],['blocked',tr('موقوف','Stopped')]].map(o=>`<option value="${o[0]}" ${(o[0]==='blocked')===(x.role==='blocked')?'selected':''}>${o[1]}</option>`).join('')}</select>${ib('udel',tr('حذف حساب ','Delete account of ')+nm(x),'trash',x.id)}</span><span style="flex:1 1 100%;display:flex;flex-wrap:wrap;gap:8px">${l.length?l.map(c=>`<a class="btn sm" href="#circle/${esc(c.id)}">${no(c)}${chipA(c)}</a>`).join(''):`<small class="mute">${tr('لا توجد له جمعيات بعد.','No circles yet.')}</small>`}</span></li>`};
  return`${news()}<div class="bar">${btn('invite',tr('انسخ رسالة بالرابط','Copy a message with the link'),'copy','p')}</div><div class="two"><section class="card"><h2>${tr('أصحاب الجمعيات','Circle owners')} <span class="mute num">(${users.length})</span></h2>${users.length?`<ul class="li">${users.map(row).join('')}</ul>`:`<p class="mute">${tr('أنت فقط. أرسل الرابط ليسجّلوا منه.','Only you. Send the link so people can register.')}</p>`}</section><section class="card"><h2>${tr('من يرى ماذا','Who sees what')}</h2><p><b>${tr('أنت، إدارة التطبيق','You, the app administration')}</b>: ${tr('تتحكم بجمعياتك كاملة. جمعيات غيرك تشاهدها فقط، ومنها ما حذفه أصحابها، وتوقفها أو تلغيها أو ترجعها. أرقام مشتركيها وآيباناتهم مخفية عنك.','fully control your own circles. You can only view other people’s, including those they deleted, and stop, cancel or restore them. Their participants’ numbers and IBANs are hidden from you.')}</p><p style="margin-bottom:0"><b>${tr('صاحب الجمعية','Circle owner')}</b>: ${tr('يدخل بعد تأكيد بريده، ويدير جمعياته وحده. لا يرى جمعيات غيره ولا أسماء المستخدمين. إيقاف حسابه يمنعه من الدخول، وتبقى جمعياته عندك.','gets in after confirming their email and runs only their own circles. They cannot see anyone else’s circles or the user list. Stopping an account blocks it, and its circles stay with you.')}</p><div class="bar" style="margin:14px 0 0">${btn('law',tr('اللوائح والأحكام وإخلاء المسؤولية','Rules, terms and disclaimer'))}</div></section></div>`;
};
const setRole=(id,r)=>FB.updateDoc(FB.doc(fs,'users/'+id),{role:r}).then(()=>toast({editor:tr('فُعّل الحساب','Account allowed'),blocked:tr('أُوقف الحساب','Account stopped')}[r]),()=>{toast(tr('لم يُحفظ. أعد المحاولة.','Not saved. Try again.'));render()});
Object.assign(A,{
  ascr(e){const i=e.dataset.i;setScr(i);scrollTo(0,0);if(i==='register')lawAsk()},agree(e){return agree(e)},disagree(){FB.signOut(auth)},
  async nseen(e){e.disabled=true;const v=Math.max(Date.now(),...users.map(x=>x.at||0));try{await FB.setDoc(FB.doc(fs,'meta/admin'),{seen:v})}catch(x){toast(tr('لم يُحفظ. أعد المحاولة.','Not saved. Try again.'));if(e.isConnected)e.disabled=false}},
  law(){ask(tr('اللوائح والأحكام وإخلاء المسؤولية','Rules, terms and disclaimer'),lawH(),tr('إغلاق','Close'),()=>{},false);$('#ask [data-a=aclose]').remove()},
  out(){pend.size+fly.size?ask(tr('لم يكتمل الحفظ','Still saving'),`<p>${tr('إذا خرجت الآن قد يضيع آخر تغيير.','If you sign out now, the last change may be lost.')}</p>`,tr('اخرج','Sign out'),()=>FB.signOut(auth)):FB.signOut(auth)},
  async claim(e){e.disabled=true;try{await FB.setDoc(FB.doc(fs,'meta/owner'),{uid:U.uid,at:Date.now()})}catch(x){toast(tr('سبقك شخص آخر، أو القواعد غير مفعّلة.','Someone else was first, or the rules are not on.'))}finally{if(e.isConnected)e.disabled=false}},
  async recheck(){if(scr==='gone')agreed=null;if(scr==='verify'){try{await U.reload()}catch(e){return toast(authErr(e))}if(!U.emailVerified)return toast(tr('لم يصل التأكيد بعد. اضغط الرابط الذي في الرسالة أولًا.','Not confirmed yet. Press the link in the message first.'))}enter(U)},async resend(){auth.languageCode=L;try{await FB.sendEmailVerification(U);toast(tr('أُرسلت. تفقّد الرسائل غير المرغوبة أيضًا.','Sent. Check your spam folder too.'))}catch(e){toast(authErr(e))}},
  udel(e){const x=users.find(u=>u.id===e.dataset.i);if(x)ask(tr(`حذف حساب ${nm(x)}؟`,`Delete the account of ${nm(x)}?`),`<p>${tr('يفقد الوصول، لكنه يستطيع التسجيل من جديد فورًا وتعود له جمعياته. لمنعه من الرجوع اختر «موقوف» بدل الحذف.','They lose access, but can register again at once and get their circles back. To keep them out, choose Stopped instead.')}</p>`,tr('احذف الحساب','Delete account'),()=>(async()=>{const k=nameKey(x.name),n=k&&FB.doc(fs,'names/'+k),b=FB.writeBatch(fs);b.delete(FB.doc(fs,'users/'+x.id));if(k){const s=await FB.getDoc(n);if(s.exists()&&s.data().uid===x.id)b.delete(n)}await b.commit()})().then(()=>toast(tr('حُذف الحساب','Account deleted')),()=>toast(tr('لم يُحفظ. أعد المحاولة.','Not saved. Try again.'))))},
  async invite(){const t=tr(`رابط تطبيق إدارة الجمعية:\n${location.origin+location.pathname}\nافتحه واختر «حساب جديد»، ثم أكّد بريدك من الرسالة التي تصلك.`,`Circle manager link:\n${location.origin+location.pathname}\nOpen it, choose "New account", then confirm your email from the message you receive.`);try{await navigator.clipboard.writeText(t);toast(tr('نُسخت الرسالة. الصقها في واتساب.','Message copied. Paste it in WhatsApp.'))}catch(e){ask(tr('انسخ الرسالة','Copy the message'),`<textarea class="inp" readonly rows="6">${esc(t)}</textarea>`,tr('تم','Done'),()=>{},false)}}
});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.ur)setRole(t.dataset.ur,t.value)});
/* عند الرجوع من صفحة البريد ندخله وحده */
setInterval(async()=>{if(scr!=='verify'||!U||U.emailVerified||document.hidden)return;const u=U;try{await u.reload()}catch(e){return}if(U===u&&scr==='verify'&&u.emailVerified)enter(u)},4000);
addEventListener('beforeunload',e=>{if(pend.size+fly.size)e.preventDefault()});
function start(){
  dl={async save({filename,data}){const a=document.createElement('a'),u=URL.createObjectURL(data instanceof Blob?data:new Blob([data],{type:/csv$/.test(filename)?'text/csv':'application/json'}));a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}};
  if(!FBC)return setScr('config');render();
  const app=FB.initializeApp(FBC);auth=FB.initializeAuth(app,{persistence:[FB.indexedDBLocalPersistence,FB.browserLocalPersistence]});/*EMU*/
  fs=FB.initializeFirestore(app,{ignoreUndefinedProperties:true});
  FB.onAuthStateChanged(auth,u=>{if(!signing)enter(u)});
}
start();
