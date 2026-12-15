import { getStore } from '@netlify/blobs';
import { isAdmin, sameOrigin } from './auth-util.mjs';

const error = (status, message) => new Response(JSON.stringify({error:message}), {status,headers:{'content-type':'application/json','cache-control':'no-store'}});

export default async function(req) {
  if(req.method !== 'POST') return error(405,'Method not allowed');
  if(!isAdmin(req)) return error(401,'Administrator sign-in required');
  if(!sameOrigin(req)) return error(403,'Origin rejected');
  try {
    const store = getStore({name:'discord-giveaway',consistency:'strong'});
    const records = {requests:{},tickets:{},draws:{}};
    for(const [prefix,category] of [['request:','requests'],['ticket:','tickets'],['draw:','draws']]) {
      let cursor;
      do {
        const page = await store.list({prefix,...(cursor?{cursor}:{})});
        for(const item of page.blobs) {
          const value = await store.get(item.key,{type:'json'});
          if(value === null) throw Error('Record disappeared during export');
          records[category][item.key] = value;
        }
        cursor = page.cursor;
      } while(cursor);
    }
    const counts = Object.fromEntries(Object.entries(records).map(([k,v])=>[k,Object.keys(v).length]));
    const payload = {format:'discord-giveaway-backup-v1',exportedAt:new Date().toISOString(),counts,records};
    const date = new Date().toISOString().slice(0,10);
    return new Response(JSON.stringify(payload,null,2),{status:200,headers:{
      'content-type':'application/json; charset=utf-8',
      'content-disposition':`attachment; filename="discord-giveaway-backup-${date}.json"`,
      'cache-control':'no-store',
      'referrer-policy':'no-referrer',
      'x-content-type-options':'nosniff'
    }});
  } catch(e) {
    console.error('Backup export failed:',e?.message);
    return error(500,'Backup failed. No records were changed.');
  }
}
