/**
 * Thin wrapper around the Web Crypto API.
 *
 * - Uses the native `crypto.randomUUID()` when available.
 * - Falls back to building a RFC 4122 v4 UUID from `crypto.getRandomValues()`
 *   (needed in insecure contexts / older runtimes where `randomUUID` is missing).
 * - Centralises randomness so the rest of the app never touches `globalThis.crypto`.
 */

export interface CryptoSource {
  getRandomValues<T extends ArrayBufferView>(array: T): T;
  randomUUID?: () => string;
}

function resolveCryptoSource(): CryptoSource {
  const candidate = (globalThis as { crypto?: CryptoSource }).crypto;

  if (candidate && typeof candidate.getRandomValues === "function") {
    return candidate;
  }

  throw new Error(
      "Web Crypto API is unavailable in this environment. " +
      "Use Node 19+ or a modern browser, or pass a CryptoSource into new CryptoService(...)."
  );
}

export class CryptoService {
  private readonly source: CryptoSource;

  constructor(source: CryptoSource = resolveCryptoSource()) {
    this.source = source;
  }

  /** RFC 4122 version 4 UUID, native when the runtime supports it. */
  randomUUID(): string {
    if (typeof this.source.randomUUID === "function") {
      return this.source.randomUUID();
    }

    return this.uuidFromRandomBytes();
  }

  /** Cryptographically secure random bytes. */
  randomBytes(length: number): Uint8Array {
    if (!Number.isInteger(length) || length <= 0) {
      throw new RangeError(
          "randomBytes() length must be a positive integer."
      );
    }

    const bytes = new Uint8Array(length);
    this.source.getRandomValues(bytes);

    return bytes;
  }

  /** Lowercase hex string of exactly `length` characters. */
  randomHex(length: number): string {
    if (!Number.isInteger(length) || length <= 0) {
      throw new RangeError(
          "randomHex() length must be a positive integer."
      );
    }

    const bytes = this.randomBytes(Math.ceil(length / 2));
    const hex = Array.from(bytes, (byte) =>
        byte.toString(16).padStart(2, "0")
    ).join("");

    return hex.slice(0, length);
  }

  /** Uniform integer in [minInclusive, maxExclusive), rejection-sampled. */
  randomInt(minInclusive: number, maxExclusive: number): number {
    if (
        !Number.isInteger(minInclusive) ||
        !Number.isInteger(maxExclusive) ||
        maxExclusive <= minInclusive
    ) {
      throw new RangeError(
          "randomInt() requires integer bounds with min < max."
      );
    }

    const range = maxExclusive - minInclusive;

    if (range > 0x1_0000_0000) {
      throw new RangeError(
          "randomInt() range exceeds 2^32."
      );
    }

    const uint32Span = 0x1_0000_0000;
    const limit = uint32Span - (uint32Span % range);
    const buffer = new Uint32Array(1);

    let value = 0;

    do {
      this.source.getRandomValues(buffer);
      value = buffer[0]!;
    } while (value >= limit);

    return minInclusive + (value % range);
  }

  private uuidFromRandomBytes(): string {
    const bytes = this.randomBytes(16);

    // Set UUID version 4.
    const b6 = bytes[6]!;
    bytes[6] = (b6 & 0x0f) | 0x40;

    // Set RFC 4122 variant.
    const b8 = bytes[8]!;
    bytes[8] = (b8 & 0x3f) | 0x80;

    const hex = Array.from(bytes, (byte) =>
        byte.toString(16).padStart(2, "0")
    ).join("");

    return [
      hex.slice(0, 8),
      hex.slice(8, 12),
      hex.slice(12, 16),
      hex.slice(16, 20),
      hex.slice(20, 32),
    ].join("-");
  }
}

/**
 * Lazy singleton so importing this module on the server (where
 * `globalThis.crypto` might be missing on older Node) doesn't throw at import time.
 */
let singleton: CryptoService | null = null;

export function getCryptoService(): CryptoService {
  if (!singleton) {
    singleton = new CryptoService();
  }

  return singleton;
}