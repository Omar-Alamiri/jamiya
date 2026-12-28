import {chromium} from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const p=await b.newPage();await p.goto('file:///home/claude/v2/test.html');await p.waitForTimeout(800);
console.log(await p.evaluate(()=>{const {calc,waNum,ibanOk,stage}=window.__t,bad=[];let R=7;const rnd=n=>{R=(R*1103515245+12345)%2147483648;return R%n};
 const D=(m,d=1)=>{const x=new Date(Date.UTC(2026,m,d));return x.toISOString().slice(0,10)};
 for(let t=0;t<400;t++){const n=2+rnd(12),U=1000,v=(1+rnd(400))*[1,.5,.25][rnd(3)],mem=[...Array(n+3).keys()].map(i=>({id:'m'+i,name:'n'+i})),st=rnd(20),c={start:D(st),end:D(st+n-1),value:v,cur:'BHD'};
  const sh=[...Array(n).keys()].map(i=>({id:'s'+i,no:i+1,period:i,holders:rnd(4)?[{m:'m'+rnd(n),w:1}]:[{m:'m'+n,w:1+rnd(3)},{m:'m'+(n+1),w:1}],got:{}})),per={};
  let col=0,out=0;for(let i=0;i<n;i++)per[i]={pay:{}};
  let m=calc(c,mem,sh,per);mem.forEach(x=>{const d=m.due[x.id];if(!d)return;for(let i=0;i<n;i++){const k=rnd(5);if(k===0){per[i].pay[x.id]={a:d/U,d:c.start};col+=d}else if(k===1){const a=1+rnd(d);per[i].pay[x.id]={a:a/U,d:c.start};col+=a}else if(k===2)per[i].pay[x.id]={a:0,until:'2099-01-01'};else if(k===3)per[i].pay[x.id]={a:0,until:D(st+i,5)}}});
  m.shares.forEach(s=>s.H.forEach(h=>{const k=rnd(3);const g=k===0?h.tot:k===1?1+rnd(h.tot):0;if(g){sh.find(x=>x.id===s.id).got[h.m]={a:g/U,d:c.start};out+=g}}));
  m=calc(c,mem,sh,per);const now=new Date().toISOString().slice(0,10);
  if(m.bal!==col-out)bad.push('bal');if(m.R[n-1].close!==col-out)bad.push('close');if(m.all!==m.V*n)bad.push('all');
  let late=0;m.R.forEach(r=>mem.forEach(x=>{const y=r.pay[x.id],e=per[r.i].pay[x.id],by=e&&e.until&&e.until>r.date?e.until:r.date;const rem=Math.max(0,y.due-y.a);if(by<now)late+=rem;if(y.due&&(y.st==='paid')!==(rem===0))bad.push('paid');if(e&&e.until==='2099-01-01'&&y.st!=='wait')bad.push('wait '+y.st);if(y.st==='late'&&!(by<now))bad.push('late')}));if(late!==m.late)bad.push('latesum');
  m.shares.forEach(s=>{if(s.H.reduce((a,h)=>a+h.tot,0)!==m.V*n)bad.push('tot');s.H.forEach(h=>{if(h.full!==(!!h.got&&h.rem===0))bad.push('full');if(h.rem!==h.tot-(h.got?h.got.a:0))bad.push('rem')});if(s.done!==s.H.every(h=>h.full))bad.push('done')})}
 const w=[['33001234','BHD','97333001234'],['٣٣٠٠١٢٣٤','BHD','97333001234'],['+966 50 123 4567','BHD','966501234567'],['0097333001234','BHD','97333001234'],['97333001234','BHD','97333001234'],['0501234567','SAR','966501234567'],['501234567','SAR','966501234567'],['0501234567','AED','971501234567'],['01012345678','EGP','201012345678'],['07901234567','JOD','7901234567']];w.forEach(([a,c,x])=>{const g=waNum(a,c);if(g!==x)bad.push(`wa ${a} ${c} ${g}`)});
 if(!ibanOk('BH67 BMAG 0000 1299 1234 56')||ibanOk('BH67BMAG00001299123457')||!ibanOk('SA0380000000608010167519')||ibanOk('123'))bad.push('iban');
 const T=new Date(),q=(m,d)=>new Date(Date.UTC(T.getFullYear(),T.getMonth()+m,d)).toISOString().slice(0,10);if(stage({start:q(1,1),end:q(5,1)})!=='next'||stage({start:q(-2,1),end:q(0,1)})!=='now'||stage({start:q(-5,1),end:q(-2,1)})!=='past')bad.push('stage');
 return bad.length?bad.slice(0,10):'ALL OK'}));await b.close();
