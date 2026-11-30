import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { toast } from "react-toastify";
import Wrapped from "../Wrapped";

// The data hook keeps real React state, so fetching re-renders the page like the real one
vi.mock("../../../hooks/useWrappedData", async () => {
  const { useState } = await vi.importActual<typeof import("react")>("react");
  return {
    useWrappedData: () => {
      const [wrappedData, setWrappedData] = useState<{ username: string } | null>(null);
      return {
        wrappedData,
        loading: false,
        error: null,
        fetchWrappedData: async (username: string) => setWrappedData({ username }),
        clearData: () => setWrappedData(null),
      };
    },
  };
});

vi.mock("../../../utils/generateWrappedCanvas", () => ({
  generateWrappedCanvas: async () => ({
    toDataURL: () => "data:image/png;base64,wrapped",
  }),
}));

vi.mock("react-toastify", () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

describe("Wrapped page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("announces the Wrapped only after the image has loaded, and scrolls to it", async () => {
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;

    render(<Wrapped />);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "testuser" } });
    await act(async () => {
      fireEvent.click(screen.getByRole("button"));
    });

    // Data fetched and image drawn, but the browser hasn't shown it yet
    const image = await screen.findByRole("img");
    expect(toast.success).not.toHaveBeenCalled();
    expect(scrollIntoView).not.toHaveBeenCalled();

    fireEvent.load(image);
    expect(toast.success).toHaveBeenCalledTimes(1);
    expect(scrollIntoView).toHaveBeenCalledTimes(1);

    // A redraw of the same Wrapped (e.g. a language change) stays quiet
    fireEvent.load(image);
    expect(toast.success).toHaveBeenCalledTimes(1);
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
  });
});
