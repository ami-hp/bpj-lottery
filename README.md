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

The production setup builds a standalone Next.js image, applies database migrations, and routes requests through NGINX. SQLite data is stored in a named Docker volume so it survives container updates. This deployment requires Docker Engine with the Compose plugin installed and running.

### First deployment

1. Clone the repository and enter its directory:

   ```bash
   git clone https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
   cd YOUR_REPOSITORY
   ```

2. (Optional) Create a `.env` file in the project root to configure the published HTTP port and application time zone. The defaults are shown below:

   ```dotenv
   HTTP_PORT=7404
   APP_TIME_ZONE=UTC
   ```

   Set `APP_TIME_ZONE` to an [IANA time zone](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones), for example `America/New_York`. The `.env` file is read by Docker Compose and should not contain secrets for this setup.

3. Build the production images, run migrations, and start the services:

   ```bash
   docker compose up --build -d
   ```

4. Check that the services are running and healthy:

   ```bash
   docker compose ps
   docker compose logs --tail=100 app nginx
   ```

5. Open [http://localhost:7404](http://localhost:7404). From another machine, replace `localhost` with the deployment host's address; allow the configured `HTTP_PORT` through its firewall. If the port is already in use, change `HTTP_PORT` in `.env` (for example, to `8080`) and rerun `docker compose up -d`.

### Updating and operating

- To deploy a newer version, pull the changes and rebuild/restart the services:

  ```bash
  git pull
  docker compose up --build -d
  ```

  Database migrations run automatically before the app starts. Check `docker compose ps` and the service logs if the app does not become healthy.

- To stop the deployment while retaining its database, run `docker compose down`. Start it again with `docker compose up -d`. Do not add `-v` to `down` unless you intend to delete the database volume and its data.

- Back up the SQLite database periodically. Stop the app before copying the file, then restart it:

  ```bash
  docker compose stop app
  docker compose cp app:/app/data/weekly-spin.db ./weekly-spin-backup.db
  docker compose start app
  ```

The app container is not published directly to the host; requests go through NGINX. The included NGINX configuration serves HTTP only. For a public deployment, terminate TLS at a trusted load balancer or configure HTTPS in front of NGINX, and use the resulting HTTPS address. Run one app instance only: SQLite needs reliable file locking, so do not scale the app to multiple replicas or place its database on a network filesystem.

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
