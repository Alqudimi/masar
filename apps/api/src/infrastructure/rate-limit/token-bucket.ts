/**
 * دلو الرموز (Token Bucket) — خوارزمية حد المعدل الكلاسيكية.
 * سعة أولية تُستهلك مع كل طلب، وتُستعاد بمعدل ثابت في الدقيقة.
 */
export interface ConsumeResult {
  readonly allowed: boolean;
  readonly retryAfterSeconds: number;
}

export class TokenBucket {
  private tokens: number;
  private lastRefillAtMs: number;

  constructor(
    readonly capacity: number,
    readonly refillPerMinute: number,
    private readonly nowMs: () => number = () => Date.now(),
  ) {
    this.tokens = capacity;
    this.lastRefillAtMs = nowMs();
  }

  tryConsume(): ConsumeResult {
    this.refill();
    if (this.tokens >= 1) {
      this.tokens -= 1;
      return { allowed: true, retryAfterSeconds: 0 };
    }
    const secondsPerToken = 60 / this.refillPerMinute;
    const elapsedSinceRefill = (this.nowMs() - this.lastRefillAtMs) / 1000;
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil(secondsPerToken - elapsedSinceRefill)),
    };
  }

  private refill(): void {
    const now = this.nowMs();
    const elapsedMs = Math.max(0, now - this.lastRefillAtMs);
    if (elapsedMs === 0) {
      return;
    }
    this.lastRefillAtMs = now;
    const refilled = (elapsedMs / 60_000) * this.refillPerMinute;
    if (refilled > 0) {
      this.tokens = Math.min(this.capacity, this.tokens + refilled);
    }
  }
}
