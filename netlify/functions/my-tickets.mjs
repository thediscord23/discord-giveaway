import {getStore} from '@netlify/blobs';
import crypto from 'node:crypto';
const reply=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json','cache-control':'no-store','referrer-policy':'no-referrer'}});
const equal=(a,b)=>{const x=Buffer.from(String(a)),y=Buffer.from(String(b));return x.length===y.length&&crypto.timingSafeEqual(x,y)};
export default async function(req){
 if(req.method!=='POST')return reply({error:'Method not allowed'},405);
 const origin=req.headers.get('origin');if(origin&&origin!==new URL(req.url).origin)return reply({error:'Forbidden'},403);
 try{
 const b=await req.json();const number=String(b.number||'').trim(),token=String(b.token||'').trim();
 if(!/^REQ-\d{6}$/.test(number)||!/^(?:[a-f0-9]{20}|[a-f0-9]{64})$/.test(token))return reply({error:'Invalid access details'},400);
 const db=getStore({name:'discord-giveaway',consistency:'strong'});
 const row=await db.get('request:'+number,{type:'json'});
 if(!row||!(row.accessTokenHash ? equal(row.accessTokenHash,crypto.createHash('sha256').update(token).digest('hex')) : equal(row.accessToken||'',token)))return reply({error:'Request not found or access details incorrect'},404);
 const tickets=await Promise.all((row.tickets||[]).map(n=>db.get('ticket:'+n,{type:'json'})));
 const safe=tickets.filter(Boolean).map(t=>({number:t.number,holder:t.holder,valid:!!t.valid,gift:!!t.gift,anonymous:!!t.anonymous,theme:t.theme,delivered:!!t.delivered,reference:t.reference,verifyToken:t.token}));
 return reply({number:row.number,status:row.status,requested:row.qty,created:row.created,tickets:safe});
 }catch(e){console.error(e);return reply({error:'Unable to load tickets'},500)}
}
