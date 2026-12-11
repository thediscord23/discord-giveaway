from pathlib import Path
p=Path('admin.html')
if not p.exists():
 raise SystemExit('Open the Terminal in your discord-giveaway project folder first.')
s=p.read_text(encoding='utf-8')
marker='<!-- DG_AUTO_QUEUE_FIX -->'
if marker not in s:
 patch='''\n<!-- DG_AUTO_QUEUE_FIX -->\n<script>\n(async function(){\n  try {\n    const response=await fetch('/.netlify/functions/auth',{credentials:'same-origin',cache:'no-store'});\n    const session=await response.json();\n    if(!session.authenticated)return;\n    const load=document.getElementById('loadRequests');\n    if(!load)return;\n    await new Promise(resolve=>setTimeout(resolve,150));\n    load.click();\n    document.querySelectorAll('[data-page="requests"]').forEach(button=>{\n      button.addEventListener('click',()=>setTimeout(()=>load.click(),100));\n    });\n  } catch(error){console.error('Could not automatically load shared requests',error)}\n})();\n</script>\n'''
 if '</body>' not in s:raise SystemExit('Missing closing body tag')
 s=s.replace('</body>',patch+'</body>')
 p.write_text(s,encoding='utf-8')
print('Admin Approval Queue automatic loading installed.')
