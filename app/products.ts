export type Product = {
  name: string;
  price: number;
};

export type Counts = Record<string, number>;

// Products are stored in the URL as a single `p` search param so the list can
// be shared with anybody by copying the link. Each product is encoded as
// `name~price`, entries separated by `;`. Name and price are URL-encoded.
export const PARAM = "p";

export function encodeProducts(products: Product[]): string {
  return products
    .map((p) => `${encodeURIComponent(p.name)}~${p.price}`)
    .join(";");
}

export function decodeProducts(value: string | null): Product[] {
  if (!value) return [];
  return value.split(";").flatMap((entry): Product[] => {
    const [rawName, rawPrice] = entry.split("~");
    const name = decodeURIComponent(rawName || "").trim();
    const price = Number(rawPrice);
    if (!name || !Number.isFinite(price) || price < 0) return [];
    return [{ name, price }];
  });
}

export function formatEur(value: number): string {
  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
  }).format(value);
}
