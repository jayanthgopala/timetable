# School Timetable Generator Monorepo

This monorepo currently contains the step 1 scaffold:

- `frontend/` - React + Vite + JSX frontend
- `worker/` - Cloudflare Worker API using Hono + TypeScript
- `solver/` - FastAPI solver service packaged for Docker and EC2 deployment

## Current status

- `frontend/` runs locally with Vite
- `worker/` runs locally with Wrangler
- `solver/` runs locally with FastAPI
- GitHub Actions deployment is configured for the `solver/` package to deploy onto an EC2 host over SSH

## Solver deployment target

The solver is designed to run on one EC2 instance using Docker Compose.

Traffic shape for the current deployment path:

1. GitHub Actions builds the Docker image from `solver/`
2. GitHub Actions copies the image tarball plus `solver/deploy/docker-compose.yml` to EC2
3. GitHub Actions connects over SSH and runs `docker compose up -d`
4. The solver is exposed on port `8080`

For production, place Nginx, Caddy, or an AWS load balancer with TLS in front of port `8080`, then point the Worker `SOLVER_URL` at that HTTPS endpoint.

## One-time EC2 setup

Use an Ubuntu EC2 instance and install Docker plus the compose plugin:

```bash
sudo apt update
sudo apt install -y docker.io docker-compose-v2
sudo usermod -aG docker $USER
newgrp docker
docker --version
docker compose version
```

Choose an application directory on the instance, for example:

```bash
mkdir -p ~/apps/timetable-solver
```

Open the instance security group for the port you intend to use:

- direct access: `8080`
- recommended reverse proxy: `80` and `443`

## GitHub Actions workflow

Workflow file:

- `.github/workflows/deploy-solver-ec2.yml`

It triggers on:

- pushes to `main` that touch `solver/**`
- manual runs through `workflow_dispatch`

## Required GitHub repository secrets

Add these secrets in the GitHub repo settings:

- `EC2_HOST` - public IP or DNS name of the EC2 instance
- `EC2_USER` - SSH user, usually `ubuntu`
- `EC2_SSH_KEY` - private key contents for the EC2 instance
- `EC2_APP_DIR` - absolute remote path such as `/home/ubuntu/apps/timetable-solver`
- `SOLVER_DATABASE_URL` - Neon Postgres connection string
- `SOLVER_SECRET` - shared secret used by the Worker when calling the solver

## Deploy flow

After the secrets are configured:

1. Push the repo to `main`
2. Open the Actions tab in GitHub
3. Run `Deploy Solver To EC2` or let it run automatically on push
4. Verify on the EC2 host:

```bash
docker ps
curl http://127.0.0.1:8080/health
```

Expected response:

```json
{"status":"ok"}
```

## Local solver run

Install dependencies:

```bash
cd solver
python -m pip install -r requirements.txt
```

Run locally:

```bash
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Health check:

```bash
curl http://127.0.0.1:8000/health
```
