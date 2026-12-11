// Official GGSIPU grading scheme (single source of truth)
export const GRADE_SCALE = [
  { min: 90, range: "90–100", grade: "O", point: 10 },
  { min: 75, range: "75–89", grade: "A+", point: 9 },
  { min: 65, range: "65–74", grade: "A", point: 8 },
  { min: 55, range: "55–64", grade: "B+", point: 7 },
  { min: 50, range: "50–54", grade: "B", point: 6 },
  { min: 45, range: "45–49", grade: "C", point: 5 },
  { min: 40, range: "40–44", grade: "P", point: 4 },
  { min: 0, range: "Below 40 / absent", grade: "F", point: 0 },
] as const;

export type Subject = { id: string; name: string; marks: string; credits: string };
export type Row = { name: string; marks: number; credits: number; grade: string; point: number; weighted: number };

export const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
export const gradeFor = (marks: number) => GRADE_SCALE.find((g) => marks >= g.min)!;

export function validate(subjects: Subject[]): string[] {
  const errs: string[] = [];
  if (!subjects.length) errs.push("Add at least one subject.");
  subjects.forEach((s, i) => {
    const label = s.name.trim() || `Subject ${i + 1}`;
    const m = Number(s.marks), c = Number(s.credits);
    if (s.marks.trim() === "" || isNaN(m) || m < 0 || m > 100) errs.push(`${label}: enter marks between 0 and 100.`);
    if (s.credits.trim() === "" || isNaN(c) || c <= 0) errs.push(`${label}: enter credits greater than 0.`);
  });
  return errs;
}

// CGPA = Σ(Cni × Gni) / Σ(Cni), rounded to 2 decimal places
export function calculate(subjects: Subject[]) {
  const rows: Row[] = subjects.map((s, i) => {
    const marks = Number(s.marks), credits = Number(s.credits), g = gradeFor(marks);
    return { name: s.name.trim() || `Subject ${i + 1}`, marks, credits, grade: g.grade, point: g.point, weighted: credits * g.point };
  });
  const totalCredits = rows.reduce((a, r) => a + r.credits, 0);
  const totalWeighted = rows.reduce((a, r) => a + r.weighted, 0);
  return { rows, totalCredits: round2(totalCredits), totalWeighted: round2(totalWeighted), cgpa: round2(totalWeighted / totalCredits) };
}

export function division(cgpa: number) {
  if (cgpa >= 10) return "Exemplary Performance*";
  if (cgpa >= 6.5) return "First Division";
  if (cgpa >= 5) return "Second Division";
  if (cgpa >= 4) return "Third Division";
  return "Below pass";
}
