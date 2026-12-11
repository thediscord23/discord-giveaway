# Shared request database setup

This version uses Netlify Functions plus Netlify Blobs. Requests submitted from different devices are stored in the same site-scoped store.

## Required Netlify setting

Add a site environment variable:

- Key: `ADMIN_KEY`
- Value: choose a long private password
- Scope: Functions

Then redeploy this package. In the Ticket Requests page, enter that same key to load, approve, or deny requests.

## Important

- Do not share the ADMIN_KEY.
- The public request form can submit requests without an admin key.
- Approval creates DG ticket records in the shared store.
- This is a practical prototype, not a fully hardened production system. Before accepting real paid entries, add formal admin authentication, rate limiting, audit logs, backups, and legal review.
