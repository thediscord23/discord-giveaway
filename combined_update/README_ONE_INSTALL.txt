ONE COMBINED UPDATE: PUBLIC/ADMIN SEPARATION + GIFT VISUALS + QR

This is for the EXISTING discord-giveaway GitHub Codespace.
It does not reset or delete existing Netlify Blob ticket records.

1. Upload this ZIP to your Codespace.
2. Extract into a folder named combined_update, keeping the existing site files untouched.
3. From the repository root, run:
   python3 combined_update/install_both.py
4. In Source Control, Commit and Sync Changes.
5. Wait for Netlify deployment; check auth, requests and tickets Functions.
6. Public site: / ; admin login: /login.html ; admin dashboard: /admin.html.
7. Test admin login, approval, ticket verification and QR scanning on another phone.

The admin portal uses an eight-hour signed cookie. API actions require an authenticated session.
The QR on the ticket points to /#ticket=<unique-token> and public verification checks live status.
No admin password is included in this ZIP; use the existing ADMIN_KEY in Netlify.

IMPORTANT: This is still a TESTING release, not a security-audited live paid giveaway.
- The legacy local ticket-generation form is disabled in the admin portal.
- The public My Gifts page is informational until individual gift-link delivery is implemented.
- Add login rate limiting, CSRF protections, MFA and database transactional safeguards before production.
- The static admin HTML source is not secret; sensitive data/actions are protected by the server APIs.
