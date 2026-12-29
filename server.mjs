import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=path.dirname(fileURLToPath(import.meta.url));
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png'};
const assets=new Set(['index.html','style.css','theme.css','app.js','motion.js','dashboard.js','adaptive.js','sw.js','manifest.webmanifest','icon.png','icon512.png']);
const json=(res,status,obj)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(obj))};
const server=http.createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost');
  if(req.method==='POST'&&url.pathname==='/api/coach'){
   if(!process.env.OPENAI_API_KEY)return json(res,503,{error:'AI is not configured'});
   let chunks=[],size=0;
   for await(const chunk of req){size+=chunk.length;if(size>3000000)return json(res,413,{error:'Request too large'});chunks.push(chunk)}
   let data;try{data=JSON.parse(Buffer.concat(chunks).toString())}catch{return json(res,400,{error:'Invalid request'})}
   const photo=typeof data.photo==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(data.photo)?data.photo:null;
   const summary={profile:data.profile,metrics:data.metrics,recovery:data.recovery,workouts:data.workouts};
   const content=[{type:'input_text',text:'Review this training log for general fitness coaching. Give concise, practical suggestions and explain whether to rest, reduce volume or continue the existing plan. Do not diagnose, estimate body fat from photos, or prescribe extreme diets. Photo observations, if present, must be limited to visible non-medical details. Data: '+JSON.stringify(summary)}];
   if(photo)content.push({type:'input_image',image_url:photo});
   const response=await fetch('https://api.openai.com/v1/responses',{method:'POST',headers:{Authorization:'Bearer '+process.env.OPENAI_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({model:process.env.OPENAI_MODEL||'gpt-4.1-mini',store:false,input:[{role:'user',content}],max_output_tokens:600})});
   if(!response.ok)return json(res,502,{error:'AI provider unavailable'});
   const result=await response.json();
   const review=(result.output||[]).flatMap(x=>x.content||[]).filter(x=>x.type==='output_text').map(x=>x.text).join('\n');
   return review?json(res,200,{review}):json(res,502,{error:'No review returned'});
  }
  if(req.method!=='GET'&&req.method!=='HEAD')return json(res,405,{error:'Method not allowed'});
  let file=url.pathname==='/'?'index.html':decodeURIComponent(url.pathname.slice(1));
  if(!assets.has(file))return json(res,404,{error:'Not found'});
  const body=await readFile(path.join(root,file));
  res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});
  res.end(req.method==='HEAD'?undefined:body);
 }catch{if(!res.headersSent)json(res,500,{error:'Request failed'});else res.end()}
});
const host=process.env.RENDER?'0.0.0.0':'127.0.0.1';
server.listen(Number(process.env.PORT||8787),host,()=>console.log('GymMate listening on port '+(process.env.PORT||8787)));
