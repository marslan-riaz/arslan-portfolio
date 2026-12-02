import site from "@/data/site.json";

/**
 * Years in production since site.careerStart (YYYY-MM), as whole years.
 * Exactly N years → "N"; N years and some months → "N+".
 */
export function yearsOfExperience(now = new Date()) {
  const [startYear, startMonth] = site.careerStart.split("-").map(Number);
  const months = (now.getFullYear() - startYear) * 12 + (now.getMonth() + 1 - startMonth);
  const years = Math.floor(months / 12);
  return months % 12 === 0 ? `${years}` : `${years}+`;
}

/** Replaces {years} in copy from the data files. */
export const withYears = (text: string) => text.replaceAll("{years}", yearsOfExperience());
