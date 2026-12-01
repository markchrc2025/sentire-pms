/**
 * The address the browser used to reach this app, for building absolute redirect URLs.
 *
 * Inside a container or the Windows service, `req.url` carries the server's bind address
 * (for example http://0.0.0.0:3000), which a browser cannot open. Prefer the proxy's
 * forwarded host, then the Host header, then APP_URL, and only then `req.url`.
 */
export function publicOrigin(req: Request): string {
  const h = req.headers;
  const first = (v: string | null) => v?.split(",")[0]?.trim() || null;
  const host = first(h.get("x-forwarded-host")) ?? first(h.get("host"));
  const reqUrl = new URL(req.url);
  if (host && !isBindAddress(host)) {
    const proto = first(h.get("x-forwarded-proto")) ?? reqUrl.protocol.replace(":", "");
    return `${proto}://${host}`;
  }
  const app = process.env.APP_URL;
  if (app) return new URL(app).origin;
  return reqUrl.origin;
}

/** An absolute URL on this app for a path such as "/sign-in". */
export function publicUrl(path: string, req: Request): URL {
  return new URL(path, publicOrigin(req));
}

function isBindAddress(host: string): boolean {
  const name = host.replace(/:\d+$/, "").replace(/^\[|\]$/g, "");
  return name === "0.0.0.0" || name === "::";
}
