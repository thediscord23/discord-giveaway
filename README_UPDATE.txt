Discord Giveaway shared-ticket update

Upload these three items to the ROOT of your existing GitHub repository, replacing index.html and netlify.toml:
- index.html
- netlify.toml
- netlify/functions/tickets.mjs (new)

Keep your existing assets folder and requests.mjs unchanged.
Once GitHub commits these files, Netlify should deploy a second function called tickets.

After deployment:
1. Open Ticket Requests and enter the existing ADMIN_KEY.
2. Tap Load Shared Requests. This also loads approved shared tickets.
3. Check Dashboard, Ticket Register, Entrants and Gift Delivery.
4. Winner Draw uses the shared ticket store when the admin key is entered.

IMPORTANT: This is still a testing build, not a public paid giveaway. Admin pages are visible to visitors and the old local Generate Ticket button is still a prototype. Do not issue live entries until access control, rate limiting, and operational checks are complete.
