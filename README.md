CarePoint

A clinic management system for receptionists, doctors and admins. Staff register patients, book appointments with double-booking protection, track visits through their stages, manage invoices and receive notifications.

All patient data in this project is fictional. Do not use real patient information.

Features
1. Authentication: login, logout, forgot and reset password. Sessions use a secure httpOnly cookie.
2. Roles: receptionist, doctor and admin, each with different pages and permissions, enforced on the server.
3. Patients: searchable and filterable table with pagination, registration form and profile page.
4. Appointments: day and week calendar, three-step booking form and a status workflow (booked, checked in, in consultation, completed, cancelled or no-show). Double bookings are blocked by the database.
5. Dashboards: a different summary for each role, plus a weekly chart for admins.
6. Billing: invoice table with status filter and payment recording. Overdue status is calculated from the due date.
7. Notifications: per-user notification bell that refreshes automatically.
8. Accessibility and design: responsive layout, keyboard navigation, skip link and a slide-out mobile menu.

Tech stack
Part	Technology
1. Frontend:	Next.js (App Router), React, TypeScript, Tailwind CSS, Lucide React
2. Backend:	Node.js, Express, TypeScript
3. Database:	MongoDB (Atlas) with Mongoose
4. Security:	bcrypt password hashing, JWT in httpOnly cookies, Helmet, rate limiting

Run it locally
Requirements
1. Node.js (current LTS)
2. A free MongoDB Atlas cluster, with your IP address added under Network Access.


1. Backend
bash
cd backend
npm install
cp .env.example .env     # then fill in the values
npm run seed             # creates demo data (this wipes the database)
npm run dev

The API runs on http://localhost:5001. Check http://localhost:5001/api/health.

2. Frontend

In a second terminal, from the project root:

bash
npm install

Create .env.local:

text
BACKEND_URL=http://localhost:5001
NEXT_PUBLIC_SHOW_DEMO=true

Then:

bash
npm run dev

Open http://localhost:3000.


Demo accounts

Created by npm run seed. The password for every account is password123.

Role	Email
Receptionist	reception@carepoint.test
Doctor	doctor@carepoint.test
Doctor	doctor2@carepoint.test
Admin	admin@carepoint.test


Design decisions
1. Permissions live on the server. The frontend hides pages and buttons for convenience, but every route checks the user's role.
2. The database prevents double bookings. A unique index on doctor, date and time (and on patient, date and time) rejects a second active booking, even if two requests arrive together.
3. Status changes follow rules. A table defines which role can move an appointment from one status to the next.
4. Payments are recorded atomically, so clicking twice cannot record a payment twice.
5. Password reset tokens are stored hashed, expire after 30 minutes and work once. The API gives the same answer whether or not an email exists.
6. Money is stored as whole numbers to avoid rounding errors.

Scripts
Command	Where	What it does
1. npm run dev	root, backend	Start in development
2. npm run build	root, backend	Production build or type check
3. npm run lint	root	Check code style
4. npm run seed	backend	Reset the database with demo data

Roadmap
1. Patient portal (patient accounts, self-booking, own records only)
2. Visit notes for doctors
3. Admin page for managing staff accounts
4. Live notifications with WebSockets
5. Automated tests
6. Deployment (Vercel for the frontend, Render or Railway for the API)


This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
