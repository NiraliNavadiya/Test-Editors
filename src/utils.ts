// hash.ts
import xxhash from "xxhash-wasm";

let xxh:any= null;

/**
 * Computes a fast xxHash (64-bit) for a given string.
 * Suitable for change detection & caching (NOT cryptographic use).
 */
export async function computeXXHash(content: string): Promise<string> {
  if (!xxh) {
    xxh = await xxhash();
  }

  // seed must be bigint
  const hash = xxh.h64(content, BigInt(0));

  return hash.toString(16);
}

export function debounce<T extends (...args: any[]) => any>(
  fn: T,
  ms: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout>;
  return function (this: any, ...args: Parameters<T>) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn.apply(this, args), ms);
  };
}

export type HashCallback = (hash: string) => void;
