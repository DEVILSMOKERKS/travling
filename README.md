# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

## Backend and XAMPP MySQL

Start MySQL in the XAMPP Control Panel, copy `.env.example` to `.env` if needed, then run `npm run dev:all`. The API loads local credentials from `.env`, creates the configured database if needed, and applies `database/schema.sql` at startup. The default XAMPP connection is `127.0.0.1:3306` as `root` with an empty password; update `DB_PASSWORD` if your MySQL root account has a password. Set a unique `JWT_SECRET` in production.

The switch to MySQL does not import or modify the previous SQLite database. The MySQL database starts with the existing sample trek/admin seed data; existing SQLite records remain in the old file unless you request a separate migration.

The public contact and trek inquiry forms submit to `POST /api/inquiries`; valid submissions are stored in the `inquiries` table and are available in the authenticated admin dashboard.

Run the XAMPP integration test from PowerShell with `$env:MYSQL_TEST_DB='1'; npm test`. It creates and drops a uniquely named temporary database and never uses the configured application database.
