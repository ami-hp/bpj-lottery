# Weekly Spin

Weekly Spin is a personal lottery app for group draws. Manage participants, create rounds, spin to choose who treats the group, and review past results and statistics.

## Requirements

- Node.js `20.19+`, `22.12+`, or `24+` (npm is included with Node.js).
- Git, to clone the repository.

The app uses SQLite, so you do not need to install or run a separate database server.

## Visual Studio SDK (optional)

Weekly Spin does not require Visual Studio or the Visual Studio SDK. If you need the SDK for other development, update Visual Studio from **Visual Studio Installer**: open the Installer, choose **Update** for your Visual Studio installation, and follow the prompts. To add or repair the SDK component, choose **More > Modify**, open **Individual components**, search for **Visual Studio SDK**, select it, and choose **Modify**.

## Run locally

1. Replace the placeholders with your GitHub username and repository name, then clone the repository:

   ```bash
   git clone https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
   cd YOUR_REPOSITORY
   ```

2. Install the dependencies:

   ```bash
   npm ci
   ```

3. Create a `.env` file in the project root with the SQLite database location:

   ```dotenv
   DATABASE_URL="file:./dev.db"
   ```

   The app uses UTC by default. To choose another [IANA time zone](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones), add an optional setting such as `APP_TIME_ZONE="America/New_York"` to the same file.

4. Generate the Prisma client and apply the database migrations:

   ```bash
   npm run db:generate
   npm run db:migrate
   ```

5. (Optional) Add five demo participants:

   ```bash
   npm run db:seed
   ```

6. Start the development server on your computer:

   ```bash
   npx next dev --hostname localhost
   ```

   Open [http://localhost:3000](http://localhost:3000). Stop the server with `Ctrl+C`.

> The `dev` and `start` npm scripts in `package.json` currently bind to the private IP address `192.168.50.199`. The command above uses `localhost` instead, so it works without that particular network address.

## Useful commands

| Command | Description |
| --- | --- |
| `npm run typecheck` | Check TypeScript types. |
| `npm run lint` | Run ESLint. |
| `npm run build` | Create a production build. |
| `npx next start --hostname localhost` | Run the production build locally after `npm run build`. |
| `npm run db:studio` | Open Prisma Studio to view and edit local database records. |

The SQLite database is stored in `dev.db`; keep a copy if you need to preserve local data. The seed command is for development only and refuses to run when `NODE_ENV` is set to `production`.
