# Deploy & CI/CD

Production site: **https://dsca.com.bd**  
Stack on the VPS: **nginx** (Cloudflare Origin TLS) → **pm2** → **Next.js standalone** on `127.0.0.1:3000`, with **SQLite** (not Neon).

Agents: also see [`AGENTS.md`](../AGENTS.md) and [`docs/agent-guide.md`](./agent-guide.md).

---

## Git remotes

| Remote | URL | Role |
|--------|-----|------|
| `origin` | `git@github.com:Abdullah00001/dsca-website.git` | Personal / day-to-day |
| `secondary` | `https://github.com/dhakaspecialitycoffeeacademy/dsca-website.git` | **Org repo that runs production CI/CD** |

```bash
git remote -v
```

Production deploy is triggered **only** from the org repository. The workflow job includes:

```yaml
if: github.repository == 'dhakaspecialitycoffeeacademy/dsca-website'
```

So `git push origin main` does **not** deploy, even if the same workflow file exists there. Use:

```bash
git push secondary main
```

Manual run: GitHub → **Actions** → **Deploy VPS** → **Run workflow** (org repo only).

---

## Pipeline overview

Workflow: [`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml)

1. Checkout `main` on the org repo.
2. `pnpm install` + `pnpm build` on **GitHub-hosted** runners (VPS is ~1GB RAM — never build on the server).
3. Pack standalone output via [`scripts/ci-package-standalone.sh`](../scripts/ci-package-standalone.sh).
4. `rsync` to `/var/www/dsca/app/` (excludes `.env`, SQLite / `data/`).
5. `pm2 startOrReload` + local health check on `http://127.0.0.1:3000/`.

Build must **not** set `DATABASE_URL` / `DATABASE_URL_UNPOOLED` — production uses SQLite.

`next.config.ts` uses `output: "standalone"` for this flow.

---

## GitHub Actions secrets (org repo)

Configure on **dhakaspecialitycoffeeacademy/dsca-website** → Settings → Secrets and variables → Actions:

| Secret | Purpose |
|--------|---------|
| `VPS_HOST` | VPS public IP (e.g. `152.42.206.248`) |
| `VPS_USER` | SSH user — must be **`deploy`** (not `root`) |
| `VPS_SSH_PRIVATE_KEY` | Deploy private key (full PEM / OpenSSH block) |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Turnstile site key baked into the client build |
| `S3_PUBLIC_URL` | Spaces public base URL (Next `images.remotePatterns`) |
| `S3_ENDPOINT` | Usually same host as `S3_PUBLIC_URL` |

The deploy SSH **public** key must be in the VPS user’s `~/.ssh/authorized_keys` (comment often `github-actions-dsca-deploy`).

Runtime secrets (SMTP, admin password/secret, S3 access keys, Turnstile secret, `SQLITE_PATH`, etc.) live only on the server:

`/var/www/dsca/app/.env`

CI **never** overwrites that file.

---

## VPS layout

| Path | Role |
|------|------|
| `/var/www/dsca/app/` | Standalone Next app (`server.js`, `.next/static`, `public`, `.env`) |
| `/var/www/dsca/data/dsca.db` | SQLite database (`SQLITE_PATH`) |
| `/var/www/dsca/logs/` | pm2 stdout/stderr + nginx access/error |
| `/var/www/dsca/logs/nginx-access.log` | **JSON access log** (status, path, timing, CF IP/ray, request id) |
| `/var/www/dsca/ecosystem.config.cjs` | pm2 process definition + env |
| `/etc/nginx/sites-available/dsca` | Reverse proxy + Origin cert (source: `deploy/nginx/dsca.conf`) |
| `/etc/nginx/ssl/dsca.origin.pem` | Cloudflare Origin certificate |
| `/etc/nginx/ssl/dsca.origin.key` | Origin private key |

### Request / incident logs

Next.js does **not** print per-request access lines in production by default — that is why `pm2 logs` only showed boot messages.

| Source | What you get | Where |
|--------|----------------|-------|
| **nginx** | Full HTTP access: method, path, **status**, bytes, `request_time`, CF IP, CF-Ray, `x-request-id` | `/var/www/dsca/logs/nginx-access.log` (JSON lines) |
| **pm2 / Next proxy** | App-level hit with request id (pages/API; skips static files) | `pm2 logs dsca` → JSON `type":"request"` |

Debug an incident:

```bash
# Last hour of 5xx / 4xx
grep -E '"status":(4|5)[0-9]{2}' /var/www/dsca/logs/nginx-access.log | tail -50

# Follow live traffic
tail -f /var/www/dsca/logs/nginx-access.log

# Correlate with app (request id header)
pm2 logs dsca --lines 200 | grep '"type":"request"'

# Slow requests (>1s)
grep '"rt":[1-9]' /var/www/dsca/logs/nginx-access.log | tail
```

Nginx log format + site config live in [`deploy/nginx/dsca.conf`](../deploy/nginx/dsca.conf). Logrotate: [`deploy/logrotate/dsca`](../deploy/logrotate/dsca).

### SSH users

| User | Access |
|------|--------|
| **`deploy`** | App owner. Password + CI deploy key. Runs pm2. Limited sudo for nginx reload. |
| **`root`** | **Password login disabled** (`PermitRootLogin prohibit-password`). Key-only emergency access. |

CI must SSH as `deploy` (`VPS_USER=deploy`). App paths under `/var/www/dsca` are owned by `deploy`.

Useful commands on the VPS (as `deploy`):

```bash
pm2 status
pm2 logs dsca
tail -f /var/www/dsca/logs/nginx-access.log
sudo nginx -t && sudo systemctl reload nginx
curl -sS -o /dev/null -w "%{http_code}\n" http://127.0.0.1:3000/
```

---

## Cloudflare

- DNS for `dsca.com.bd` (and `www` if used) → VPS.
- SSL/TLS mode: **Full (strict)** so the Origin certificate is validated.
- Origin cert SANs should include `dsca.com.bd` and `*.dsca.com.bd`.

---

## Local package check (optional)

Same artifact CI uploads, without deploying:

```bash
unset DATABASE_URL DATABASE_URL_UNPOOLED
pnpm build
bash scripts/ci-package-standalone.sh
# → .deploy/app/  (gitignored)
```

---

## What agents must not do

- Do not enable Neon (`DATABASE_URL`) for this production VPS path.
- Do not commit `.env`, deploy private keys, or Origin private keys.
- Do not push to `secondary` unless the user asked for a production deploy.
- Do not re-run heavy `pnpm build` on the 1GB VPS; always build in CI or on a capable machine.
