import { useEffect, useState } from "react";
import logo from "./logo.svg";
import "./Home.css";
import Dropdown from "./components/Dropdown.jsx";
import FormAmount from "./components/FormAmount.jsx";

function Home() {
  const [rates, setRates] = useState(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [amount, setAmount] = useState(0);
  const [fromCurrency, setFromCurrency] = useState("AED");
  const [toCurrency, setToCurrency] = useState("AED");

  useEffect(() => {
    const controller = new AbortController();

    async function loadRates() {
      try {
        const response = await fetch("https://open.er-api.com/v6/latest/USD", {
          credentials: "omit",
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Rates request failed");
        const data = await response.json();
        if (data.result !== "success" || data.base_code !== "USD" || data.rates?.USD !== 1) {
          throw new Error("Invalid rate table");
        }
        const entries = Object.entries(data.rates).filter(([code, rate]) =>
          /^[A-Z]{3}$/.test(code) && Number.isFinite(rate) && rate > 0
        );
        if (!controller.signal.aborted) setRates(Object.fromEntries(entries));
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }

    loadRates();
    return () => controller.abort();
  }, [attempt]);

  const codes = rates ? Object.keys(rates).sort() : [];
  const from = rates?.[fromCurrency] ? fromCurrency : "USD";
  const to = rates?.[toCurrency] ? toCurrency : "USD";
  // Both rates are quoted per USD, so their ratio is the cross-currency rate.
  const converted = rates ? Number(amount) * (rates[to] / rates[from]) : NaN;

  function retry() {
    setFailed(false);
    setAttempt(previous => previous + 1);
  }

  return (
    <div className="Home">
      <img src={logo} className="Home-logo" alt="logo" />
      <div className="Home-body">
        <div>
          <FormAmount onChange={setAmount} />
        </div>
        <div className="Dropdowns-container">
          <div className="Dropdown">
            <span id="from-currency">From:</span>
            <Dropdown codes={codes} value={from} labelId="from-currency" onSelect={setFromCurrency} />
          </div>
          <div className="Dropdown">
            <span id="to-currency">To:</span>
            <Dropdown codes={codes} value={to} labelId="to-currency" onSelect={setToCurrency} />
          </div>
        </div>
        {failed && (
          <p role="alert">
            Exchange rates are unavailable. <button type="button" onClick={retry}>Retry</button>
          </p>
        )}
        {!rates && !failed && <p role="status">Loading exchange rates…</p>}
        <span className="Input" aria-live="polite">
          {amount !== 0 && Number.isFinite(converted) ? `${Number(converted.toPrecision(12))} ${to}` : ""}
        </span>
        <a className="Home-link" href="https://www.exchangerate-api.com">Rates By Exchange Rate API</a>
      </div>
    </div>
  );
}

export default Home;
