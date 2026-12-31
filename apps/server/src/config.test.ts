import { describe, expect, it } from "vitest";
import {
  LOCAL_DEV_CORS_ORIGINS,
  LOCAL_DEV_PARENT_PIN,
  isAllowedBrowserOrigin,
  isProductionRuntime,
  loadServerSecurityConfig,
  parseCorsOrigins,
  resolveCorsOrigins,
  resolveParentPin,
} from "./config.js";

describe("parent PIN config", () => {
  it("uses PARENT_PIN when set", () => {
    expect(resolveParentPin({ PARENT_PIN: "2468" })).toEqual({
      pin: "2468",
      source: "PARENT_PIN",
    });
  });

  it("accepts DEV_PARENT_PIN as a local alias", () => {
    expect(resolveParentPin({ DEV_PARENT_PIN: "1357" })).toEqual({
      pin: "1357",
      source: "DEV_PARENT_PIN",
    });
  });

  it("prefers PARENT_PIN over DEV_PARENT_PIN", () => {
    expect(
      resolveParentPin({ PARENT_PIN: "2468", DEV_PARENT_PIN: "1357" }),
    ).toEqual({
      pin: "2468",
      source: "PARENT_PIN",
    });
  });

  it("keeps the local development fallback when no PIN is configured", () => {
    expect(resolveParentPin({})).toEqual({
      pin: LOCAL_DEV_PARENT_PIN,
      source: "local-dev-default",
    });
  });

  it("refuses to start in production without a configured PIN", () => {
    expect(() => resolveParentPin({ NODE_ENV: "production" })).toThrow(
      /PARENT_PIN is required/,
    );
  });

  it("refuses to start on Cloud Run without a configured PIN", () => {
    expect(() => resolveParentPin({ K_SERVICE: "sweet-romi" })).toThrow(
      /PARENT_PIN is required/,
    );
  });

  it("does not use the local default PIN in production even if NODE_ENV is missing", () => {
    expect(() =>
      loadServerSecurityConfig({ K_SERVICE: "sweet-romi" }),
    ).toThrow(/PARENT_PIN is required/);
  });

  it("rejects a PIN that is not 4–8 digits", () => {
    expect(() => resolveParentPin({ PARENT_PIN: "12" })).toThrow(/4–8 digits/);
    expect(() => resolveParentPin({ PARENT_PIN: "abcd" })).toThrow(/4–8 digits/);
  });
});

describe("CORS origin config", () => {
  it("uses local Vite and server origins when CORS_ORIGINS is unset in development", () => {
    expect(resolveCorsOrigins({})).toEqual([...LOCAL_DEV_CORS_ORIGINS]);
  });

  it("defaults production to an empty cross-origin allowlist", () => {
    expect(resolveCorsOrigins({ NODE_ENV: "production", PARENT_PIN: "2468" })).toEqual(
      [],
    );
  });

  it("parses a comma-separated CORS_ORIGINS list", () => {
    expect(
      resolveCorsOrigins({
        CORS_ORIGINS: " https://romi.web.app, https://sweet-romi.example.run.app ",
      }),
    ).toEqual([
      "https://romi.web.app",
      "https://sweet-romi.example.run.app",
    ]);
  });

  it("rejects wildcard CORS_ORIGINS", () => {
    expect(() => parseCorsOrigins("*")).toThrow(/wildcard/);
    expect(() => parseCorsOrigins("true")).toThrow(/wildcard/);
  });

  it("allows listed origins, same-host origins, and requests with no Origin", () => {
    const allowed = ["http://localhost:5199"];
    expect(isAllowedBrowserOrigin(undefined, allowed, "localhost:8787")).toBe(true);
    expect(
      isAllowedBrowserOrigin("http://localhost:5199", allowed, "localhost:8787"),
    ).toBe(true);
    expect(
      isAllowedBrowserOrigin(
        "https://sweet-romi.example.run.app",
        [],
        "sweet-romi.example.run.app",
      ),
    ).toBe(true);
  });

  it("rejects cross-origin requests from unknown websites", () => {
    expect(
      isAllowedBrowserOrigin(
        "https://evil.example",
        ["http://localhost:5199"],
        "localhost:8787",
      ),
    ).toBe(false);
  });
});

describe("production runtime detection", () => {
  it("treats NODE_ENV=production and Cloud Run K_SERVICE as deployed", () => {
    expect(isProductionRuntime({ NODE_ENV: "production" })).toBe(true);
    expect(isProductionRuntime({ K_SERVICE: "sweet-romi" })).toBe(true);
    expect(isProductionRuntime({ NODE_ENV: "development" })).toBe(false);
  });
});
