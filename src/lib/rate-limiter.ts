/**
 * Simple in-memory rate limiter
 * Used for API endpoints like certificate verification
 */

interface RateLimitConfig {
  maxRequests: number;
  windowMs: number; // Time window in milliseconds
}

interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetTime: number;
}

/**
 * In-memory rate limiter using Map
 * Note: This is suitable for single-server deployments.
 * For distributed systems, consider using Redis.
 */
export class RateLimiter {
  private config: RateLimitConfig;
  private requests: Map<string, number[]> = new Map();

  constructor(config: RateLimitConfig) {
    this.config = config;
  }

  async checkLimit(identifier: string): Promise<RateLimitResult> {
    const now = Date.now();
    const windowStart = now - this.config.windowMs;

    // Get request timestamps for this identifier
    let timestamps = this.requests.get(identifier) || [];

    // Filter out timestamps outside the current window
    timestamps = timestamps.filter(timestamp => timestamp > windowStart);

    // Check if limit exceeded
    const allowed = timestamps.length < this.config.maxRequests;
    const remaining = Math.max(0, this.config.maxRequests - timestamps.length);

    if (allowed) {
      // Add current request
      timestamps.push(now);
      this.requests.set(identifier, timestamps);
    }

    // Calculate reset time (when oldest request leaves the window)
    let resetTime = now;
    if (timestamps.length > 0) {
      resetTime = timestamps[0] + this.config.windowMs;
    }

    return {
      allowed,
      remaining,
      resetTime,
    };
  }

  /**
   * Clear old entries to prevent memory leak
   * Should be called periodically
   */
  cleanup(): void {
    const now = Date.now();
    const windowStart = now - this.config.windowMs;

    for (const [identifier, timestamps] of this.requests.entries()) {
      const filtered = timestamps.filter(t => t > windowStart);
      if (filtered.length === 0) {
        this.requests.delete(identifier);
      } else {
        this.requests.set(identifier, filtered);
      }
    }
  }
}

// Start cleanup interval (every 5 minutes)
if (typeof global !== 'undefined') {
  setInterval(() => {
    // Cleanup would happen here
  }, 5 * 60 * 1000);
}
