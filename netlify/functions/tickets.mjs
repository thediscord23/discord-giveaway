import { getStore } from '@netlify/blobs';
import crypto from 'node:crypto';
const reply = (data, status=200) => new Response(JSON.stringify(data), {status, headers:{'content-type':'application/json','cache-control':'no-store'}});
const authorised = req => !!process.env.ADMIN_KEY && req.headers.get('x-admin-key') === process.env.ADMIN_KEY;
export default async function(req) {
  try {
    const db = getStore({name:'discord-giveaway', consistency:'strong'});
    const url = new URL(req.url);
    if (req.method === 'GET') {
      const ticketToken = url.searchParams.get('token');
      if (!ticketToken && !authorised(req)) return reply({error:'Admin key required.'},401);
      const {blobs} = await db.list({prefix:'ticket:'});
      const tickets = (await Promise.all(blobs.map(b=>db.get(b.key,{type:'json'})))).filter(Boolean);
      if (ticketToken) {
        const t = tickets.find(t=>t.token===ticketToken);
        return t ? reply({number:t.number,holder:t.holder,reference:t.reference,theme:t.theme,gift:t.gift,anonymous:t.anonymous,valid:t.valid}) : reply({error:'Ticket not found'},404);
      }
      return reply({tickets});
    }
    if (!authorised(req)) return reply({error:'Admin key required.'},401);
    if (req.method === 'PATCH') {
      const {number,action} = await req.json();
      if (!/^DG-\d{6}$/.test(number||'')) return reply({error:'Invalid ticket number'},400);
      const t = await db.get('ticket:'+number,{type:'json'});
      if (!t) return reply({error:'Ticket not found'},404);
      if (action==='cancel') t.valid=false;
      else if (action==='restore') t.valid=true;
      else if (action==='deliver' && t.gift) t.delivered=true;
      else return reply({error:'Invalid action'},400);
      await db.setJSON('ticket:'+number,t);
      return reply({ticket:t});
    }
    if (req.method === 'POST') {
      const {action} = await req.json();
      if (action!=='draw') return reply({error:'Invalid action'},400);
      const {blobs} = await db.list({prefix:'ticket:'});
      const valid = (await Promise.all(blobs.map(b=>db.get(b.key,{type:'json'})))).filter(t=>t?.valid);
      if (!valid.length) return reply({error:'No valid tickets'},409);
      const winner=valid[crypto.randomInt(valid.length)];
      const draw={id:crypto.randomUUID(),ticket:winner.number,holder:winner.holder,at:new Date().toISOString()};
      await db.setJSON('draw:'+draw.id,draw,{onlyIfNew:true});
      return reply({draw});
    }
    return reply({error:'Method not allowed'},405);
  } catch(e) {console.error(e);return reply({error:'Server error'},500);}
}
