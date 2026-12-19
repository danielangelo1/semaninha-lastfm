import { describe, expect, it } from "vitest";
import en from "../locales/en.json";
import es from "../locales/es.json";
import pt from "../locales/pt.json";

/** Every text as "path.to.key" -> its sorted {{placeholders}} */
const describeTexts = (node: unknown, path = ""): Record<string, string[]> => {
  if (typeof node === "string") return { [path]: (node.match(/{{\w+}}/g) ?? []).sort() };
  return Object.assign(
    {},
    ...Object.entries(node as object).map(([key, value]) =>
      describeTexts(value, path ? `${path}.${key}` : key),
    ),
  );
};

describe("locales", () => {
  it.each([
    ["en", en],
    ["es", es],
  ])("%s has the same keys and placeholders as pt", (_, locale) => {
    expect(describeTexts(locale)).toEqual(describeTexts(pt));
  });
});
