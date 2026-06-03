"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import styles from "./page.module.css";
import { type Counts, decodeProducts, formatEur, PARAM } from "./products";

const COUNTS_KEY = "calculator-counts";

function Calculator() {
  const searchParams = useSearchParams();

  const products = useMemo(
    () => decodeProducts(searchParams.get(PARAM)),
    [searchParams]
  );

  // Counts live only in the browser. They are kept in localStorage so they
  // survive the trip to the /add route and back.
  const [counts, setCounts] = useState<Counts>({});
  const [loaded, setLoaded] = useState(false);

  // What the customer handed over, for the change calculation.
  const [paid, setPaid] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(COUNTS_KEY);
      if (raw) setCounts(JSON.parse(raw));
    } catch {
      // ignore corrupted storage
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(COUNTS_KEY, JSON.stringify(counts));
    } catch {
      // ignore storage write failures (e.g. private mode)
    }
  }, [counts, loaded]);

  function changeCount(target: string, delta: number) {
    setCounts((prev) => {
      const current = prev[target] || 0;
      const next = Math.max(0, current + delta);
      return { ...prev, [target]: next };
    });
  }

  function resetCounts() {
    setCounts({});
    setPaid("");
  }

  const total = products.reduce(
    (sum, p) => sum + p.price * (counts[p.name] || 0),
    0
  );

  const hasCounts = products.some((p) => (counts[p.name] || 0) > 0);

  const paidValue = Number(paid.replace(",", "."));
  const hasPaid = paid.trim() !== "" && Number.isFinite(paidValue);
  const change = hasPaid ? paidValue - total : null;

  const canReset = hasCounts || paid.trim() !== "";

  // Carry the current product list to the edit route.
  const query = searchParams.toString();
  const changeHref = query ? `/change?${query}` : "/change";

  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <h1 className={styles.title}>Preisrechner</h1>
        <Link className={styles.editLink} href={changeHref}>
          Bearbeiten
        </Link>
      </header>

      {products.length === 0 ? (
        <p className={styles.empty}>
          Noch keine Produkte. Tippe auf „Bearbeiten".
        </p>
      ) : (
        <ul className={styles.list}>
          {products.map((p) => {
            const count = counts[p.name] || 0;
            return (
              <li key={p.name} className={styles.item}>
                <div className={styles.itemTop}>
                  <span className={styles.itemName}>{p.name}</span>
                  <span className={styles.itemSubtotal}>
                    {formatEur(p.price * count)}
                  </span>
                </div>
                <div className={styles.itemBottom}>
                  <span className={styles.itemPrice}>
                    {formatEur(p.price)} / Stück
                  </span>
                  <div className={styles.counter}>
                    <button
                      className={styles.counterButton}
                      type="button"
                      onClick={() => changeCount(p.name, -1)}
                      aria-label={`${p.name} verringern`}
                      disabled={count === 0}
                    >
                      −
                    </button>
                    <span className={styles.count}>{count}</span>
                    <button
                      className={styles.counterButton}
                      type="button"
                      onClick={() => changeCount(p.name, 1)}
                      aria-label={`${p.name} erhöhen`}
                    >
                      +
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <div className={styles.footer}>
        <div className={styles.total}>
          <span>Summe</span>
          <span className={styles.totalValue}>{formatEur(total)}</span>
        </div>
        <div className={styles.payRow}>
          <label className={styles.payLabel} htmlFor="paid">
            Gegeben
          </label>
          <div className={styles.payInputWrap}>
            <input
              id="paid"
              className={styles.payInput}
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              placeholder="0,00"
              value={paid}
              onChange={(e) => setPaid(e.target.value)}
              aria-label="Erhaltener Betrag in EUR"
            />
            <span className={styles.payCurrency}>€</span>
          </div>
        </div>
        {hasPaid && change !== null && (
          <div className={styles.changeRow}>
            <span>Wechselgeld</span>
            <span
              className={change < 0 ? styles.changeNegative : styles.changeValue}
            >
              {formatEur(change)}
            </span>
          </div>
        )}
        <button
          className={styles.resetButton}
          type="button"
          onClick={resetCounts}
          disabled={!canReset}
        >
          Zurücksetzen
        </button>
      </div>
    </main>
  );
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <Calculator />
    </Suspense>
  );
}
