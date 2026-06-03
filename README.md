# THE GYM – Unisex | Management App

Gym management system for THE GYM – Unisex, Gorakhpur, UP.

## Features
- 🔐 Admin/Staff login system
- 👥 Member registration with full details (name, address, govt ID, email, phone)
- 💳 Membership plan management (1M / 3M / 6M / 1Y)
- 💰 Payment tracking and history
- 🔔 Alerts for overdue, upcoming, and left members
- 📱 WhatsApp reminder integration
- 📊 Business reports and revenue charts
- 🧾 Expense tracking
- ⚙ Settings and data export

## Login Credentials
| Role  | Username | Password     |
|-------|----------|--------------|
| Admin | admin    | gym@admin123 |
| Staff | staff    | staff@123    |

## Setup & Run Locally
```bash
npm install
npm run dev
```
Open http://localhost:5173

## Build for Production
```bash
npm run build
```
Outputs to `dist/` folder — deploy this anywhere.

## Hosting Options
1. **Netlify** (free): Drag `dist/` folder to netlify.com/drop
2. **Vercel** (free): `npx vercel` in project root
3. **GitHub Pages**: Push to GitHub, enable Pages on `dist/`
4. **Any web server**: Upload `dist/` contents to public_html

## Data Storage
All data is stored in browser localStorage. Export backups regularly from Settings.
