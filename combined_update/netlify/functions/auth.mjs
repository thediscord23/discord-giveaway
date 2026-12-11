import crypto from 'node:crypto';
import {isAdmin,sessionCookie,clearCookie,sameOrigin} from './auth-util.mjs';
const respond=(status,data,cookie)=>new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json','cache-control':'no-store',...(cookie?{'set-cookie':cookie}:{})}});
export default async function(req){
 const action=new URL(req.url).searchParams.get('action');
 if(req.method==='GET')return respond(200,{authenticated:isAdmin(req)});
 if(req.method!=='POST'||!sameOrigin(req))return respond(403,{error:'Forbidden'});
 if(action==='logout')return respond(200,{authenticated:false},clearCookie());
 if(action!=='login')return respond(400,{error:'Unknown action'});
 if(!process.env.ADMIN_KEY)return respond(503,{error:'ADMIN_KEY not configured on Netlify'});
 let key='';try{key=String((await req.json()).key||'')}catch{return respond(400,{error:'Invalid request'})}
 const a=Buffer.from(key),b=Buffer.from(process.env.ADMIN_KEY);
 if(a.length!==b.length||!crypto.timingSafeEqual(a,b))return respond(401,{error:'Incorrect admin key'});
 return respond(200,{authenticated:true},sessionCookie());
}
