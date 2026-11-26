# ClinicQ - Online Appointment & Token Queue System

Web app for small clinics and OPDs: patients book slots and get a token, receptionists issue walk-in tokens,
doctors call the next patient, and the admin sees reports. Built with HTML, CSS and JavaScript only.
Data is stored in browser Local Storage.

**Live site:** https://YOUR-USERNAME.github.io/clinicq/

## Run locally
Open `index.html` in a browser. No install needed.

## Demo accounts
| Role | Username | Password |
|---|---|---|
| Patient | 03001234567 | pat123 |
| Doctor | doctor1 | doc123 |
| Receptionist | reception | rec123 |
| Admin | admin | admin123 |

## Structure
`js/storage.js` data tier, `js/auth.js` login and roles, `js/booking.js` slots and booking, `js/queue.js` token queue, `js/ui.js` DOM helpers, `js/pages/*.js` one file per screen.

## Team
Kamran Abbas (25F-3065), Faisal Ali (25F-3078) - FAST NUCES, BSE-3B
