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
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000). Stop the server with `Ctrl+C`.

The production start script runs the generated standalone server and listens on all network interfaces so it can accept requests from a container network. To bind to localhost for local production testing, set `HOSTNAME=localhost` before running `npm run start`.

## Deploy with Docker and NGINX

The production setup builds a minimal standalone Next.js image, runs database migrations before the app starts, and puts NGINX in front of the app. SQLite data is stored in a named Docker volume and is retained when containers are replaced. You need Docker Engine with the Compose plugin.

1. Start the app and NGINX:

   ```bash
   docker compose up --build -d
   ```

2. Open [http://localhost:7404](http://localhost:7404). NGINX publishes host port `7404` by default. To use a different host port, set `HTTP_PORT` in a Compose `.env` file, for example `HTTP_PORT=8080`.

3. Optional: set `APP_TIME_ZONE` in the same `.env` file to an IANA time zone such as `America/New_York`. It defaults to `UTC`.

The app container is not published directly to the host; requests go through NGINX. The included NGINX configuration serves HTTP only, so terminate TLS at a trusted load balancer or configure HTTPS for your deployment. This setup runs one app instance because SQLite requires shared, reliable file locking; do not scale the app to multiple replicas or place its database on a network filesystem.

To back up the SQLite database, stop the app before copying it so its database file is consistent:

```bash
docker compose stop app
docker compose cp app:/app/data/weekly-spin.db ./weekly-spin-backup.db
docker compose start app
```

Migrations run automatically on `docker compose up`; the one-shot migration service must complete successfully before the app starts.

## Useful commands

| Command | Description |
| --- | --- |
| `npm run typecheck` | Check TypeScript types. |
| `npm run lint` | Run ESLint. |
| `npm run build` | Create a production build. |
| `npm run start` | Run the standalone production build after `npm run build`. |
| `npm run db:deploy` | Apply committed migrations to a production database. |
| `npm run db:studio` | Open Prisma Studio to view and edit local database records. |

The SQLite database is stored in `dev.db`; keep a copy if you need to preserve local data. The seed command is for development only and refuses to run when `NODE_ENV` is set to `production`.
