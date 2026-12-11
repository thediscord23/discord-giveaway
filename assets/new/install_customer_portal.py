from pathlib import Path
import shutil
root=Path.cwd()
package=Path(__file__).resolve().parent
public=root/'index.html'
if not public.exists() or not (root/'netlify/functions/requests.mjs').exists():
 raise SystemExit('Run from the existing discord-giveaway repository root.')
if not (root/'netlify/functions/tickets.mjs').exists():
 raise SystemExit('The existing ticket database function is missing. Stop and check the repository.')
s=public.read_text(encoding='utf-8')
if 'MY_TICKETS_PORTAL_LINK' not in s:
 # Add the link to the existing public navigation.
 if '</nav>' not in s:raise SystemExit('Public navigation not found; no files changed.')
 s=s.replace('</nav>','<a href="/my-tickets.html" style="display:inline-flex;align-items:center;padding:11px 15px;color:#f6d98b;font-weight:700">🎟 My Tickets</a></nav>',1)
 # The request API already returns a request number and private accessToken.
 # Show a one-time link after a successful submission. Do not log the token.
 needle="receipt.className='status';receipt.textContent=`Request received: ${data.number}. Status: PENDING APPROVAL. No DG ticket has been allocated.`;"
 replacement=needle+"/* MY_TICKETS_PORTAL_LINK */if(data.accessToken){const a=document.createElement('a');a.href='/my-tickets.html#request='+encodeURIComponent(data.number)+'&key='+encodeURIComponent(data.accessToken);a.textContent=' Save your private My Tickets link';a.style.display='block';a.style.marginTop='10px';receipt.append(a);const tip=document.createElement('small');tip.textContent='Keep this link private. It is needed to view your tickets later.';tip.style.display='block';receipt.append(tip);}"
 if needle not in s:raise SystemExit('Request receipt format differs from expected version. Stop before changing the live site.')
 s=s.replace(needle,replacement,1)
 public.write_text(s,encoding='utf-8')
shutil.copyfile(package/'my-tickets.html',root/'my-tickets.html')
shutil.copyfile(package/'netlify/functions/my-tickets.mjs',root/'netlify/functions/my-tickets.mjs')
print('Customer My Tickets portal installed. Existing tickets and request database unchanged.')
