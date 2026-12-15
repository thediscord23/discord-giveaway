import {getStore} from '@netlify/blobs';
import crypto from 'node:crypto';
import {isAdmin,sameOrigin} from './auth-util.mjs';
const answer=(code,data)=>new Response(JSON.stringify(data),{status:code,headers:{'content-type':'application/json','cache-control':'no-store'}});
export default async function(req){
 if(req.method!=='POST')return answer(405,{error:'Method not allowed'});
 if(!isAdmin(req))return answer(401,{error:'Admin login required'});
 if(!sameOrigin(req))return answer(403,{error:'Origin rejected'});
 try{
  const {requestNumber,confirm}=await req.json();
  if(confirm!==true||!/^REQ-\d{6}$/.test(requestNumber||''))return answer(400,{error:'Confirm an approved request number'});
  const store=getStore({name:'discord-giveaway',consistency:'strong'});
  const key='request:'+requestNumber;
  const row=await store.get(key,{type:'json'});
  if(!row)return answer(404,{error:'Request not found'});
  if(row.status!=='approved')return answer(409,{error:'Only approved requests can receive links'});
  // Rotating the token does not change any ticket allocations.
  const token=crypto.randomBytes(32).toString('hex');
  row.accessTokenHash=crypto.createHash('sha256').update(token).digest('hex');
  delete row.accessToken;
  row.accessUpdated=new Date().toISOString();
  await store.setJSON(key,row);
  const url=new URL('/my-tickets.html',req.url);
  url.hash='request='+encodeURIComponent(requestNumber)+'&key='+encodeURIComponent(token);
  return answer(200,{requestNumber,customerLink:url.href,ticketCount:(row.tickets||[]).length});
 }catch(e){console.error('customer-access failed',e);return answer(500,{error:'Unable to create link'});}
}
