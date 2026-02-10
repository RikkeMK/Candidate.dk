# Docker & Vite setup

This doc explains how we run the app with Docker and how the three main files work together. Use it to onboard the team or when something in the setup changes.

---

## docker-compose.yml

**Purpose:** Defines how we run the app in a container. This is what you use instead of `npm run dev`.

**Image & container**  
We use the pre-built image `mortenkp/candidates:v0.0.2` (the shared image). No local build—Docker pulls it when needed. The container is named `candidate-app` so it’s easy to find in Docker Desktop and in logs.

**Ports**  
Port 5173 on your machine is mapped to 5173 in the container, so opening `http://localhost:5173` in your browser hits the dev server running inside the container.

**Volumes**  
- The project folder (`.`) is mounted at `/app` in the container. Your local code is what runs; changes are visible immediately and persist across `compose down` / `compose up`.
- A named volume is used for `node_modules` so the container keeps its own dependency tree (from `npm install` inside the container). That avoids mixing host and container binaries and keeps installs across restarts.

**Environment**  
- `CHOKIDAR_USEPOLLING=true` makes the file watcher work reliably when the project lives on a mounted drive (e.g. Windows).
- `NODE_ENV=development` so Node and Vite run in dev mode.

**Startup**  
We clear the image’s default entrypoint so our custom command always runs. The command: installs dependencies (so they match our `package.json`), clears the Vite cache, then starts the dev server. So `docker compose up` is the Docker equivalent of `npm run dev`. `tty` and `stdin_open` keep the process attached so the container stays running and you see dev server output.

---

## Dockerfile

**Purpose:** Recipe to build a new image. Used when the manager (or CI) publishes a new version of the shared image. You don’t use this for day-to-day dev.

**Base & layout**  
We start from `node:22-alpine` and set the working directory to `/app`. Dependencies are installed from `package.json` and `package-lock.json` first (for better Docker layer caching), then the rest of the project is copied in. Port 5173 is declared with `EXPOSE`.

**Default command**  
The Dockerfile’s `CMD` runs the dev server with `--host` so it’s reachable from outside the container. When we use docker-compose, that command is overridden by the compose `command` (which also runs `npm install` and then `npm run dev`). The actual host/port behaviour in both cases is driven by `vite.config.ts`.

---

## vite.config.ts

**Purpose:** Config for the Vite dev server (and Vitest). Used both when running `npm run dev` locally and when the container runs it. The important part for Docker is making the server reachable and HMR work.

**Plugins**  
Tailwind, React Router, and path aliases (e.g. `~/`)—same behaviour locally and in Docker.

**Server**  
The dev server listens on `0.0.0.0` and port 5173. Listening on all interfaces is required in Docker so your browser on the host can reach the server; without it you get infinite loading. `strictPort: true` keeps the port fixed so we can rely on it in compose and HMR.

**HMR (hot reload)**  
The browser runs on your machine, so we tell it to connect to HMR at `localhost:5173`. That way the WebSocket for live reload works correctly when the dev server is inside the container and the port is mapped to your host.

---

## How they work together

**Daily dev:** Run `docker compose up`. Compose uses the shared image and runs the startup command (install + dev server). Your code is in the container via the volume mount. The dev server uses `vite.config.ts` for host, port, and HMR, so the app loads and hot-reloads at http://localhost:5173. You don’t run `npm run dev` yourself.

**Publishing a new shared image:** Build from the Dockerfile, tag the image (e.g. `mortenkp/candidates:v0.0.4`), push it, and point docker-compose (or docs) at the new tag. `vite.config.ts` stays in the repo, so every environment that runs the dev server gets the same behaviour.

---

## Quick reference

| Action | Command |
|--------|--------|
| Start dev (Docker) | `docker compose up` |
| Stop | `docker compose down` |
| Stop and remove volumes | `docker compose down -v` |
| Open app in browser | http://localhost:5173 |
