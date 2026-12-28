import {chromium} from 'playwright-core';import fs from 'fs';
const F='node_modules/@fontsource/',b64=f=>fs.readFileSync(f).toString('base64');let css='';
for(const [fam,dir,ws] of [['IBM Plex Sans Arabic','ibm-plex-sans-arabic',[400,500,600,700]],['Alexandria','alexandria',[500,600,700]]])for(const w of ws)for(const [sub,r] of [['arabic','U+0600-06FF,U+200C-200E,U+FB50-FDFF,U+FE70-FEFC'],['latin','U+0000-00FF,U+2000-206F']])css+=`@font-face{font-family:"${fam}";font-weight:${w};src:url(data:font/woff2;base64,${b64(`${F}${dir}/files/${dir}-${sub}-${w}-normal.woff2`)});unicode-range:${r}}`;
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const c=await b.newContext({viewport:{width:390,height:900},deviceScaleFactor:2});await c.route(/fonts\.googleapis/,r=>r.fulfill({contentType:'text/css',body:css}));const p=await c.newPage();const e=[];p.on('pageerror',x=>e.push(x.message));
await p.goto('file:///home/claude/v2/final.html');await p.waitForTimeout(2500);console.log('login',await p.locator('#lf').count(),(await p.textContent('#ft')).trim());await p.screenshot({path:'z0.png'});
await p.click('[data-a=ascr][data-i=register]');await p.waitForTimeout(300);console.log((await p.textContent('#at')));await p.click('[data-a=aclose]');await p.waitForTimeout(200);
await p.click('[data-a=demo]');await p.waitForTimeout(700);await p.addStyleTag({content:'.demo{display:none!important}'});
for(const [i,h,y] of [[1,'home',0],[2,'circle/demo',0],[3,'circle/demo',760],[4,'circle/demo/order',0],[5,'money',0]]){await p.evaluate(x=>location.hash=x,h);await p.waitForTimeout(400);await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(200);await p.screenshot({path:`z${i}.png`})}
console.log('errors',e);await b.close();
