# Docker Image and Workflow Notes

This repository now has a non-invasive Docker setup for the Next.js frontend. No existing application source files were changed.

## Files Added

- `Dockerfile` builds a production Docker image for the frontend.
- `.dockerignore` keeps local dependencies, build output, git data, reference material, and environment files out of the Docker build context.
- `compose.yaml` runs the frontend container locally with Docker Compose.
- `.github/workflows/docker-image.yml` runs linting, tests, a Next.js production build, and a Docker image build in GitHub Actions.
- `docker-image.md` explains the setup.

## What the Dockerfile Does

The Dockerfile uses a multi-stage build:

1. `base` sets the Node.js image and shared app directory.
2. `deps` installs dependencies with `npm ci` from `package-lock.json`.
3. `builder` copies the source code, receives the build-time environment values, and runs `npm run build`.
4. `runner` prunes development dependencies, copies only the production build assets needed by `next start`, creates a non-root user, exposes port `3000`, and starts the app.

The image intentionally uses the normal Next.js production server:

```bash
npm run start
```

That avoids editing `next.config.ts`. A smaller standalone image is possible later if the project owner allows adding:

```ts
output: "standalone"
```

to `next.config.ts`.

## Environment Variables

This app uses public Next.js environment variables:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_API_URL`
- `NEXT_PUBLIC_SOCKET_URL`
- `NEXT_PUBLIC_SOCKETIO_URL`

Because these names begin with `NEXT_PUBLIC_`, Next.js bundles them into the browser JavaScript during `npm run build`. That means they must be provided at Docker build time, not only at container runtime.

The app also has a server-side route that uses:

- `SUPABASE_SERVICE_ROLE_KEY`

That private value is not passed as a Docker build arg. The Docker build uses a local placeholder only so the app can compile. In a real deployment, provide the real value only as a runtime environment variable from the deployment platform or secret manager.

## Build the Image Locally

With defaults:

```bash
docker build -t se-front-end:local .
```

With real environment values:

```bash
docker build \
  --build-arg NEXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co" \
  --build-arg NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-key" \
  --build-arg NEXT_PUBLIC_API_URL="https://your-api.example.com/api" \
  --build-arg NEXT_PUBLIC_SOCKET_URL="https://your-socket.example.com" \
  --build-arg NEXT_PUBLIC_SOCKETIO_URL="https://your-socket.example.com" \
  -t se-front-end:local .
```

## Run the Image Locally

```bash
docker run --rm -p 3000:3000 se-front-end:local
```

Then open:

```text
http://localhost:3000
```

## Run with Docker Compose

With defaults:

```bash
docker compose up --build
```

To use real environment values, export them before running Compose:

```bash
export NEXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
export NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-key"
export NEXT_PUBLIC_API_URL="https://your-api.example.com/api"
export NEXT_PUBLIC_SOCKET_URL="https://your-socket.example.com"
export NEXT_PUBLIC_SOCKETIO_URL="https://your-socket.example.com"
export SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"

docker compose up --build
```

The local port can be changed with:

```bash
FRONTEND_PORT=3001 docker compose up --build
```

## GitHub Actions Workflow

The workflow is in:

```text
.github/workflows/docker-image.yml
```

It has two jobs:

1. `quality` checks out the repo, installs dependencies, runs linting, runs tests, and runs `npm run build`.
2. `docker` builds the Docker image with Docker Buildx. On pull requests it only builds. On pushes to `main`, `master`, or version tags like `v1.2.3`, it pushes the image to GitHub Container Registry.

The published image name is:

```text
ghcr.io/<owner>/<repo>
```

For this repository, GitHub will resolve that from:

```text
${{ github.repository }}
```

## GitHub Variables and Secrets

Set these repository variables or secrets in GitHub if you want the workflow to build against real services:

- Repository variable or secret: `NEXT_PUBLIC_SUPABASE_URL`
- Repository variable or secret: `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Repository variable: `NEXT_PUBLIC_API_URL`
- Repository variable: `NEXT_PUBLIC_SOCKET_URL`
- Repository variable: `NEXT_PUBLIC_SOCKETIO_URL`
- Repository secret: `SUPABASE_SERVICE_ROLE_KEY`

If they are not set, the workflow uses local placeholder values so that CI can still test image creation.

## Notes

- The setup uses Node.js 22 in Docker and CI.
- The container listens on port `3000`.
- The container runs as a non-root user.
- The healthcheck calls `/` so local containers are not marked unhealthy only because Supabase is unavailable.
- The Docker image is intentionally a little larger than a standalone-output image because existing project config was left unchanged.
- A local Docker build was attempted, but the current app code fails TypeScript at `app/(admin)/admin/devices/page.tsx` because `configDevice.signalStrength` is read while `Device` in `lib/types/device.ts` does not declare `signalStrength`.

## References

- Next.js deployment docs: https://nextjs.org/docs/app/getting-started/deploying
- Next.js output docs: https://nextjs.org/docs/app/api-reference/config/next-config-js/output
- Docker Next.js containerization guide: https://docs.docker.com/guides/nextjs/containerize/
- Docker GitHub Actions docs: https://docs.docker.com/build/ci/github-actions/
- GitHub Container Registry docs: https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry
