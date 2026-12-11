import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import Home from "./Home";

const originalFetch = global.fetch;
const response = {
  ok: true,
  json: async () => ({ result: "success", base_code: "USD", rates: { USD: 1, AED: 4, EUR: 0.8 } }),
};

afterEach(() => {
  global.fetch = originalFetch;
});

test("converts either direction from one rate table and clears an empty amount", async () => {
  global.fetch = jest.fn().mockResolvedValue(response);
  render(<Home />);
  const from = screen.getByRole("combobox", { name: "From:" });
  const to = screen.getByRole("combobox", { name: "To:" });
  await waitFor(() => expect(from).toBeEnabled());
  const amount = screen.getByRole("spinbutton");
  fireEvent.input(amount, { target: { value: "10" } });
  expect(screen.getByText("10 AED")).toBeInTheDocument();
  fireEvent.change(to, { target: { value: "EUR" } });
  expect(screen.getByText("2 EUR")).toBeInTheDocument();
  fireEvent.change(from, { target: { value: "USD" } });
  expect(screen.getByText("8 EUR")).toBeInTheDocument();
  fireEvent.input(amount, { target: { value: "" } });
  expect(screen.queryByText("8 EUR")).not.toBeInTheDocument();
  expect(global.fetch).toHaveBeenCalledTimes(1);
});

test("recovers after the rate service fails", async () => {
  global.fetch = jest.fn().mockResolvedValueOnce({ ok: false }).mockResolvedValueOnce(response);
  render(<Home />);
  expect(await screen.findByRole("alert")).toHaveTextContent("Exchange rates are unavailable");
  expect(screen.getByRole("combobox", { name: "To:" })).toBeDisabled();
  fireEvent.click(screen.getByRole("button", { name: "Retry" }));
  await waitFor(() => expect(screen.getByRole("combobox", { name: "To:" })).toBeEnabled());
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});
