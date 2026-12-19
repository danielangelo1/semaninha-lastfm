import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import i18n from "../../../i18n";
import LanguageSwitcher from "../LanguageSwitcher";

describe("LanguageSwitcher", () => {
  beforeEach(async () => {
    await i18n.changeLanguage("pt");
  });

  it("switches to the chosen language and updates <html lang>", async () => {
    render(<LanguageSwitcher />);
    expect(document.documentElement.lang).toBe("pt-BR");

    fireEvent.change(screen.getByRole("combobox", { name: "Idioma" }), { target: { value: "es" } });

    await waitFor(() => expect(screen.getByRole("combobox")).toHaveValue("es"));
    expect(document.documentElement.lang).toBe("es");
    expect(i18n.t("form.generate")).toBe("Generar");
  });

  it.each([
    ["es-AR", "es"],
    ["en-US", "en"],
    ["fr-FR", "pt"],
  ])("shows the language actually in use for %s", async (detected, shown) => {
    await i18n.changeLanguage(detected);
    render(<LanguageSwitcher />);
    expect(screen.getByRole("combobox")).toHaveValue(shown);
  });
});
