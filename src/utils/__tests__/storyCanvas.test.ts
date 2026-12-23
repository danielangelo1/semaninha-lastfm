import { describe, expect, it } from "vitest";
import { Ctx, fitText, wrapText } from "../storyCanvas";

// Every character is as wide as the font size
const createCtx = () => {
  let size = 1;
  const ctx = { measureText: (text: string) => ({ width: text.length * size }) } as unknown as Ctx;
  return { ctx, applyFont: (next: number) => (size = next) };
};

describe("wrapText", () => {
  it("breaks between words", () => {
    expect(wrapText(createCtx().ctx, "one two  three\nfour", 8)).toEqual(["one two", "three", "four"]);
  });

  it("cuts a word wider than the line", () => {
    expect(wrapText(createCtx().ctx, "hi abcdefghij", 5)).toEqual(["hi", "abcd…"]);
  });
});

describe("fitText", () => {
  it("uses the largest size that fits", () => {
    const { ctx, applyFont } = createCtx();

    const result = fitText(ctx, "aaa bbb", { maxWidth: 14, maxHeight: 4, sizes: [4, 2, 1], lineHeight: 1, applyFont });

    expect(result).toEqual({ lines: ["aaa bbb"], size: 2, lineHeight: 2 });
  });

  it("ends in an ellipsis when even the smallest size is too tall", () => {
    const { ctx, applyFont } = createCtx();

    const result = fitText(ctx, "aaa bbb ccc", { maxWidth: 4, maxHeight: 2, sizes: [2, 1], lineHeight: 1, applyFont });

    expect(result.lines).toEqual(["aaa", "bbb…"]);
  });
});
