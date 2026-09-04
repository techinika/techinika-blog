import { getCloudflareContext } from "@opennextjs/cloudflare";

const bindingCache: Record<string, string | undefined> = {};

export function getEnv(name: string): string | undefined {
  if (typeof process !== "undefined") {
    const value = (process.env as Record<string, string | undefined>)[name];
    if (value !== undefined && value !== "") return value;
  }

  if (name in bindingCache) return bindingCache[name];

  try {
    const { env } = getCloudflareContext();
    const value = (env as Record<string, string | undefined>)[name];
    if (typeof value === "string") {
      bindingCache[name] = value;
      return value;
    }
  } catch {
    // Not running inside a Cloudflare request context (build, static
    // generation, or plain Node). `process.env` is then the only source.
  }

  return undefined;
}