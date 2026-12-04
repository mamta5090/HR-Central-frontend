This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

The frontend sends API requests to `http://localhost:5000/api` by default.
From the workspace root, start both the frontend and backend with:

```bash
cd frontend/HRM-frontend
npm run dev
```

Ensure `HRM-backend/.env` is configured first; see `HRM-backend/.env.example`.
To run only the frontend, use `npm run dev:web`.

After the database is migrated, seed or update the administrator from the
backend environment file by running `npx prisma db seed` in `HRM-backend`.
This updates the password and login ID for an existing account with the same
email address.

## Employee Management

The employee directory is available at `/employees`; employee self-service is
available at `/employee/profile`. Admin and HR users can create, edit, and
deactivate employees. Managers can only view their assigned team, while
employees can view and update their own name, phone, and location.

Employee APIs are mounted under `/api/employees`:

- `GET /` supports `search`, `departmentId`, `status`, `employmentType`, `page`,
  and `limit`.
- `GET /:id`, `POST /`, `PUT /:id`, and `DELETE /:id` provide employee
  details and management. Delete deactivates the account rather than removing
  its records.
- `GET /me` and `PUT /me` provide permitted self-service profile access.
- `POST /:id/profile-picture` and `POST /:id/documents` accept multipart
  uploads (up to 10 MB); `DELETE /documents/:documentId` removes a document.

The employee schema change is in
`HRM-backend/prisma/migrations/20261204065101_employee_management`. Apply
pending migrations with `npx prisma migrate deploy` before deploying the
backend.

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
