"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import styles from "../page.module.css";
import {
  type Product,
  decodeProducts,
  encodeProducts,
  formatEur,
  PARAM,
} from "../products";

function ChangeProducts() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const products = useMemo(
    () => decodeProducts(searchParams.get(PARAM)),
    [searchParams]
  );

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [error, setError] = useState("");

  // Link back to the list, preserving the current products.
  const query = searchParams.toString();
  const backHref = query ? `/?${query}` : "/";

  // Edits update the URL of this page directly, so the list below stays live
  // and the change is carried back to the calculator.
  function writeProducts(next: Product[]) {
    const params = new URLSearchParams(searchParams.toString());
    if (next.length === 0) {
      params.delete(PARAM);
    } else {
      params.set(PARAM, encodeProducts(next));
    }
    const q = params.toString();
    router.replace(q ? `?${q}` : "?", { scroll: false });
  }

  function addProduct(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = name.trim();
    const parsed = Number(price.replace(",", "."));

    if (!trimmed) {
      setError("Bitte einen Produktnamen eingeben.");
      return;
    }
    if (!Number.isFinite(parsed) || parsed < 0) {
      setError("Bitte einen gültigen Preis eingeben.");
      return;
    }
    if (products.some((p) => p.name === trimmed)) {
      setError("Ein Produkt mit diesem Namen existiert bereits.");
      return;
    }

    writeProducts([...products, { name: trimmed, price: parsed }]);
    setName("");
    setPrice("");
    setError("");
  }

  function removeProduct(target: string) {
    writeProducts(products.filter((p) => p.name !== target));
  }

  return (
    <main className={styles.main}>
      <h1 className={styles.title}>Produkte bearbeiten</h1>

      <form className={styles.addForm} onSubmit={addProduct}>
        <input
          className={styles.input}
          type="text"
          placeholder="Produktname"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setError("");
          }}
          aria-label="Produktname"
        />
        <input
          className={styles.input}
          type="number"
          min="0"
          step="0.01"
          placeholder="Preis (EUR)"
          value={price}
          onChange={(e) => {
            setPrice(e.target.value);
            setError("");
          }}
          aria-label="Preis in EUR"
        />

        {error && <p className={styles.error}>{error}</p>}

        <button className={styles.addButton} type="submit">
          Hinzufügen
        </button>
      </form>

      {products.length > 0 && (
        <ul className={styles.editList}>
          {products.map((p) => (
            <li key={p.name} className={styles.editItem}>
              <span className={styles.editName}>{p.name}</span>
              <span className={styles.editPrice}>{formatEur(p.price)}</span>
              <button
                className={styles.editRemove}
                type="button"
                onClick={() => removeProduct(p.name)}
                aria-label={`${p.name} entfernen`}
              >
                Entfernen
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className={styles.footer}>
        <Link className={styles.addLink} href={backHref}>
          Fertig
        </Link>
      </div>
    </main>
  );
}

export default function ChangePage() {
  return (
    <Suspense fallback={null}>
      <ChangeProducts />
    </Suspense>
  );
}
