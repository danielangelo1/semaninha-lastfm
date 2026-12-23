import { describe, expect, it } from "vitest";
import vercelConfig from "../../vercel.json";

const csp = vercelConfig.headers[0].headers.find(
  ({ key }) => key === "Content-Security-Policy",
)!.value;

const allows = (directive: string, host: string) => {
  const sources = csp
    .split("; ")
    .find((entry) => entry.startsWith(`${directive} `))!
    .split(" ");
  // "*.example.com" covers subdomains only, never example.com itself
  return sources.some((source) =>
    source === "https:" ||
    (source.startsWith("https://*.")
      ? host.endsWith(source.slice("https://*".length))
      : source === `https://${host}`),
  );
};

describe("vercel.json", () => {
  it.each([
    ["connect-src", "region1.google-analytics.com"],
    ["connect-src", "analytics.google.com"],
    ["connect-src", "www.google.com"],
    ["connect-src", "stats.g.doubleclick.net"],
    ["connect-src", "ep1.adtrafficquality.google"],
    ["img-src", "www.google.com.br"],
    ["script-src", "www.ezojs.com"],
    ["script-src", "cmp.gatekeeperconsent.com"],
    ["script-src", "the.gatekeeperconsent.com"],
    ["script-src", "ezoicanalytics.com"],
    ["frame-src", "googleads.g.doubleclick.net"],
  ])("CSP %s lets Analytics and Ezoic reach %s", (directive, host) => {
    expect(allows(directive, host)).toBe(true);
  });

  it("serves the app for unknown pages but not for missing files", () => {
    const rewrite = new RegExp(`^${vercelConfig.rewrites[0].source}$`);

    for (const path of ["/", "/old-page", "/en/old-page"]) {
      expect(path).toMatch(rewrite);
    }
    for (const path of ["/nope.txt", "/en/nope.json", "/.well-known/ard.json", "/.well-known/x", "/assets/a.js"]) {
      expect(path).not.toMatch(rewrite);
    }
  });
});
