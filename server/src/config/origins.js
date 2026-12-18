import { env } from "./env.js";

const DEFAULT_ORIGINS = [
  "https://hprolms.vercel.app",
  "http://localhost:5173"
];

export function normalizeOrigin(origin) {
  return String(origin || "").trim().replace(/\/+$/, "");
}

function originFromHeader(value) {
  if (!value) return "";
  try {
    return normalizeOrigin(new URL(value).origin);
  } catch {
    return "";
  }
}

function hostOf(origin) {
  try {
    return new URL(origin).host;
  } catch {
    return "";
  }
}

export function getAllowedOrigins() {
  const configured = env.CORS_ORIGINS
    ? env.CORS_ORIGINS.split(",").map(normalizeOrigin).filter(Boolean)
    : [];

  return new Set([
    ...DEFAULT_ORIGINS,
    normalizeOrigin(env.CLIENT_URL),
    ...configured
  ]);
}

export function resolveFrontendOrigin(req) {
  const allowedOrigins = getAllowedOrigins();
  const requestHost = req?.get?.("host") || "";

  const headerCandidates = [
    originFromHeader(req?.get?.("origin")),
    originFromHeader(req?.get?.("referer"))
  ].filter(Boolean);

  for (const candidate of headerCandidates) {
    if (allowedOrigins.has(candidate) && hostOf(candidate) !== requestHost) {
      return candidate;
    }
  }

  const configuredClient = normalizeOrigin(env.CLIENT_URL);
  if (configuredClient && hostOf(configuredClient) !== requestHost) {
    return configuredClient;
  }

  const candidates = Array.from(allowedOrigins).filter((origin) => hostOf(origin) !== requestHost);
  if (env.NODE_ENV === "production") {
    const nonLocal = candidates.find((origin) => !origin.includes("localhost") && !origin.includes("127.0.0.1"));
    if (nonLocal) return nonLocal;
  }

  return candidates[0] || configuredClient || DEFAULT_ORIGINS[0];
}
