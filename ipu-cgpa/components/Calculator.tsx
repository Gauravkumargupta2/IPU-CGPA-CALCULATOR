"use client";
import { useEffect, useMemo, useState } from "react";
import { GraduationCap, Moon, Sun, Plus, Trash2, RotateCcw, Calculator as CalcIcon, Download, Copy, Check, Info } from "lucide-react";
import { GRADE_SCALE, Subject, calculate, validate, division } from "@/lib/grading";

const blank = (): Subject => ({ id: Math.random().toString(36).slice(2), name: "", marks: "", credits: "" });
const makeList = (n: number) => Array.from({ length: n }, blank);

export default function Calculator() {
  const [subjects, setSubjects] = useState<Subject[]>(() => makeList(5));
  const [shown, setShown] = useState(false);
  const [dark, setDark] = useState(false);
  const [copied, setCopied] = useState(false);
  useEffect(() => setDark(document.documentElement.classList.contains("dark")), []);

  const errors = useMemo(() => validate(subjects), [subjects]);
  const result = useMemo(() => (errors.length ? null : calculate(subjects)), [subjects, errors]);

  const toggleTheme = () => {
    const d = !dark; setDark(d);
    document.documentElement.classList.toggle("dark", d);
    try { localStorage.setItem("theme", d ? "dark" : "light"); } catch {}
  };
  const setCount = (v: string) => {
    const n = Math.max(1, Math.min(15, parseInt(v) || 1));
    setSubjects((s) => (n > s.length ? [...s, ...makeList(n - s.length)] : s.slice(0, n)));
  };
  const update = (id: string, key: keyof Subject, v: string) => setSubjects((s) => s.map((x) => (x.id === id ? { ...x, [key]: v } : x)));
  const reset = () => { setSubjects(makeList(5)); setShown(false); };
  const copy = async () => {
    if (!result) return;
    const text = [`IPU CGPA: ${result.cgpa.toFixed(2)} (${division(result.cgpa)})`, `Credits: ${result.totalCredits} | Weighted points: ${result.totalWeighted}`,
      ...result.rows.map((r) => `${r.name}: ${r.marks} marks, ${r.credits} cr, ${r.grade} (${r.point})`)].join("\n");
    await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1800);
  };
  const dist = result ? GRADE_SCALE.map((g) => ({ g: g.grade, n: result.rows.filter((r) => r.grade === g.grade).length })) : [];
  const card = "rounded-2xl bg-white p-5 shadow-[0_2px_24px_-12px_rgba(127,29,29,.35)] dark:bg-stone-900 sm:p-7";

  return (
    <main className="mx-auto max-w-5xl px-4 pb-16 pt-6 sm:px-6">
      <header className="flex items-center justify-between print:hidden">
        <div className="flex items-center gap-2 font-bold text-crimson-800 dark:text-red-300">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-crimson-600 text-white"><GraduationCap size={22} /></span>
          IPU CGPA
        </div>
        <button onClick={toggleTheme} className="btn-ghost" aria-label="Toggle dark mode">{dark ? <Sun size={18} /> : <Moon size={18} />}</button>
      </header>

      <section className="py-10 sm:py-14">
        <h1 className="text-4xl font-extrabold tracking-tight text-crimson-800 dark:text-red-200 sm:text-6xl">IPU CGPA Calculator</h1>
        <p className="mt-3 max-w-xl text-lg text-stone-600 dark:text-stone-300">Calculate your semester CGPA accurately using the official GGSIPU grading scheme.</p>
      </section>

      <section className={`${card} print:hidden`}>
        <label className="flex flex-wrap items-center gap-3 font-medium">
          How many subjects do you have in this semester?
          <input type="number" min={1} max={15} value={subjects.length} onChange={(e) => setCount(e.target.value)} className="field w-24" />
        </label>

        <div className="mt-6 hidden grid-cols-[1fr_7rem_6rem_2.5rem] gap-3 px-1 text-sm font-semibold text-stone-500 sm:grid">
          <span>Subject name (optional)</span><span>Marks / 100</span><span>Credits</span><span />
        </div>
        <ul className="mt-2 space-y-3">
          {subjects.map((s, i) => (
            <li key={s.id} className="grid grid-cols-[1fr_1fr_2.5rem] gap-2 rounded-xl border border-red-100 p-3 dark:border-red-950 sm:grid-cols-[1fr_7rem_6rem_2.5rem] sm:border-0 sm:p-1">
              <input aria-label={`Subject ${i + 1} name`} placeholder={`Subject ${i + 1}`} value={s.name} onChange={(e) => update(s.id, "name", e.target.value)} className="field col-span-3 sm:col-span-1" />
              <input aria-label={`Subject ${i + 1} marks`} type="number" inputMode="decimal" min={0} max={100} placeholder="Marks" value={s.marks} onChange={(e) => update(s.id, "marks", e.target.value)} className="field" />
              <input aria-label={`Subject ${i + 1} credits`} type="number" inputMode="decimal" min={0} step="0.5" placeholder="Credits" value={s.credits} onChange={(e) => update(s.id, "credits", e.target.value)} className="field" />
              <button onClick={() => subjects.length > 1 && setSubjects(subjects.filter((x) => x.id !== s.id))} disabled={subjects.length === 1} aria-label={`Remove subject ${i + 1}`} className="grid place-items-center rounded-lg text-stone-400 hover:bg-red-100 hover:text-crimson-600 disabled:opacity-30 dark:hover:bg-red-950"><Trash2 size={18} /></button>
            </li>
          ))}
        </ul>

        {shown && errors.length > 0 && (
          <div role="alert" className="mt-4 rounded-xl bg-red-100 p-4 text-sm text-crimson-800 dark:bg-red-950 dark:text-red-200">
            <p className="font-semibold">Fix these before the CGPA can be calculated:</p>
            <ul className="mt-1 list-disc pl-5">{errors.slice(0, 6).map((e) => <li key={e}>{e}</li>)}</ul>
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-3">
          <button onClick={() => setShown(true)} className="btn bg-crimson-600 text-white hover:bg-crimson-800"><CalcIcon size={18} /> Calculate CGPA</button>
          <button onClick={() => subjects.length < 15 && setSubjects([...subjects, blank()])} className="btn-ghost"><Plus size={18} /> Add subject</button>
          <button onClick={reset} className="btn-ghost"><RotateCcw size={18} /> Reset all</button>
        </div>
      </section>

      {shown && result && (
        <section className="rise mt-8 space-y-6">
          <div className="grid gap-6 md:grid-cols-[1.1fr_1fr]">
            <div className="rounded-2xl bg-crimson-800 p-7 text-white">
              <p className="text-red-200">Your semester CGPA</p>
              <p className="mt-1 text-7xl font-extrabold tabular-nums sm:text-8xl">{result.cgpa.toFixed(2)}</p>
              <p className="mt-2 text-lg font-medium">{division(result.cgpa)} · ≈ {(result.cgpa * 10).toFixed(1)}%</p>
              <div className="mt-5 h-3 overflow-hidden rounded-full bg-white/20" aria-hidden>
                <div className="h-full rounded-full bg-white transition-all duration-700" style={{ width: `${result.cgpa * 10}%` }} />
              </div>
              <div className="mt-6 grid grid-cols-3 gap-3 text-sm">
                <div><p className="text-red-200">Subjects</p><p className="text-2xl font-bold">{result.rows.length}</p></div>
                <div><p className="text-red-200">Credits</p><p className="text-2xl font-bold">{result.totalCredits}</p></div>
                <div><p className="text-red-200">Σ C × G</p><p className="text-2xl font-bold">{result.totalWeighted}</p></div>
              </div>
            </div>
            <div className={card}>
              <h2 className="font-semibold">Grade distribution</h2>
              <div className="mt-4 space-y-2">
                {dist.map(({ g, n }) => (
                  <div key={g} className="flex items-center gap-3 text-sm">
                    <span className="w-6 font-semibold">{g}</span>
                    <div className="h-2.5 flex-1 rounded-full bg-red-100 dark:bg-red-950"><div className="h-full rounded-full bg-crimson-600" style={{ width: `${(n / result.rows.length) * 100}%` }} /></div>
                    <span className="w-4 text-right tabular-nums">{n}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className={card}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-semibold">Subject-wise breakdown</h2>
              <div className="flex gap-2 print:hidden">
                <button onClick={copy} className="btn-ghost">{copied ? <Check size={18} /> : <Copy size={18} />}{copied ? "Copied" : "Copy result"}</button>
                <button onClick={() => window.print()} className="btn-ghost"><Download size={18} /> Download PDF</button>
              </div>
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead className="text-stone-500"><tr>{["Subject", "Marks", "Credits", "Grade", "Grade point", "C × G"].map((h) => <th key={h} className="py-2 pr-3 font-semibold">{h}</th>)}</tr></thead>
                <tbody>{result.rows.map((r, i) => (
                  <tr key={i} className="border-t border-red-100 dark:border-red-950">
                    <td className="py-2 pr-3">{r.name}</td><td className="tabular-nums">{r.marks}</td><td className="tabular-nums">{r.credits}</td>
                    <td><span className={`rounded-md px-2 py-0.5 font-semibold ${r.grade === "F" ? "bg-stone-800 text-white" : "bg-red-100 text-crimson-800 dark:bg-red-950 dark:text-red-200"}`}>{r.grade}</span></td>
                    <td className="tabular-nums">{r.point}</td><td className="tabular-nums">{r.weighted}</td>
                  </tr>))}</tbody>
              </table>
            </div>
            <p className="mt-3 text-xs text-stone-500 print:hidden">Edit any marks or credits above and the result updates instantly.</p>
          </div>

          <div className={card}>
            <h2 className="flex items-center gap-2 font-semibold"><Info size={18} /> How this was calculated</h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
              Each subject&apos;s marks are converted to a grade point, multiplied by its credits, and summed: Σ(C × G) = {result.totalWeighted}. That total is divided by the total credits ({result.totalCredits}) and rounded to 2 decimals: {result.totalWeighted} ÷ {result.totalCredits} = {result.cgpa.toFixed(2)}. CGPA × 10 is treated as the equivalent percentage.
            </p>
          </div>
        </section>
      )}

      <section className={`${card} mt-8`}>
        <h2 className="font-semibold">GGSIPU grading scheme</h2>
        <div className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
          {GRADE_SCALE.map((g) => (
            <div key={g.grade} className="rounded-xl border border-red-100 p-3 dark:border-red-950">
              <p className="text-xl font-bold text-crimson-600 dark:text-red-300">{g.grade} <span className="text-base text-stone-500">· {g.point}</span></p>
              <p className="text-stone-500">{g.range}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs leading-relaxed text-stone-500">
          Disclaimer: calculations follow the GGSIPU grading scheme and formula CGPA = ΣΣCniGni / ΣΣCni, rounded to 2 decimals. P (4) is the passing grade unless your programme&apos;s scheme says otherwise. *Exemplary Performance needs every course cleared in the first attempt. Always verify with your official marksheet.
        </p>
      </section>
    </main>
  );
}
