import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
import i18n from "../../../i18n";
import { getSavedLanguage } from "../../../i18n/preference";
import LanguageSwitcher from "../LanguageSwitcher";

describe("LanguageSwitcher", () => {
  beforeEach(async () => {
    localStorage.clear();
    await i18n.changeLanguage("en");
  });

  it("links to the same page in every language and marks the current one", () => {
    render(
      <MemoryRouter basename="/en" initialEntries={["/en/about"]}>
        <LanguageSwitcher />
      </MemoryRouter>,
    );

    expect(screen.getByRole("link", { name: "Português" })).toHaveAttribute("href", "/about");
    expect(screen.getByRole("link", { name: "Español" })).toHaveAttribute("href", "/es/about");
    expect(screen.getByRole("link", { name: "English" })).toHaveAttribute("aria-current", "true");
  });

  it("remembers the choice", () => {
    render(
      <MemoryRouter>
        <LanguageSwitcher />
      </MemoryRouter>,
    );
    const link = screen.getByRole("link", { name: "Español" });
    // jsdom can't navigate
    link.addEventListener("click", (event) => event.preventDefault());
    fireEvent.click(link);
    expect(getSavedLanguage()).toBe("es");
  });
});
