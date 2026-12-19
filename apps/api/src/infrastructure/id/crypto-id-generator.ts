import { randomUUID } from 'node:crypto';

/** مولد معرفات عشوائي آمن — UUID v4 عبر crypto المدمج. */
export class CryptoIdGenerator {
  next(): string {
    return randomUUID();
  }
}
