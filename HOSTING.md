# Hosting notes

This folder is ready for a static web host. Publish the folder with `index.html` as the site root.

Important: this build is still a prototype. Ticket records are stored in each browser's localStorage, so different devices do not share a ticket database. Public, cross-device ticket verification requires a backend/database before live use.

## Ticket request workflow
The request form creates REQ-###### records only. DG-###### tickets are created only when the request is approved. Denied requests allocate no DG tickets.

This remains a browser-local prototype. For real public use across different devices, requests and tickets need a shared backend/database.
