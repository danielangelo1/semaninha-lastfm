import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import Lab from "../Lab";
import { LAB_EXPERIMENTS } from "../../../constants/lab";

describe("Lab", () => {
  it("links to every registered experiment", () => {
    render(
      <MemoryRouter>
        <Lab />
      </MemoryRouter>,
    );

    const hrefs = screen.getAllByRole("link").map((link) => link.getAttribute("href"));
    expect(hrefs).toEqual(LAB_EXPERIMENTS.map(({ path }) => path));
  });

  it("keeps every experiment under /lab/", () => {
    for (const { slug, path } of LAB_EXPERIMENTS) {
      expect(path).toBe(`/lab/${slug}`);
    }
  });
});
