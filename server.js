const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const F=path.join(process.env.DATA_DIR||__dirname,'data.json');
let D={};try{D=JSON.parse(fs.readFileSync(F,'utf8'))}catch(e){}
const sessions=new Map(),ACCESS=process.env.SAM_ACCESS_CODE||'';
const validSession=q=>{const h=q.headers.authorization||'',m=h.match(/^Bearer ([a-f0-9]{64})$/);if(!m)return false;const exp=sessions.get(m[1]);if(!exp)return false;if(exp<Date.now()){sessions.delete(m[1]);return false}return true};
let tm=0;const save=()=>{clearTimeout(tm);tm=setTimeout(()=>fs.writeFile(F,JSON.stringify(D),()=>{}),500)};
const C=new Set(),bc=o=>{const s='data: '+JSON.stringify(o)+'\n\n';C.forEach(r=>r.write(s))};
const body=q=>new Promise(r=>{let b='';q.on('data',c=>b+=c);q.on('end',()=>{try{r(JSON.parse(b))}catch(e){r({})}})});
http.createServer(async(q,s)=>{
  const u=q.url.split('?')[0];
  if(u=='/api/auth'&&q.method=='POST'){
    const b=await body(q);if(!ACCESS){s.writeHead(503);return s.end('Set SAM_ACCESS_CODE on the server first')}
    const a=Buffer.from(String(b.code||'')),z=Buffer.from(ACCESS);
    if(a.length!==z.length||!crypto.timingSafeEqual(a,z)){s.writeHead(401);return s.end('Invalid access code')}
    const token=crypto.randomBytes(32).toString('hex');sessions.set(token,Date.now()+12*60*60*1000);
    s.writeHead(200,{'Content-Type':'application/json'});return s.end(JSON.stringify({token}))}
  if(u=='/api/stream'){
    s.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache','Connection':'keep-alive','X-Accel-Buffering':'no'});
    const docs={};for(const k in D)if(k[0]!='_')docs[k]=D[k];
    s.write('data: '+JSON.stringify({t:'init',docs})+'\n\n');C.add(s);
    const h=setInterval(()=>s.write(': ping\n\n'),20000);q.on('close',()=>{clearInterval(h);C.delete(s)});return}
  if(u=='/api/set'||u=='/api/del'){
    if(!validSession(q)){s.writeHead(401);return s.end('Sign in required')}
    const b=await body(q);if(typeof b.p!='string'||b.p[0]=='_'){s.writeHead(400);return s.end()}
    if(u=='/api/set')D[b.p]=b.d;else delete D[b.p];
    save();bc({t:u=='/api/set'?'set':'del',p:b.p,d:b.d});s.writeHead(200);return s.end('ok')}
  if(u=='/api/owner'){
    if(!validSession(q)){s.writeHead(401);return s.end('Sign in required')}
    const b=await body(q);if(!D._owner&&b.d){D._owner=b.d;save()}
    s.writeHead(200,{'Content-Type':'application/json'});return s.end(JSON.stringify({owner:!!b.d&&D._owner===b.d}))}
  if(u=='/api/music'){
    const dir=path.join(__dirname,'music'),preferred=['duong-den-ngay-vinh-quang.mp3','luu-nien.mp3','khong-mon-dang-ho-doi-remix.mp3'];
    fs.readdir(dir,(e,names)=>{
      const files=(e?[]:names.filter(n=>n===path.basename(n)&&/\.mp3$/i.test(n))).sort((a,b)=>{const ai=preferred.indexOf(a),bi=preferred.indexOf(b);return (ai<0?preferred.length:ai)-(bi<0?preferred.length:bi)||a.localeCompare(b)});
      const tracks=files.map(file=>({file,name:path.parse(file).name.replace(/[-_]+/g,' '),url:'/music/'+encodeURIComponent(file)}));
      s.writeHead(200,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});s.end(JSON.stringify(tracks))
    });return
  }
  if(u.startsWith('/music/')){
    let name='';try{name=decodeURIComponent(u.slice('/music/'.length))}catch(e){}
    if(!name||name!==path.basename(name)||name.includes('\\')||!/\.mp3$/i.test(name)){s.writeHead(404);return s.end('Not found')}
    const audioFile=path.join(__dirname,'music',name);
    fs.stat(audioFile,(e,st)=>{if(e||!st.isFile()){s.writeHead(404);return s.end('Not found')}const m=(q.headers.range||'').match(/^bytes=(\d*)-(\d*)$/);let start=0,end=st.size-1;if(m){start=m[1]?Number(m[1]):0;end=m[2]?Math.min(Number(m[2]),st.size-1):end;if(start>end||start>=st.size){s.writeHead(416,{'Content-Range':'bytes */'+st.size});return s.end()}s.writeHead(206,{'Content-Type':'audio/mpeg','Content-Length':end-start+1,'Content-Range':'bytes '+start+'-'+end+'/'+st.size,'Accept-Ranges':'bytes','Cache-Control':'public, max-age=300'})}else s.writeHead(200,{'Content-Type':'audio/mpeg','Content-Length':st.size,'Accept-Ranges':'bytes','Cache-Control':'public, max-age=300'});fs.createReadStream(audioFile,{start,end}).pipe(s)});return
  }
  if(u=='/'||u=='/index.html'){
    fs.readFile(path.join(__dirname,'index.html'),(e,x)=>{s.writeHead(e?404:200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache'});s.end(x)});return}
  s.writeHead(404);s.end();
}).listen(process.env.PORT||3000);

const flush=()=>{try{fs.writeFileSync(F,JSON.stringify(D))}catch(e){}process.exit(0)};process.on('SIGTERM',flush);process.on('SIGINT',flush);
