import type { Clock, IdGenerator } from "@ports/idGenerator";

export class CryptoIdGenerator implements IdGenerator {
  next(): string {
    if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
      return crypto.randomUUID();
    }
    return `id-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }
}

export class SystemClock implements Clock {
  now(): number {
    return Date.now();
  }
}
