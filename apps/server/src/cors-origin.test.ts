import cors from "@fastify/cors";
import Fastify from "fastify";
import { afterEach, describe, expect, it } from "vitest";
import { isAllowedBrowserOrigin } from "./config.js";

async function buildCorsApp(allowedOrigins: string[]) {
  const app = Fastify();
  await app.register(cors, {
    delegator: (req, callback) => {
      const allowed = isAllowedBrowserOrigin(
        req.headers.origin,
        allowedOrigins,
        req.headers.host,
      );
      callback(null, { origin: allowed });
    },
  });
  app.post("/api/parent/verify-pin", async () => ({ ok: true }));
  await app.ready();
  return app;
}

describe("CORS allowlist", () => {
  const apps: Array<Awaited<ReturnType<typeof buildCorsApp>>> = [];

  afterEach(async () => {
    await Promise.all(apps.splice(0).map((app) => app.close()));
  });

  it("reflects an allowed Vite origin and omits ACAO for unknown websites", async () => {
    const app = await buildCorsApp(["http://localhost:5199"]);
    apps.push(app);

    const allowed = await app.inject({
      method: "POST",
      url: "/api/parent/verify-pin",
      headers: {
        origin: "http://localhost:5199",
        host: "localhost:8787",
      },
    });
    expect(allowed.headers["access-control-allow-origin"]).toBe(
      "http://localhost:5199",
    );

    const blocked = await app.inject({
      method: "POST",
      url: "/api/parent/verify-pin",
      headers: {
        origin: "https://evil.example",
        host: "localhost:8787",
      },
    });
    expect(blocked.headers["access-control-allow-origin"]).toBeUndefined();
  });

  it("allows a same-host production origin when the allowlist is empty", async () => {
    const app = await buildCorsApp([]);
    apps.push(app);

    const sameHost = await app.inject({
      method: "POST",
      url: "/api/parent/verify-pin",
      headers: {
        origin: "https://sweet-romi.example.run.app",
        host: "sweet-romi.example.run.app",
      },
    });
    expect(sameHost.headers["access-control-allow-origin"]).toBe(
      "https://sweet-romi.example.run.app",
    );
  });
});
