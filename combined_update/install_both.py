from pathlib import Path
import subprocess,sys
root=Path.cwd()
package=Path(__file__).resolve().parent
if not (root/'netlify/functions/requests.mjs').exists() or not (root/'netlify/functions/tickets.mjs').exists():
    raise SystemExit('Open Terminal in the root of discord-giveaway first. Both existing functions must be present.')
subprocess.run([sys.executable,str(package/'install_portals.py')],check=True)
admin=root/'admin.html'
s=admin.read_text(encoding='utf-8')
tag='<script src="/ticket_visual_qr_upgrade.js" defer></script>'
if tag not in s:
    s=s.replace('</body>',tag+'\n</body>')
    admin.write_text(s,encoding='utf-8')
(root/'ticket_visual_qr_upgrade.js').write_bytes((package/'ticket_visual_qr_upgrade.js').read_bytes())
print('Both updates installed. Review, commit and Sync Changes to GitHub.')
