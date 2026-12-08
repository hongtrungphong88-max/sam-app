const http=require('http'),fs=require('fs'),path=require('path');
const F=path.join(process.env.DATA_DIR||__dirname,'data.json');
let D={};try{D=JSON.parse(fs.readFileSync(F,'utf8'))}catch(e){}
let tm=0;const save=()=>{clearTimeout(tm);tm=setTimeout(()=>fs.writeFile(F,JSON.stringify(D),()=>{}),500)};
const C=new Set(),bc=o=>{const s='data: '+JSON.stringify(o)+'\n\n';C.forEach(r=>r.write(s))};
const body=q=>new Promise(r=>{let b='';q.on('data',c=>b+=c);q.on('end',()=>{try{r(JSON.parse(b))}catch(e){r({})}})});
http.createServer(async(q,s)=>{
  const u=q.url.split('?')[0];
  if(u=='/api/stream'){
    s.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache','Connection':'keep-alive','X-Accel-Buffering':'no'});
    const docs={};for(const k in D)if(k[0]!='_')docs[k]=D[k];
    s.write('data: '+JSON.stringify({t:'init',docs})+'\n\n');C.add(s);
    const h=setInterval(()=>s.write(': ping\n\n'),20000);q.on('close',()=>{clearInterval(h);C.delete(s)});return}
  if(u=='/api/set'||u=='/api/del'){
    const b=await body(q);if(typeof b.p!='string'||b.p[0]=='_'){s.writeHead(400);return s.end()}
    if(u=='/api/set')D[b.p]=b.d;else delete D[b.p];
    save();bc({t:u=='/api/set'?'set':'del',p:b.p,d:b.d});s.writeHead(200);return s.end('ok')}
  if(u=='/api/owner'){
    const b=await body(q);if(!D._owner&&b.d){D._owner=b.d;save()}
    s.writeHead(200,{'Content-Type':'application/json'});return s.end(JSON.stringify({owner:!!b.d&&D._owner===b.d}))}
  if(u=='/'||u=='/index.html'){
    fs.readFile(path.join(__dirname,'index.html'),(e,x)=>{s.writeHead(e?404:200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache'});s.end(x)});return}
  s.writeHead(404);s.end();
}).listen(process.env.PORT||3000);

const flush=()=>{try{fs.writeFileSync(F,JSON.stringify(D))}catch(e){}process.exit(0)};process.on('SIGTERM',flush);process.on('SIGINT',flush);
