/**
 * Server security config: parent PIN and CORS origins.
 *
 * Production / Cloud Run never falls back to a default PIN.
 * Local development keeps the historical 1234 PIN so `pnpm dev` still works
 * without extra setup, unless PARENT_PIN or DEV_PARENT_PIN is set.
 */

export const LOCAL_DEV_PARENT_PIN = "1234";

export const LOCAL_DEV_CORS_ORIGINS = [
  "http://localhost:5199",
  "http://127.0.0.1:5199",
  "http://localhost:8787",
  "http://127.0.0.1:8787",
] as const;

export type ParentPinSource = "PARENT_PIN" | "DEV_PARENT_PIN" | "local-dev-default";

export interface ServerSecurityConfig {
  production: boolean;
  parentPin: string;
  parentPinSource: ParentPinSource;
  corsOrigins: string[];
}

const PIN_PATTERN = /^\d{4,8}$/;

export function isProductionRuntime(
  env: NodeJS.ProcessEnv = process.env,
): boolean {
  return env.NODE_ENV === "production" || Boolean(env.K_SERVICE?.trim());
}

export function resolveParentPin(
  env: NodeJS.ProcessEnv = process.env,
): { pin: string; source: ParentPinSource } {
  const parentPin = env.PARENT_PIN?.trim() ?? "";
  const devParentPin = env.DEV_PARENT_PIN?.trim() ?? "";
  const pin = parentPin || devParentPin;

  if (pin) {
    if (!PIN_PATTERN.test(pin)) {
      throw new Error(
        "PARENT_PIN / DEV_PARENT_PIN must be 4–8 digits.",
      );
    }
    return {
      pin,
      source: parentPin ? "PARENT_PIN" : "DEV_PARENT_PIN",
    };
  }

  if (isProductionRuntime(env)) {
    throw new Error(
      "PARENT_PIN is required when NODE_ENV=production or when running on Cloud Run. Refusing to start with a default parent PIN.",
    );
  }

  return { pin: LOCAL_DEV_PARENT_PIN, source: "local-dev-default" };
}

export function parseCorsOrigins(raw: string): string[] {
  const origins: string[] = [];

  for (const part of raw.split(",")) {
    const trimmed = part.trim();
    if (!trimmed) continue;

    if (trimmed === "*" || trimmed.toLowerCase() === "true") {
      throw new Error(
        "CORS_ORIGINS must be an explicit list of origins, not a wildcard.",
      );
    }

    let url: URL;
    try {
      url = new URL(trimmed);
    } catch {
      throw new Error(`Invalid CORS origin: ${trimmed}`);
    }

    if (url.protocol !== "http:" && url.protocol !== "https:") {
      throw new Error(`CORS origin must use http or https: ${trimmed}`);
    }

    if ((url.pathname && url.pathname !== "/") || url.search || url.hash) {
      throw new Error(
        `CORS origin must not include a path, query, or hash: ${trimmed}`,
      );
    }

    if (!origins.includes(url.origin)) {
      origins.push(url.origin);
    }
  }

  return origins;
}

export function resolveCorsOrigins(
  env: NodeJS.ProcessEnv = process.env,
): string[] {
  const configured = env.CORS_ORIGINS?.trim() ?? "";
  if (configured) {
    const origins = parseCorsOrigins(configured);
    if (origins.length === 0) {
      throw new Error("CORS_ORIGINS was set but contained no valid origins.");
    }
    return origins;
  }

  if (isProductionRuntime(env)) {
    // Same-origin Cloud Run (this server also serves the PWA) needs no extra
    // origins. Cross-origin frontends must set CORS_ORIGINS explicitly.
    return [];
  }

  return [...LOCAL_DEV_CORS_ORIGINS];
}

export function isAllowedBrowserOrigin(
  origin: string | undefined,
  allowedOrigins: readonly string[],
  requestHost: string | undefined,
): boolean {
  if (!origin) return true;
  if (allowedOrigins.includes(origin)) return true;

  try {
    const originHost = new URL(origin).host;
    return Boolean(requestHost && originHost === requestHost);
  } catch {
    return false;
  }
}

export function loadServerSecurityConfig(
  env: NodeJS.ProcessEnv = process.env,
): ServerSecurityConfig {
  const parent = resolveParentPin(env);
  return {
    production: isProductionRuntime(env),
    parentPin: parent.pin,
    parentPinSource: parent.source,
    corsOrigins: resolveCorsOrigins(env),
  };
}
