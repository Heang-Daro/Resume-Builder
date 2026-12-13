# Cloudflare Tunnel

`docker compose up --build` now starts a Cloudflare Quick Tunnel. It creates a
temporary public HTTPS address without requiring a Cloudflare account.

```powershell
docker compose up --build -d
docker compose logs -f cloudflared
```

Open the `https://...trycloudflare.com` URL printed in the Cloudflared logs.
The URL is public and changes whenever the tunnel container is recreated.

## Permanent hostname

For a stable production hostname, create a remotely-managed tunnel and public
hostname in Cloudflare Zero Trust. Copy `.env.example` to `.env`, set the
tunnel token and your HTTPS hostname, then run:

```powershell
docker compose --profile named-tunnel up -d --build cloudflared-named
```

The configured public hostname must route to `http://proxy:80` in the
Cloudflare tunnel settings. `PUBLIC_APP_URL` should match that hostname.
