import { render, screen, waitFor } from "@testing-library/react";
import Home from "./Home";

test("loads rates from the key-free service and shows the provider attribution", async () => {
  const originalFetch = global.fetch;
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ result: "success", base_code: "USD", rates: { USD: 1, AED: 4 } }),
  });
  try {
    render(<Home />);
    await waitFor(() => expect(screen.getByRole("combobox", { name: "From:" })).toBeEnabled());
    expect(global.fetch).toHaveBeenCalledWith(
      "https://open.er-api.com/v6/latest/USD",
      expect.objectContaining({ credentials: "omit" })
    );
    expect(screen.getByRole("link", { name: "Rates By Exchange Rate API" }))
      .toHaveAttribute("href", "https://www.exchangerate-api.com");
  } finally {
    global.fetch = originalFetch;
  }
});
