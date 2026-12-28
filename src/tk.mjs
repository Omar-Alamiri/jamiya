// فحص النسخة التجريبية: node tk.mjs [ملف html]
import {chromium} from 'playwright-core';import http from 'http';import fs from 'fs';
const file=process.argv[2]||'../index.html',sv=http.createServer((q,r)=>{r.setHeader('content-type','text/html; charset=utf-8');r.end(fs.readFileSync(file))}).listen(8097);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']}),c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,acceptDownloads:true}),out=[],errs=[];
await c.route(/^https?:\/\/(?!localhost)/,r=>{out.push(new URL(r.request().url()).host);r.abort()});
const open=async()=>{const p=await c.newPage();p.on('pageerror',x=>errs.push(x.message));await p.goto('http://localhost:8097/');await p.waitForTimeout(700);return p};
let bad=0;const ok=(n,x,e='')=>{if(!x)bad++;console.log((x?'ok   ':'FAIL ')+n,x?'':e)},txt=async(p,s='#view')=>(await p.textContent(s)).replace(/\s+/g,' '),W=(p,t=350)=>p.waitForTimeout(t);
const as=async(p,n)=>{await p.click('[data-a=tkopen]');await W(p,150);await p.click(`#af label:has-text("${n}")`);await p.click('#af .btn.p');await W(p,700)},nav=async(p,h)=>{await p.evaluate(x=>{location.hash=x},h);await W(p)},yes=async p=>{await p.click('#af .df button >> nth=0');await W(p,400)},shot=(p,n)=>p.screenshot({path:n+'.png'});
const p=await open(),q=await open();
// ١ و٢: قائمتان للمدير فقط
await as(p,'المدير');ok('no approval requests anywhere',!(await txt(p)).includes('موافقتك')&&await p.locator('.bdg').count()===0);
ok('home shows only admin’s own circle',(await txt(p)).includes('الأهل')&&!(await txt(p)).includes('العائلة'));
ok('admin tabs',(await txt(p,'#tabs')).replace(/\s/g,'')==='التحكمجمعياتيالجمعياتالأرصدةالمزيد',await txt(p,'#tabs'));
await nav(p,'circles');let t=await txt(p);ok('my circles: only mine, with number, titled',t.includes('الأهل')&&t.includes('#1')&&await p.locator('.cl>li').count()===1&&(await txt(p,'#ttl'))==='جمعياتي',t.slice(0,150));await shot(p,'k1');
// ٣: أرقام ومؤشر فقط
await nav(p,'all');t=(await txt(p,'.nbs')).trim();ok('members: numbers and status only',t.replace(/\s/g,'')==='#2قائمة#3قائمة#4منتهية#5ملغية',t);ok('no names on that page',!/مريم|نوف|العائلة|العمل|الجيران|الصديقات/.test(await txt(p)));await shot(p,'k2');
// المشترك لا يرى رقمًا ولا قائمة الأعضاء
await as(q,'مريم');ok('owner tabs unchanged',(await txt(q,'#tabs')).replace(/\s/g,'')==='التحكمالجمعياتالأرصدةالمزيد');await nav(q,'circles');t=await txt(q);ok('owner sees her two and no numbers',await q.locator('.cl>li').count()===2&&!t.includes('#'),t.slice(0,100));
for(const h of ['all','users','circle/t3','circle/t1']){await nav(q,h);t=await txt(q);ok('owner blocked from '+h,!/#\d|نوف(?!مبر)|العمل|الأهل/.test(t),t.slice(0,90))}
await nav(q,'circle/t2');await W(q);ok('owner’s circle has no number',!/#\d/.test(await txt(q))&&!/#\d/.test(await txt(q,'#ttl'))&&await q.locator('[data-a=cstop],[data-a=ccancel]').count()===0);
// ٤: فتح برقم، ثم إيقاف وإرجاع وإلغاء مع تنبيه
await p.click('.nbs a:has-text("#2")');await W(p,500);t=await txt(p);ok('number opens the full circle',t.includes('لصاحبها')||t.includes('صاحبها')&&t.includes('مريم')&&t.includes('خالد'),t.slice(0,120));ok('title carries the number',/#2.*العائلة/.test(await txt(p,'#ttl')),await txt(p,'#ttl'));await shot(p,'k3');
await p.click('[data-a=cstop]');await W(p,200);t=await txt(p,'#ask');ok('stop asks first',t.includes('إيقاف الجمعية')&&t.includes('المشتركون10'),t.slice(0,140));await shot(p,'k4');await p.click('#ask [data-a=aclose]');await W(p,200);ok('going back changes nothing',(await txt(p,'.ctl')).includes('قائمة'));
await p.click('[data-a=cstop]');await W(p,150);await yes(p);ok('stopped',(await txt(p,'.ctl')).includes('موقوفة')&&(await txt(p,'.ctl')).includes('أوقفتها أنت'));await W(q,300);
t=await txt(q);ok('owner sees it stopped, live',t.includes('أوقف مدير التطبيق هذه الجمعية'),t.slice(0,120));ok('owner’s buttons are off',await q.locator('[data-a=pst]:not([disabled]),[data-a=madd]:not([disabled]),[data-a=payall]:not([disabled])').count()===0&&await q.locator('#rows a[href*="wa.me"]').count()===0);await shot(q,'k5');
await nav(q,'circle/t2/info');ok('owner cannot delete a stopped circle',await q.locator('[data-a=cdel]').count()===0&&await q.locator('[data-a=cedit]:not([disabled])').count()===0);await nav(q,'home');ok('not among current circles',!(await txt(q)).includes('باقي على الدفع'));
await p.click('[data-a=crest]');await W(p,150);ok('restore asks first',(await txt(p,'#ask')).includes('إرجاع الجمعية'));await yes(p);ok('restored',(await txt(p,'.ctl')).includes('قائمة'));await nav(q,'circle/t2');await W(q);ok('owner can edit again',await q.locator('[data-a=pst]:not([disabled])').count()>5);
await p.click('[data-a=ccancel]');await W(p,150);t=await txt(p,'#ask');ok('cancel asks first',t.includes('إلغاء الجمعية')&&t.includes('لا يعيد أي مبلغ'));await yes(p);await W(q,300);ok('owner sees cancelled',(await txt(q)).includes('ألغى مدير التطبيق هذه الجمعية'));await nav(p,'all');ok('list says cancelled',(await txt(p,'.nbs')).replace(/\s/g,'').startsWith('#2ملغية'));
await nav(p,'circle/t2');await p.click('[data-a=crest]');await W(p,150);await yes(p);
// حذف صاحب الجمعية
await nav(q,'circles');await q.click('li:has-text("العائلة") [data-a=cdel]');await W(q,300);t=await txt(q,'#ask');ok('owner is warned, told admin keeps the data',t.includes('تختفي هذه الجمعية من حسابك')&&t.includes('يحتفظ مدير التطبيق'),t.slice(0,160));await shot(q,'k6');await q.click('#ask [data-a=aclose]');await W(q,150);ok('not deleted on refusal',(await txt(q)).includes('العائلة'));
await q.click('li:has-text("العائلة") [data-a=cdel]');await W(q,300);await yes(q);ok('gone for the owner',!(await txt(q,'.cl')).includes('العائلة'));await q.click('.toast button, #toast button');await W(q,400);ok('undo works',(await txt(q)).includes('العائلة'));
await q.click('li:has-text("العائلة") [data-a=cdel]');await W(q,300);await yes(q);await nav(q,'circle/t2');ok('owner cannot reopen by link',(await txt(q)).includes('غير موجودة'));
await nav(p,'all');ok('admin: same number, cancelled',(await txt(p,'.nbs')).replace(/\s/g,'').startsWith('#2ملغية'));await p.click('.nbs a:has-text("#2")');await W(p,500);t=await txt(p);ok('admin keeps all data',t.includes('حذفها صاحبها')&&t.includes('خالد')&&t.includes('دفع 6 من 10'),t.slice(0,200));await shot(p,'k7');await p.click('.ctl a[href="#money"]');await W(p,500);ok('admin opens its balances',(await txt(p)).includes('خالد')&&/#2/.test(await txt(p,'#csw option:checked')));
await nav(p,'circle/t2');await p.click('[data-a=crest]');await W(p,150);await yes(p);await nav(q,'circles');ok('back with the owner after restore',(await txt(q)).includes('العائلة'));
// محاولات مباشرة على البيانات خارج الواجهة
const hack=async(pg,f)=>pg.evaluate(async s=>{try{await (0,eval)('('+s+')')();return'allowed'}catch(e){return e.code||e.message}},f.toString());
await p.click('[data-a=cstop]');await W(p,150);await yes(p);
ok('data layer: owner cannot lift a stop',await hack(q,async()=>{const d=(await FB.getDoc(FB.doc(0,'circles/t2'))).data();delete d.st;delete d.stAt;await FB.setDoc(FB.doc(0,'circles/t2'),d)})==='permission-denied');
ok('data layer: owner cannot edit while stopped',await hack(q,()=>FB.setDoc(FB.doc(0,'circles/t2/periods/m0'),{pay:{}}))==='permission-denied');
ok('data layer: owner cannot erase for good',await hack(q,()=>FB.deleteDoc(FB.doc(0,'circles/t4')))==='permission-denied');
ok('data layer: owner cannot read numbers',await hack(q,()=>FB.getDocs(FB.collection(0,'reg')))==='permission-denied');
ok('data layer: owner cannot read another’s',await hack(q,()=>FB.getDoc(FB.doc(0,'circles/t3')))==='permission-denied');
ok('data layer: a number cannot be changed',await hack(p,()=>FB.setDoc(FB.doc(0,'reg/2'),{cid:'x'}))==='permission-denied');
await p.click('[data-a=crest]');await W(p,150);await yes(p);
// ٥: التسجيل بتأكيد البريد فقط
await q.evaluate(()=>document.querySelector('[data-a=out]').click());await W(q,400);await q.click('[data-a=ascr][data-i=register]');await W(q,200);ok('terms mention stopping and keeping data',/إلغائها أو إرجاعها/.test(await txt(q,'#ask'))&&/تبقى بياناتها كاملة/.test(await txt(q,'#ask')));await yes(q);await q.fill('#a-mail','hind@test.app');await q.fill('#a-pass','anything1');await q.fill('#a-name','هند');await shot(q,'k8');await q.click('#rf .btn.p');await W(q,900);
t=await txt(q);ok('asks to confirm email, no approval',t.includes('أكّد بريدك')&&t.includes('hind@test.app')&&!t.includes('المدير يستطيع')&&!t.includes('طلبك'),t.slice(0,160));await shot(q,'k9');await q.click('[data-a=recheck]');await W(q,300);ok('cannot enter before confirming',(await txt(q)).includes('أكّد بريدك'));
ok('data layer: unconfirmed cannot create',await hack(q,()=>FB.setDoc(FB.doc(0,'circles/zz'),{name:'x',owner:JSON.parse(localStorage['jt2.auth'])['hind@test.app'].uid}))==='permission-denied');
await q.click('[data-a=tkmail]');await W(q,5000);ok('gets in by itself after confirming',/ابدأ أول جمعية|لا توجد جمعيات بعد/.test(await txt(q)),(await txt(q)).slice(0,100));
await nav(q,'new');await q.fill('#c-name','جمعية هند');await q.fill('#c-val','20');await q.click('#cf .btn.p');await W(q,900);ok('new account creates a circle',q.url().includes('#new/2/')&&!(await txt(q)).includes('#'));
await nav(p,'all');ok('it gets the next number',(await txt(p,'.nbs')).replace(/\s/g,'').endsWith('#6قائمة'),await txt(p,'.nbs'));
await nav(p,'new');await p.fill('#c-name','جمعيتي الثانية');await p.fill('#c-val','20');await p.click('#cf .btn.p');await W(p,900);await nav(p,'circles');ok('admin’s new circle is #7 under mine',(await txt(p)).includes('#7')&&await p.locator('.cl>li').count()===2);
await p.click('li:has-text("الثانية") [data-a=cdel]');await W(p,300);await yes(p);t=await txt(p);ok('admin’s own deleted circle stays, restorable',t.includes('الثانية')&&t.includes('ملغية')&&await p.locator('[data-a=crest]').count()===1);
await nav(p,'users');t=await txt(p);ok('users page: numbers per person',/هند.*#6/.test(t)&&t.includes('لم يؤكّد بريده')&&!t.includes('العائلة'),t.slice(0,200));await shot(p,'k10');
await p.selectOption('li:has-text("هند") select','blocked');await W(q,600);ok('stopping an account still works',(await txt(q)).includes('الدخول متوقف'));
// ما لم يتغير يجب أن يبقى يعمل
await as(q,'مريم');await nav(q,'circle/t2');await W(q);await q.click('#rows li:has-text("خالد") [data-a=pst][data-s=paid]');await W(q);ok('payment still records',(await txt(q)).includes('دفع 7 من 10'));await q.click('.pan [data-a=swap]');await W(q,200);await yes(q);ok('change recipient still works',!(await txt(q,'.pan >> nth=0')).includes('مريم حسن'));
await q.click('[data-a=stmt] >> nth=0');await W(q,900);ok('private statement still opens',await q.locator('#dlg[open]').count()===1);await q.click('#dlg [data-a=close]');await nav(q,'circle/t2/order');await q.click('[data-a=draw]');await W(q,200);await yes(q);ok('draw still works',(await txt(q,'#toast')).includes('تمت القرعة'));await nav(q,'money');ok('balances still open',(await txt(q)).includes('في الصندوق الآن'));
for(const w of [320,390,768,1280])for(const h of ['home','circles','all','money','circle/t2','circle/t5','users']){await p.setViewportSize({width:w,height:800});await nav(p,h);const z=await p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]);if(z[0]>z[1])ok('fits '+w+' '+h,false)}
await p.setViewportSize({width:320,height:640});await nav(p,'all');await shot(p,'k11');await p.setViewportSize({width:1280,height:800});await nav(p,'circle/t2');await W(p);await shot(p,'k12');
await p.click('[data-a=lang]');await nav(p,'all');t=await txt(p);ok('English',/Active/.test(t)&&/Cancelled/.test(t)&&!/[\u0600-\u06ff]/.test(t),t.slice(0,120));
console.log('failed',bad,'| page errors',errs,'| outside hosts',[...new Set(out)]);await b.close();sv.close();
