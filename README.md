# Blog XSS Vulnbox

This is an intentionally vulnerable local CTF application. Do not deploy it
to a network or use real secrets.

## Run

```sh
npm install
npx playwright install --with-deps chromium
npm run dev
```

The default server is `http://127.0.0.1:3000`. Set `PORT=80` for the container.
The lightweight health endpoint is `GET /healthz`.
The `/visit` page renders the Cloudflare Turnstile widget. Configure its public
site key with `TURNSTILE_SITE_KEY`; the default is Cloudflare's documented test
site key. The widget writes its token to the form automatically, so users do
not manually type CAPTCHA text.
In development mode, a non-empty widget token is accepted for interactive
testing; automated solvers may continue using `DEV_TURNSTILE_TOKEN`.

The Dockerfile uses BuildKit cache mounts for npm packages and Playwright's
Chromium downloads. Build with BuildKit enabled:

```sh
DOCKER_BUILDKIT=1 docker build -t blog-xss-vulnbox .
```

The image health check calls Express directly at `/healthz` and can be
inspected with:

```sh
docker inspect --format '{{json .State.Health}}' <container>
```

The image intentionally serves HTTP only. If HTTPS is required, terminate TLS
outside the container using an ingress controller, reverse proxy, load
balancer, or managed platform certificate service, then proxy to the
container's HTTP port.

## Challenges

- **easy** stores and renders the body as raw HTML. The solver uses an image
  error handler to read the bot's `ctf_flag` cookie.
- **harder** removes only literal `script`, `onerror`, and `onload` patterns.
  The solver uses SVG animation's `onbegin` handler, demonstrating why a
  blacklist is not an HTML sanitizer.
- **hard** removes script and event-handler syntax but leaves named controls.
  The solver creates an input named `challenge`; the trusted post script reads
  the browser's named-property global and exposes the flag when it is
  clobbered.

Run the solvers against a running server:

```sh
npm run solve:easy
npm run solve:harder
npm run solve:hard
```

In non-development mode, `/visit` must be connected to a real Turnstile
verification implementation and configured secret. The development token is
intentionally scoped to the local lab mode.

The `/visit` endpoint never returns challenge flags. A successful request only
returns `{"message":"The site has been visited by admin"}`. The solve scripts
create a unique webhook.site collector per run, embed that URL in the exploit
payload, and poll the collector for the flag after the bot visits the post.
Set `WEBHOOK_TIMEOUT_MS` to adjust the bounded polling window. This sends CTF
flags to a third-party service; replace the webhook provider in
`scripts/solve-common.ts` with a compatible self-hosted collector in
environments where that is not acceptable.
