export function getEnv(name: string): string | undefined {
  if (typeof process === "undefined") {
    return undefined;
  }
  const value = (process.env as Record<string, string | undefined>)[name];
  if (value !== undefined && value !== "") {
    return value;
  }
  return undefined;
}