/* بديل محلي لـ Firebase: لا يتصل بأي خادم. كل شيء في هذا المتصفح فقط */
(()=>{
  const K='jt3.db',KA='jt3.auth',KS='jt3.me',mem_={},gS=(s,k)=>{try{return s().getItem(k)}catch(e){return mem_[k]??null}},pS=(s,k,v)=>{mem_[k]=v;try{v==null?s().removeItem(k):s().setItem(k,v)}catch(e){}},L=()=>localStorage,S_=()=>sessionStorage;
  let DB=new Map(JSON.parse(gS(L,K)||'[]')),AC=JSON.parse(gS(L,KA)||'{}'),cur=null,authCb=null;const subs=new Set(),err=c=>Object.assign(new Error(c),{code:c}),wait=()=>new Promise(r=>setTimeout(r,15)),cp=x=>x==null?null:JSON.parse(JSON.stringify(x));
  try{['jt.db','jt.auth','jt2.db','jt2.auth'].forEach(k=>localStorage.removeItem(k))}catch(e){}
  const saveDB=()=>pS(L,K,JSON.stringify([...DB])),saveAC=()=>pS(L,KA,JSON.stringify(AC));
RULES
  const who=()=>cur&&{uid:cur.uid,email:cur.email,v:cur.emailVerified};
  const snap=(id,v)=>({id,exists:()=>v!=null,data:()=>v==null?undefined:cp(v),metadata:{fromCache:false}}),qs=l=>({docs:l.map(([i,v])=>snap(i,v)),metadata:{fromCache:false}});
  const read=r=>{if(!allow(r.c?'list':'get',r.p,who(),null,r.w))throw err('permission-denied');if(!r.c)return DB.get(r.p)??null;return[...DB].filter(([k,v])=>k.startsWith(r.p+'/')&&!k.slice(r.p.length+1).includes('/')&&(!r.w||v[r.w.f]===r.w.v)).map(([k,v])=>[k.slice(r.p.length+1),v])};
  const tell=()=>subs.forEach(s=>s()),fresh=()=>{DB=new Map(JSON.parse(gS(L,K)||'[]'))},write=async l=>{await wait();fresh();const ov=new Map(l.map(([p,b])=>[p,cp(b)]));if(![...ov].every(([k,v])=>allow('write',k,who(),v,null,ov)))throw err('permission-denied');ov.forEach((v,k)=>v?DB.set(k,v):DB.delete(k));saveDB();tell()};
  const user=a=>({uid:a.uid,email:a.email,displayName:a.name||'',emailVerified:!!a.v,async getIdToken(){return''},async getIdTokenResult(){return{claims:{email_verified:this.emailVerified}}},async reload(){const x=AC[a.email];if(x)this.emailVerified=!!x.v}});
  const login=a=>{cur=a?user(a):null;pS(S_,KS,a?a.email:null);authCb&&authCb(cur)},mail=m=>String(m).trim().toLowerCase();
  addEventListener('storage',e=>{if(e.key===K&&e.newValue){DB=new Map(JSON.parse(e.newValue||'[]'));tell()}if(e.key===KA)AC=JSON.parse(e.newValue||'{}')});
  window.FB={
    initializeApp:()=>({}),initializeAuth:()=>({}),initializeFirestore:()=>({}),indexedDBLocalPersistence:0,browserLocalPersistence:0,
    onAuthStateChanged(a,f){authCb=f;setTimeout(()=>login(AC[gS(S_,KS)]||null),30)},
    async createUserWithEmailAndPassword(a,m,p){await wait();m=mail(m);if(AC[m])throw err('auth/email-already-in-use');AC[m]={uid:'t'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),email:m,name:'',v:false};saveAC();login(AC[m]);return{user:cur}},
    async signInWithEmailAndPassword(a,m){await wait();m=mail(m);if(!AC[m])throw err('auth/invalid-credential');login(AC[m]);return{user:cur}},
    async sendPasswordResetEmail(){await wait()},async sendEmailVerification(){await wait()},async updateProfile(u,o){if(AC[u.email]){AC[u.email].name=o.displayName||'';u.displayName=o.displayName||'';saveAC()}},async signOut(){login(null)},
    doc:(f,p)=>({p}),collection:(f,p)=>({p,c:1}),query:(c,w)=>({...c,w}),where:(f,o,v)=>({f,v}),
    async getDoc(r){await wait();return snap(r.p.split('/').pop(),read(r))},async getDocs(r){await wait();return qs(read(r))},
    setDoc:(r,b)=>write([[r.p,b]]),updateDoc:(r,b)=>{fresh();return write([[r.p,{...DB.get(r.p),...b}]])},deleteDoc:r=>write([[r.p,null]]),writeBatch(){const l=[];return{set:(r,b)=>l.push([r.p,b]),update:(r,b)=>l.push([r.p,b,1]),delete:r=>l.push([r.p,null]),commit:()=>{fresh();return write(l.map(([p,b,m])=>[p,m?{...DB.get(p),...b}:b]))}}},
    onSnapshot(r,o,n,e){if(typeof o==='function'){e=n;n=o}let last;const f=()=>{let v;try{v=read(r)}catch(x){subs.delete(f);setTimeout(()=>e&&e(x),0);return}const j=JSON.stringify(v);if(j===last)return;last=j;setTimeout(()=>subs.has(f)&&n(r.c?qs(v):snap(r.p.split('/').pop(),v)),0)};subs.add(f);setTimeout(()=>subs.has(f)&&f(),10);return()=>subs.delete(f)},
    test:{empty:()=>!Object.keys(AC).length,accounts:()=>Object.values(AC),me:()=>cur&&cur.email,login:m=>login(AC[m]||null),seed(d,a){DB=new Map(Object.entries(d));AC=Object.fromEntries(a.map(x=>[x.email,x]));saveDB();saveAC()},role:u=>DB.get('users/'+u)?.role,out(){pS(S_,KS,null)},rename(u,n,k){const d=DB.get('users/'+u);if(!d||d.name===n)return;DB.delete('names/'+d.key);DB.set('names/'+k,{uid:u});DB.set('users/'+u,{...d,name:n,key:k});for(const a of Object.values(AC))if(a.uid===u)a.name=n;saveDB();saveAC()},confirm(){const x=cur&&AC[cur.email];if(x){x.v=true;saveAC()}}}
  };
})();
