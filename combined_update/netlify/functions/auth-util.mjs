import crypto from 'node:crypto';
const cookieName='dg_admin_session';
const secret=()=>process.env.ADMIN_KEY;
function mac(value){return crypto.createHmac('sha256',secret()).update(value).digest('base64url')}
export function isAdmin(req){
 if(!secret())return false;
 const cookie=(req.headers.get('cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(cookieName+'='));
 if(!cookie)return false;
 const [expires,signature]=cookie.slice(cookieName.length+1).split('.');
 if(!/^\d{10,14}$/.test(expires||'')||!signature||Date.now()>Number(expires))return false;
 const expected=mac(expires);const a=Buffer.from(signature),b=Buffer.from(expected);
 return a.length===b.length&&crypto.timingSafeEqual(a,b);
}
export function sessionCookie(){const expires=String(Date.now()+8*60*60*1000);return `${cookieName}=${expires}.${mac(expires)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=28800`}
export function clearCookie(){return `${cookieName}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`}
export function sameOrigin(req){const origin=req.headers.get('origin');return !origin||origin===new URL(req.url).origin}
