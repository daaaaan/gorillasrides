export class RateLimiter {
  private shortWindowRequests = 0;
  private dailyRequests = 0;
  private shortWindowStart = Date.now();
  private dailyStart = Date.now();

  private readonly SHORT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
  private readonly DAILY_MS = 24 * 60 * 60 * 1000; // 24 hours
  private readonly SHORT_LIMIT = 190; // Leave buffer from 200
  private readonly DAILY_LIMIT = 1900; // Leave buffer from 2000

  async waitForSlot(): Promise<void> {
    const now = Date.now();

    // Reset short window if expired
    if (now - this.shortWindowStart > this.SHORT_WINDOW_MS) {
      this.shortWindowRequests = 0;
      this.shortWindowStart = now;
    }

    // Reset daily window if expired
    if (now - this.dailyStart > this.DAILY_MS) {
      this.dailyRequests = 0;
      this.dailyStart = now;
    }

    // Check if we need to wait
    if (this.shortWindowRequests >= this.SHORT_LIMIT) {
      const waitTime = this.SHORT_WINDOW_MS - (now - this.shortWindowStart);
      if (waitTime > 0) {
        console.log(`Rate limit: waiting ${Math.ceil(waitTime / 1000)}s for short window`);
        await new Promise((resolve) => setTimeout(resolve, waitTime));
        this.shortWindowRequests = 0;
        this.shortWindowStart = Date.now();
      }
    }

    if (this.dailyRequests >= this.DAILY_LIMIT) {
      throw new Error("Daily Strava API rate limit reached. Try again tomorrow.");
    }

    this.shortWindowRequests++;
    this.dailyRequests++;
  }

  updateFromHeaders(headers: Headers): void {
    const shortUsage = headers.get("x-ratelimit-usage");
    if (shortUsage) {
      const [short, daily] = shortUsage.split(",").map(Number);
      this.shortWindowRequests = short;
      this.dailyRequests = daily;
    }
  }

  getUsage() {
    return {
      shortWindow: this.shortWindowRequests,
      daily: this.dailyRequests,
      shortLimit: this.SHORT_LIMIT,
      dailyLimit: this.DAILY_LIMIT,
    };
  }
}

// Singleton for use across a single sync run
export const rateLimiter = new RateLimiter();
