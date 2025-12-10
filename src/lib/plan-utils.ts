// src/lib/plan-utils.ts

/**
 * Format minutes into a readable string
 */
export function formatMinutes(minutes: number): string {
  if (minutes < 60) {
    return `${minutes}m`;
  }
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (mins === 0) {
    return `${hours}h`;
  }
  return `${hours}h ${mins}m`;
}

/**
 * Format total time with more detail
 */
export function formatTotalTime(minutes: number): string {
  if (minutes < 60) {
    return `${minutes} minutes`;
  }
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (mins === 0) {
    return `${hours} hour${hours > 1 ? 's' : ''}`;
  }
  return `${hours}h ${mins}m`;
}

/**
 * Extract number of days from a goal string
 */
export function extractDays(goal: string): number | null {
  // Match patterns like "in 7 days", "7 days", "in 10 days"
  const dayMatch = goal.match(/(\d+)\s*days?/i);
  if (dayMatch) {
    return parseInt(dayMatch[1], 10);
  }
  
  // Match patterns like "in 2 weeks", "4 weeks"
  const weekMatch = goal.match(/(\d+)\s*weeks?/i);
  if (weekMatch) {
    return parseInt(weekMatch[1], 10) * 7;
  }
  
  return null;
}

/**
 * Generate a unique ID
 */
export function generateId(): string {
  return Math.random().toString(36).substring(2, 11);
}
