"use client";

import { useState } from "react";
import {
  ArrowUpRight,
  Building,
  CheckCircle2,
  ExternalLink,
  HelpCircle,
  Loader2,
  MapPin,
  Search,
  ShieldCheck,
  TrainFront,
} from "lucide-react";

interface RentReport {
  address: string;
  borough: string;
  bbl: string | null;
  bin: string | null;
  yearBuilt: number | null;
  unitsRes: number | null;
  numFloors: number | null;
  bldgClass: string | null;
  ownerName: string | null;
  hpdRegistered: boolean;
  hpdRegEnd: string | null;
  status: "likely" | "check" | "unlikely";
  verdict: string;
  explanation: string;
}

const PRESETS = [
  "725 Bergen St, Brooklyn, NY",
  "200 Eastern Pkwy, Brooklyn, NY",
  "600 Washington Ave, Brooklyn, NY",
  "145 E 16th St, New York, NY",
];

export default function Home() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<RentReport | null>(null);

  async function lookup(addr: string) {
    const clean = addr.trim();
    if (!clean) return;
    setQuery(clean);
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/rentcheck?address=${encodeURIComponent(clean)}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Lookup failed");
      setReport(json as RentReport);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to check address");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-400 text-slate-950">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div>
              <span className="font-semibold tracking-tight text-white">RentCheck</span>
              <span className="ml-1.5 rounded bg-amber-400/15 px-1.5 py-0.5 text-[10px] font-medium text-amber-300">
                rent.checkmyblock.me
              </span>
            </div>
          </div>

          <nav className="flex items-center gap-1.5 text-xs">
            <a
              href="https://www.checkmyblock.me"
              className="inline-flex items-center gap-1 rounded-full border border-slate-800 bg-slate-900 px-2.5 py-1 text-slate-300 hover:border-slate-600"
            >
              <MapPin className="h-3.5 w-3.5 text-amber-400" />
              <span className="hidden sm:inline">CheckMyBlock</span>
            </a>
            <a
              href="https://landlord.checkmyblock.me"
              className="rounded-full border border-slate-800 bg-slate-900 px-2.5 py-1 text-slate-300 hover:border-slate-600"
            >
              Landlords
            </a>
            <a
              href="https://park.checkmyblock.me"
              className="rounded-full border border-slate-800 bg-slate-900 px-2.5 py-1 text-slate-300 hover:border-slate-600"
            >
              Parking
            </a>
            <a
              href="https://nycsubway.app"
              className="inline-flex items-center gap-1 rounded-full border border-slate-800 bg-slate-900 px-2.5 py-1 text-slate-300 hover:border-slate-600"
            >
              <TrainFront className="h-3.5 w-3.5 text-sky-400" />
              <ArrowUpRight className="h-3 w-3 opacity-60" />
            </a>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 pb-20 pt-10 space-y-6">
        <section className="space-y-3">
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Should your apartment be <span className="text-amber-400">rent-stabilized?</span>
          </h1>
          <p className="max-w-2xl text-sm text-slate-400">
            Instant check using official NYC PLUTO building records (year built + residential unit
            count) and HPD registration.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              lookup(query);
            }}
            className="flex flex-col gap-2 sm:flex-row"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Enter NYC street address (e.g. 725 Bergen St, Brooklyn)..."
                className="w-full rounded-xl border border-slate-700 bg-slate-900 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-300 disabled:opacity-60"
            >
              {loading ? <Loader2 className="mx-auto h-4 w-4 animate-spin" /> : "Check Building"}
            </button>
          </form>

          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => lookup(p)}
                className="rounded-full border border-slate-800 bg-slate-900 px-3 py-1 text-xs text-slate-300 hover:border-amber-400/50"
              >
                {p.replace(", Brooklyn, NY", " · BK").replace(", New York, NY", "")}
              </button>
            ))}
          </div>
        </section>

        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
            {error}
          </div>
        )}

        {report && (
          <section className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                    report.status === "likely"
                      ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                      : report.status === "check"
                      ? "border-amber-400/40 bg-amber-400/15 text-amber-300"
                      : "border-slate-700 bg-slate-800 text-slate-300"
                  }`}
                >
                  {report.status === "likely" ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : (
                    <HelpCircle className="h-3.5 w-3.5" />
                  )}
                  {report.verdict}
                </span>
                <h2 className="mt-2 text-xl font-bold text-white">{report.address}</h2>
              </div>
              {report.bbl && (
                <span className="rounded bg-slate-800 px-2.5 py-1 font-mono text-xs text-slate-400">
                  BBL {report.bbl}
                </span>
              )}
            </div>

            <p className="text-sm leading-relaxed text-slate-300">{report.explanation}</p>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                <div className="text-[11px] text-slate-500">Year Built</div>
                <div className="mt-0.5 text-lg font-bold text-white">
                  {report.yearBuilt ?? "—"}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                <div className="text-[11px] text-slate-500">Residential Units</div>
                <div className="mt-0.5 text-lg font-bold text-white">
                  {report.unitsRes ?? "—"}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                <div className="text-[11px] text-slate-500">Floors / Class</div>
                <div className="mt-0.5 text-lg font-bold text-white">
                  {report.numFloors ?? "—"} {report.bldgClass ? `(${report.bldgClass})` : ""}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                <div className="text-[11px] text-slate-500">HPD Registered</div>
                <div className="mt-0.5 text-lg font-bold text-white">
                  {report.hpdRegistered ? "Yes" : "No"}
                </div>
              </div>
            </div>

            {report.ownerName && (
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Building className="h-4 w-4 text-slate-500" />
                Recorded Owner (PLUTO): <span className="text-slate-200 font-medium">{report.ownerName}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
              <span className="text-xs text-slate-400">
                Want official proof of your apartment&apos;s rent history?
              </span>
              <a
                href="https://portal.hcr.ny.gov/app/ask"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-300"
              >
                Request Official NY HCR Rent History
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
