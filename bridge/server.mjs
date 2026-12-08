import http from 'node:http';import {readFileSync} from 'node:fs';import {timingSafeEqual} from 'node:crypto';import {State,valid} from './state.mjs';import {DiscordIPC} from './discord.mjs';
const config=JSON.parse(readFileSync(new URL('./config.json',import.meta.url),'utf8'));
if(!/^\d{16,22}$/.test(config.clientId)||!/^[a-f0-9]{64}$/.test(config.token))throw Error('Invalid config');
const state=new State(),rpc=new DiscordIPC(config.clientId);let last='',busy=false,attempt=0;
function authorized(req){const a=Buffer.from(req.headers.authorization||''),b=Buffer.from('Bearer '+config.token);return a.length===b.length&&timingSafeEqual(a,b);}
const server=http.createServer(async(req,res)=>{
 const reply=(status,body)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(body));};
 if(req.method!=='POST'||req.url!=='/activity')return reply(404,{error:'Not found'});
 if(!authorized(req))return reply(401,{error:'Unauthorized'});
 if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))return reply(415,{error:'JSON required'});
 try{let body='';for await(const chunk of req){body+=chunk;if(body.length>2048){req.destroy();return;}}const {source,app}=JSON.parse(body);if(!valid(source,app))return reply(400,{error:'Invalid activity'});state.update(source,app);reply(200,{ok:true,discordConnected:rpc.ready});}catch{reply(400,{error:'Invalid JSON'});}
});
server.requestTimeout=5000;server.headersTimeout=5000;server.listen(17389,'127.0.0.1',()=>console.log('ActivitySync bridge on 127.0.0.1:17389'));
setInterval(async()=>{rpc.connect();if(!rpc.ready||busy||Date.now()-attempt<4000)return;const a=state.current();const key=JSON.stringify([rpc.generation,a?.source,a?.app,a?.started]);if(key===last)return;busy=true;attempt=Date.now();try{await rpc.set(a?{details:('Using '+a.app).slice(0,128),state:a.source==='android'?'Android':'Chrome',timestamps:{start:Math.floor(a.started/1000)},instance:false}:null);last=key;}catch(e){console.error('Discord:',e.message);}finally{busy=false;}},1500);
