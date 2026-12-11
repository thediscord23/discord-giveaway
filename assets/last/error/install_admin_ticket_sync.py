from pathlib import Path
p=Path('admin.html')
if not p.exists():
    raise SystemExit('Open the terminal in the main discord-giveaway folder containing admin.html.')
js=Path('admin_shared_ticket_sync.js')
if not js.exists():
    raise SystemExit('Place admin_shared_ticket_sync.js alongside admin.html first.')
s=p.read_text(encoding='utf-8')
tag='<script src="/admin_shared_ticket_sync.js" defer></script>'
if tag not in s:
    if '</body>' not in s:raise SystemExit('admin.html does not have a closing body tag.')
    s=s.replace('</body>',tag+'\n</body>')
    p.write_text(s,encoding='utf-8')
print('Installed shared ticket sync. Commit admin.html and admin_shared_ticket_sync.js.')
