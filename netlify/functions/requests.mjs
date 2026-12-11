import {isAdmin, sameOrigin} from './auth-util.mjs';
import { getStore } from "@netlify/blobs";
import crypto from "node:crypto";

const headers={"content-type":"application/json; charset=utf-8","cache-control":"no-store","access-control-allow-origin":"*","access-control-allow-headers":"content-type,x-admin-key","access-control-allow-methods":"GET,POST,PATCH,OPTIONS"};
const out=(status,body)=>new Response(JSON.stringify(body),{status,headers});
const clean=(v,n=80)=>String(v??"").trim().slice(0,n);
const id=(prefix)=>`${prefix}-${crypto.randomInt(100000,1000000)}`;
const token=()=>crypto.randomBytes(10).toString("hex");
const auth=isAdmin;

export default async (req)=>{
  if(['POST','PATCH','PUT','DELETE'].includes(req.method)&&!sameOrigin(req))return new Response(JSON.stringify({error:'Origin rejected'}),{status:403,headers:{'content-type':'application/json'}});
  if(req.method==="OPTIONS") return new Response("",{status:204,headers});
  const store=getStore({name:"discord-giveaway",consistency:"strong"});
  try{
    if(req.method==="POST"){
      const b=await req.json();
      const requester=clean(b.requester,50), type=b.type==="gift"?"gift":"self", recipient=clean(b.recipient,50);
      const qty=Math.max(1,Math.min(20,Number.parseInt(b.qty)||1));
      if(!requester) return out(400,{error:"Discord name is required."});
      if(type==="gift"&&!recipient) return out(400,{error:"Recipient Discord name is required."});
      const number=id("REQ"), accessToken=token();
      const row={number,requester,qty,type,recipient:type==="gift"?recipient:"",anonymous:type==="gift"&&b.anonymous===true,theme:["classic","midnight","rose","frost"].includes(b.theme)?b.theme:"classic",status:"pending",created:new Date().toISOString(),tickets:[],accessToken};
      await store.setJSON(`request:${number}`,row,{onlyIfNew:true});
      return out(201,{number,status:"pending",accessToken});
    }
    if(req.method==="GET"){
      const url=new URL(req.url), number=clean(url.searchParams.get("number"),20), accessToken=clean(url.searchParams.get("token"),80);
      if(number){
        const row=await store.get(`request:${number}`,{type:"json"});
        if(!row) return out(404,{error:"Request not found."});
        if(!auth(req)&&row.accessToken!==accessToken) return out(401,{error:"Not authorised."});
        const safe=auth(req)?row:{number:row.number,status:row.status,tickets:row.tickets,created:row.created};
        return out(200,safe);
      }
      if(!auth(req)) return out(401,{error:"Admin key required."});
      const {blobs}=await store.list({prefix:"request:"});
      const rows=(await Promise.all(blobs.map(x=>store.get(x.key,{type:"json"})))).filter(Boolean).sort((a,b)=>b.created.localeCompare(a.created));
      return out(200,{requests:rows});
    }
    if(req.method==="PATCH"){
      if(!auth(req)) return out(401,{error:"Admin key required."});
      const b=await req.json(), number=clean(b.number,20), action=b.action;
      const row=await store.get(`request:${number}`,{type:"json"});
      if(!row) return out(404,{error:"Request not found."});
      if(row.status!=="pending") return out(409,{error:"Request has already been reviewed."});
      if(action==="deny") row.status="denied";
      else if(action==="approve"){
        row.status="approved";
        for(let i=0;i<row.qty;i++){
          let ticketNumber=id("DG");
          const ticket={number:ticketNumber,holder:row.type==="gift"?row.recipient:row.requester,purchaser:row.requester,gift:row.type==="gift",anonymous:row.anonymous,theme:row.theme,reference:`DGG-${token().slice(0,12).toUpperCase()}`,token:token(),valid:true,delivered:row.type!=="gift",created:new Date().toISOString(),request:row.number};
          await store.setJSON(`ticket:${ticketNumber}`,ticket,{onlyIfNew:true});
          row.tickets.push(ticketNumber);
        }
      } else return out(400,{error:"Invalid action."});
      row.reviewed=new Date().toISOString();
      await store.setJSON(`request:${number}`,row);
      return out(200,row);
    }
    return out(405,{error:"Method not allowed."});
  }catch(e){console.error(e);return out(500,{error:"Server error."});}
};
