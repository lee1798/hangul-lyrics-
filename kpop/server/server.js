// Run: node server.js  (no packages needed). Has no login: keep it on your own network until you add one.
const http=require('http'),fs=require('fs');
const read=(f,d)=>fs.existsSync(f)?JSON.parse(fs.readFileSync(f)):d;
const catalog=read('catalog.json',{songs:[],artists:[]});
const db=read('db.json',{comments:[],requests:[],translations:[]});
const send=(res,code,body)=>{res.writeHead(code,{'Content-Type':'application/json','Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Content-Type'});res.end(JSON.stringify(body));};
http.createServer((req,res)=>{
  const url=new URL(req.url,'http://x'),kind=url.pathname.slice(1);
  if(req.method==='OPTIONS')return send(res,204,{});
  if(req.method==='GET'&&kind==='catalog')return send(res,200,catalog);
  if(!Object.hasOwn(db,kind))return send(res,404,{error:'Not found'});
  if(req.method==='GET'){const id=url.searchParams.get('id');return send(res,200,db[kind].filter(x=>String(x.id)===id));}
  if(req.method!=='POST')return send(res,405,{error:'Not allowed'});
  let body='';
  req.on('data',d=>{body+=d;if(body.length>20000)req.destroy();});
  req.on('end',()=>{try{const {id,text}=JSON.parse(body);
    if(typeof text!=='string'||!text.trim())throw 0;
    db[kind].push({id,text,at:Date.now()});fs.writeFileSync('db.json',JSON.stringify(db));send(res,201,{ok:true});
  }catch{send(res,400,{error:'Bad request'});}});
}).listen(3000,()=>console.log('http://localhost:3000'));
