import { afterEach, describe, expect, it } from "vitest";
import { publicOrigin, publicUrl } from "./public-url";

const req = (url: string, headers: Record<string, string> = {}) => new Request(url, { headers });

describe("publicOrigin (PMS-51)", () => {
  const saved = process.env.APP_URL;
  afterEach(() => {
    if (saved === undefined) delete process.env.APP_URL;
    else process.env.APP_URL = saved;
  });

  it("uses the proxy's forwarded host and protocol, never the bind address", () => {
    const r = req("http://0.0.0.0:3000/sign-out", { "x-forwarded-host": "pms-hub-staging.apps.sentire.solutions", "x-forwarded-proto": "https", host: "0.0.0.0:3000" });
    expect(publicUrl("/sign-in", r).toString()).toBe("https://pms-hub-staging.apps.sentire.solutions/sign-in");
  });

  it("uses the Host header on the hotel network (a tablet reaching the hub by IP)", () => {
    const r = req("http://0.0.0.0:3000/sign-out", { host: "192.168.1.20:3000" });
    expect(publicOrigin(r)).toBe("http://192.168.1.20:3000");
  });

  it("falls back to APP_URL when only the bind address is known", () => {
    process.env.APP_URL = "https://pms-hub-staging.apps.sentire.solutions";
    const r = req("http://0.0.0.0:3000/sign-out", { host: "0.0.0.0:3000" });
    expect(publicOrigin(r)).toBe("https://pms-hub-staging.apps.sentire.solutions");
  });

  it("takes the first value of a comma-separated forwarded header", () => {
    const r = req("http://0.0.0.0:3000/x", { "x-forwarded-host": "a.example, b.example", "x-forwarded-proto": "https, http" });
    expect(publicOrigin(r)).toBe("https://a.example");
  });
});
