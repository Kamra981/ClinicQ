# ClinicQ - Online Appointment & Token Queue System

Web app for small clinics and OPDs: patients book slots and get a token, receptionists issue walk-in and priority tokens,
doctors call the next patient, and the admin sees reports. Built with HTML, CSS and JavaScript only.
Data is stored in browser Local Storage (no backend).

- **Live site:** PASTE-YOUR-GITHUB-PAGES-URL-HERE
- **Figma design + prototype:** PASTE-YOUR-FIGMA-LINK-HERE

## Run locally
Just open `index.html` in a browser. No install needed.

## Demo accounts
| Role | Username | Password |
|---|---|---|
| Patient | 03001234567 | pat123 |
| Doctor | doctor1 | doc123 |
| Receptionist | reception | rec123 |
| Admin | admin | admin123 |

## Architecture (3-Tier, client-side)
- Presentation: HTML + `css/style.css` + `js/pages/*.js` (one script per screen)
- Logic: `js/auth.js`, `js/booking.js`, `js/queue.js`, `js/ui.js`
- Data: `js/storage.js` over browser Local Storage

## Testing
White-box tests: `node tests/run-tests.js` (30 tests: branch, boundary, loop). Black-box test table is in the project report.

## Team
Kamran Abbas (25F-3065), Faisal Ali (25F-3078) - FAST NUCES, BSE-3B, SE1001-ITSE, Mam Amna Awan
