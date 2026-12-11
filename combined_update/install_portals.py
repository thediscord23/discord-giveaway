from pathlib import Path
import re,shutil
root=Path.cwd()
if not (root/'index.html').exists() or not (root/'netlify/functions/requests.mjs').exists():
 raise SystemExit('Run this from the discord-giveaway repository root, containing index.html and netlify/functions/requests.mjs')
if not (root/'admin.html').exists():shutil.copyfile(root/'index.html',root/'admin.html')
shutil.copyfile(Path(__file__).with_name('index.html'),root/'index.html')
shutil.copyfile(Path(__file__).with_name('login.html'),root/'login.html')
functions=root/'netlify/functions'
for filename in ('auth.mjs','auth-util.mjs'):shutil.copyfile(Path(__file__).parent/'netlify/functions'/filename,functions/filename)
# Enforce authentication inside both functions, not merely via hidden tabs.
for filename in ('requests.mjs','tickets.mjs'):
 p=functions/filename
 if not p.exists():raise SystemExit('Missing '+str(p))
 s=p.read_text()
 if "from './auth-util.mjs'" not in s:
  s="import {isAdmin, sameOrigin} from './auth-util.mjs';\n"+s
 s,n=re.subn(r'const auth=\(req\)=>[^;]+;', 'const auth=isAdmin;',s,count=1)
 if not n:s,n=re.subn(r'const authorised\s*=\s*req\s*=>[^;]+;', 'const authorised=isAdmin;',s,count=1)
 if not n:s,n=re.subn(r'const allowed\s*=\s*\(req\)\s*=>[^;]+;', 'const allowed=isAdmin;',s,count=1)
 if not n and 'const auth=isAdmin;' not in s and 'const authorised=isAdmin;' not in s and 'const allowed=isAdmin;' not in s:
  raise SystemExit('Unable to identify existing authentication in '+filename+'; no deployment should occur')
 # Check Origin for all state-changing operations (CSRF mitigation).
 if 'sameOrigin(req)' not in s:
  s=s.replace('export default async (req)=>{', "export default async (req)=>{\n  if(['POST','PATCH','PUT','DELETE'].includes(req.method)&&!sameOrigin(req))return new Response(JSON.stringify({error:'Origin rejected'}),{status:403,headers:{'content-type':'application/json'}});",1)
  s=s.replace('export default async function(req){', "export default async function(req){\n  if(['POST','PATCH','PUT','DELETE'].includes(req.method)&&!sameOrigin(req))return new Response(JSON.stringify({error:'Origin rejected'}),{status:403,headers:{'content-type':'application/json'}});",1)
 p.write_text(s)
admin=root/'admin.html'
s=admin.read_text()
if 'dg-admin-portal-guard' not in s:
 # Protect data and redirect non-authenticated visitors before rendering controls.
 s=s.replace('<head>','<head><style id="dg-admin-portal-guard">body{visibility:hidden}</style>',1)
 guard='''<script>
(async()=>{
 try{const r=await fetch('/.netlify/functions/auth',{cache:'no-store'});const d=await r.json();if(!d.authenticated){location.replace('/login.html');return}
 const key=document.querySelector('#adminKey');if(key){key.value='session';key.closest('.field')?.classList.add('hidden')}
 const top=document.querySelector('.top');if(top){const out=document.createElement('button');out.type='button';out.className='btn';out.textContent='Sign out';out.addEventListener('click',async()=>{await fetch('/.netlify/functions/auth?action=logout',{method:'POST'});location.replace('/login.html')});top.append(out)}
 // Ticket creation via the old browser-only form is disabled for safety.
 document.querySelectorAll('[data-page="generate"],[data-go="generate"]').forEach(x=>x.remove());
 const generate=document.querySelector('#generate');if(generate)generate.remove();
 document.querySelector('#dg-admin-portal-guard')?.remove();
 }catch(e){location.replace('/login.html')}
})();
</script>'''
 s=s.replace('</body>',guard+'</body>')
admin.write_text(s)
# Add a public/admin route without modifying the existing working API rewrites.
toml=root/'netlify.toml'
t=toml.read_text()
if 'from = "/admin"' not in t:
 t+='\n[[redirects]]\n  from = "/admin"\n  to = "/login.html"\n  status = 302\n'
 toml.write_text(t)
print('Installed: public portal, admin login, authenticated sessions, API protection, navigation separation.')
