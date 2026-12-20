import { render, screen, waitFor } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import Canvas from "../Canvas";
import { createAlbumImage } from "../../../utils/generateCanvas";
import { AlbumApiResponse } from "../../../types/apiResponse";
import { UserRequest } from "../../../types/userRequest";

// Mock the generateCanvas utils
vi.mock("../../../utils/generateCanvas", () => ({
  createAlbumImage: vi.fn().mockResolvedValue("data:image/png;base64,mock"),
  createSpotifyImage: vi.fn().mockResolvedValue("data:image/png;base64,mock"),
}));

describe("Canvas Component", () => {
  const mockAlbumData: AlbumApiResponse = {
    topalbums: {
      album: [
        {
          name: "Test Album",
          artist: { name: "Test Artist", mbid: "", url: "" },
          image: [{ "#text": "test-image-url", size: "large" }],
          playcount: "100",
          mbid: "",
          url: "",
        },
      ],
    },
  };

  const mockUserInput: UserRequest = {
    user: "dandowski",
    period: "7day",
    limit: "3",
    showAlbum: true,
    showPlays: true,
    type: "albums",
  };

  it("renders canvas component with loading state", () => {
    render(<Canvas data={mockAlbumData} userInput={mockUserInput} />);

    // Should show loading spinner initially
    expect(screen.getByLabelText("canvas.loading")).toBeInTheDocument();
  });

  it("reserves the collage's space while the data is still being fetched", () => {
    const { container } = render(
      <Canvas data={null} userInput={{ ...mockUserInput, limit: "2x6" }} />,
    );

    expect(container.firstElementChild).toHaveStyle({ aspectRatio: "433 / 1300", maxWidth: "433px" });
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("gives the space back when the collage can't be drawn", async () => {
    vi.mocked(createAlbumImage).mockRejectedValueOnce(new Error("draw failed"));
    const { container } = render(<Canvas data={mockAlbumData} userInput={mockUserInput} />);

    await waitFor(() => expect(container).toBeEmptyDOMElement());
  });

  it("renders image after loading", async () => {
    render(<Canvas data={mockAlbumData} userInput={mockUserInput} />);

    // Wait for image to load (translations aren't loaded in tests, so t() returns the key)
    const image = await screen.findByAltText("canvas.altText");
    expect(image).toBeInTheDocument();
    expect(image).toHaveAttribute("src", "data:image/png;base64,mock");
  });
});
