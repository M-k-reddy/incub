/** Source of "now". Injected so time-based business rules are testable. */
export type Clock = { now(): Date };

export const systemClock: Clock = { now: () => new Date() };
