import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import i18n from "../../../i18n";
import { getSavedLanguage } from "../../../i18n/preference";
import LanguageSuggestion from "../LanguageSuggestion";

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <LanguageSuggestion />
    </MemoryRouter>,
  );

describe("LanguageSuggestion", () => {
  beforeEach(async () => {
    localStorage.clear();
    vi.spyOn(navigator, "languages", "get").mockReturnValue(["es-MX"]);
    await i18n.changeLanguage("pt");
  });
  afterEach(() => vi.restoreAllMocks());

  it("offers the current page in the browser's language, in that language", () => {
    renderAt("/about");
    expect(screen.getByRole("link", { name: "Ver esta página en español" })).toHaveAttribute(
      "href",
      "/es/about",
    );
  });

  it("stays dismissed", () => {
    const { unmount } = renderAt("/");
    fireEvent.click(screen.getByRole("button"));
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(getSavedLanguage()).toBe("pt");

    unmount();
    renderAt("/");
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});
