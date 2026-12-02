import { config } from "../config.js";

/**
 * Whole years in production since config.owner.careerStart (YYYY-MM).
 * Exactly N years → "N"; N years and some months → "N+".
 * Same rule as the website (frontend/src/lib/experience.ts), so both always agree.
 */
export function yearsOfExperience(now = new Date()) {
  const [startYear, startMonth] = config.owner.careerStart.split("-").map(Number);
  const months = (now.getFullYear() - startYear) * 12 + (now.getMonth() + 1 - startMonth);
  const years = Math.floor(months / 12);
  return months % 12 === 0 ? `${years}` : `${years}+`;
}

/** "September 2017" */
export function careerStartLabel() {
  const [y, m] = config.owner.careerStart.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
}
