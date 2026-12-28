import sys,re
R=lambda f:open(f).read()
head=R('head.html');act=R('actions.js').replace('PRINTACT',R('printact.js').rstrip().rstrip(',')+',')
pr=R('print.js');i=pr.index('async function save(filename,data){');j=pr.index('\n',i);pr=pr[:i]+pr[j+1:]
js=R('core.js')+R('pages.js')+R('forms.js')+pr+act+R('cloud.js')
i=js.rindex('start();');js=js[:i]+R('full.js')+js[i:]
cfg=sys.argv[1];out=sys.argv[2];test='--test' in sys.argv
js=re.sub(r'const FBC=.*?;\n','const FBC='+(cfg if cfg!='-' else 'null')+';\n',js,count=1)
if test:
    assert '/*EMU*/' in js;js=js.replace('/*EMU*/',"FB.connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});")
    i=js.rindex('start();');js=js[:i]+"window.__t={get M(){return M},get role(){return role},get scr(){return scr},get cid(){return cid},srv,A,list,cs,live,calc,msgFor,memberRep,waNum,ibanOk,ui,stage};"+js[i:]
ven=R('vendor.min.js').replace('</script','<\\/script')
# النسخة التجريبية: بلا Firebase وبلا إعدادات المشروع الحقيقي
if '--kit' in sys.argv:
    t=R('srv.mjs');r=t[t.index('const role=a=>'):t.index('export const server=')].replace('export ','')
    ven=R('testfb.js').replace('RULES',r)
    i=js.rindex('start();');js=js[:i]+R('testkit.js')+js[i:]
    js=re.sub(r'const FBC=.*?;\n','const FBC={test:1};\n',js,count=1)
    head=head.replace('<head>','<head>\n<meta name="robots" content="noindex">',1)
s=head+'<script>'+ven+'</script>\n<script>\n{\n'+js+'}\n</script>\n</body>\n</html>\n'
if '--kit' in sys.argv: assert not re.search('jamiya-98a11|AIza|googleapis\\.com/(?!css)|firebaseapp|firestore\\.googleapis',s),'real project found in test build'
open(out,'w').write(s);print(out,len(s))
