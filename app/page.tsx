"use client";

import { BASE } from "@/lib/base";
import { useCallback, useEffect, useRef, useState } from "react";
import MotionShell from "@/components/MotionShell";
import {
  ArrowUpRight,
  Building,
  CheckCircle2,
  ExternalLink,
  HelpCircle,
  Loader2,
  Search,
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
  feedsOk?: { pluto: boolean; hpd: boolean };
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
  const [monthlyRent, setMonthlyRent] = useState(3200);
  const abortRef = useRef<AbortController | null>(null);

  const lookup = useCallback(async (addr: string) => {
    const clean = addr.trim();
    if (!clean) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setQuery(clean);
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${BASE}/api/rentcheck?address=${encodeURIComponent(clean)}`, {
        signal: controller.signal,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Lookup failed");
      setReport(json as RentReport);
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      setError(e instanceof Error ? e.message : "Failed to check address");
    } finally {
      if (abortRef.current === controller) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const addr = new URLSearchParams(window.location.search).get("address");
    if (!addr) return;
    const t = setTimeout(() => lookup(addr), 0);
    return () => clearTimeout(t);
  }, [lookup]);

  return (
    <div className="min-h-screen overflow-x-hidden">
      <MotionShell />
      <header className="sticky top-0 z-30 border-b border-[#d4d8d3] bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
          <div className="flex items-baseline gap-2 min-w-0">
            <span className="dk-display text-lg sm:text-xl font-bold text-[#17201d] whitespace-nowrap">RentCheck</span>
            <span className="hidden sm:inline font-mono text-[11px] uppercase tracking-widest text-[#087f5b]">
              rent.checkmyblock.me
            </span>
          </div>

          <nav className="flex shrink-0 items-center gap-2.5 sm:gap-3 text-xs font-medium text-[#58635f]">
            <a href="https://www.checkmyblock.me" className="hover:underline">
              CheckMyBlock
            </a>
            <a href="https://landlord.checkmyblock.me" className="hidden sm:inline hover:underline">
              Landlords
            </a>
            <a href="https://park.checkmyblock.me" className="hidden sm:inline hover:underline">
              Parking
            </a>
            <a
              href="https://nycsubway.app"
              className="inline-flex items-center gap-1 font-semibold text-[#17201d] hover:underline"
            >
              <TrainFront className="h-3.5 w-3.5 text-[#087f5b]" />
              Subway
              <ArrowUpRight className="h-3 w-3 opacity-60" />
            </a>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pb-24 pt-10 sm:px-6 sm:pt-14">
        <section className="grid gap-8 border-b border-[#d4d8d3] pb-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <div className="space-y-3">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#087f5b]">
              NYC Rent Stabilization Check
            </div>
            <h1 data-reveal-text className="dk-display text-4xl font-semibold text-[#17201d] sm:text-5xl">
              <span className="line-mask">
                <span className="reveal-item">Should your apartment</span>
              </span>
              <span className="line-mask">
                <span className="reveal-item">be rent-stabilized?</span>
              </span>
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[#58635f]">
              Queries NYC PLUTO property records (year built &amp; residential unit count) and HPD
              registration to flag likely stabilization eligibility.
            </p>
          </div>

          <div className="space-y-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                lookup(query);
              }}
              className="flex items-center gap-2 rounded-xl border border-[#d4d8d3] bg-white p-1.5 shadow-sm"
            >
              <Search className="ml-2.5 h-4 w-4 shrink-0 text-[#58635f]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Enter NYC street address..."
                className="w-full bg-transparent py-2 text-sm text-[#17201d] placeholder-[#78827e] outline-none"
              />
              <button
                type="submit"
                disabled={loading}
                data-magnetic="0.28"
                className="shrink-0 rounded-lg bg-[#087f5b] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:opacity-90 disabled:opacity-60"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Check"}
              </button>
            </form>

            <div className="flex flex-wrap gap-1.5">
              {PRESETS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => lookup(p)}
                  className="rounded-lg border border-[#d4d8d3] bg-white px-2.5 py-1 text-xs font-medium text-[#58635f] hover:bg-[#ede9e0]"
                >
                  {p.replace(", Brooklyn, NY", " · BK").replace(", New York, NY", "")}
                </button>
              ))}
            </div>
          </div>
        </section>

        {error && (
          <div className="mt-6 rounded-xl border border-rose-300 bg-rose-50 p-4 text-sm text-rose-800">
            {error}
          </div>
        )}

        {report && report.feedsOk && (!report.feedsOk.pluto || !report.feedsOk.hpd) && (
          <div
            role="status"
            className="mt-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"
          >
            Some city data didn&apos;t load (
            {[!report.feedsOk.pluto && "PLUTO building data", !report.feedsOk.hpd && "HPD registration"]
              .filter(Boolean)
              .join(", ")}
            ). Try again in a minute.
          </div>
        )}

        {report && (
          <section
            aria-live="polite"
            aria-busy={loading}
            className="mt-10 rounded-xl border border-[#d4d8d3] bg-white p-6 space-y-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#d4d8d3] pb-4">
              <div>
                <span
                  className={`inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider ${
                    report.status === "likely"
                      ? "text-[#087f5b]"
                      : report.status === "check"
                      ? "text-amber-700"
                      : "text-[#58635f]"
                  }`}
                >
                  {report.status === "likely" ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    <HelpCircle className="h-4 w-4" />
                  )}
                  {report.feedsOk?.pluto === false ? "Building data unavailable" : report.verdict}
                </span>
                <h2 className="dk-display mt-1.5 text-2xl font-semibold text-[#17201d]">
                  {report.address}
                </h2>
              </div>
              {report.bbl && (
                <span className="rounded bg-[#ede9e0] px-2.5 py-1 font-mono text-xs text-[#58635f]">
                  BBL {report.bbl}
                </span>
              )}
            </div>

            {report.feedsOk?.pluto !== false && (
              <p className="text-sm leading-relaxed text-[#58635f]">{report.explanation}</p>
            )}

            <div className="grid grid-cols-2 divide-y divide-[#d4d8d3] rounded-xl border border-[#d4d8d3] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
              <div className="p-4">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#58635f]">Year Built</div>
                <div className="mt-1 text-xl font-bold tabular-nums">{report.feedsOk?.pluto === false ? "n/a" : report.yearBuilt ?? "—"}</div>
              </div>
              <div className="p-4">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#58635f]">Res. Units</div>
                <div className="mt-1 text-xl font-bold tabular-nums">{report.feedsOk?.pluto === false ? "n/a" : report.unitsRes ?? "—"}</div>
              </div>
              <div className="p-4">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#58635f]">Floors / Class</div>
                <div className="mt-1 text-xl font-bold tabular-nums">
                  {report.feedsOk?.pluto === false
                    ? "n/a"
                    : `${report.numFloors ?? "—"} ${report.bldgClass ? `(${report.bldgClass})` : ""}`}
                </div>
              </div>
              <div className="p-4">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#58635f]">HPD Registered</div>
                <div className="mt-1 text-xl font-bold">{report.feedsOk?.hpd === false ? "n/a" : report.hpdRegistered ? "Yes" : "No"}</div>
              </div>
            </div>

            {report.ownerName && (
              <div className="flex items-center gap-2 text-xs text-[#58635f]">
                <Building className="h-4 w-4" />
                Recorded Owner (PLUTO): <span className="font-semibold text-[#17201d]">{report.ownerName}</span>
              </div>
            )}

            {/* Interactive Rent Overcharge Estimator */}
            <div className="rounded-xl border border-[#d4d8d3] bg-[#f7f5f0] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#17201d]">
                  Interactive Overcharge Estimator
                </span>
                <span className="font-mono text-sm font-bold text-[#087f5b]">
                  Your Rent: ${monthlyRent.toLocaleString()}/mo
                </span>
              </div>
              <input
                type="range"
                min={1400}
                max={6500}
                step={50}
                value={monthlyRent}
                onChange={(e) => setMonthlyRent(Number(e.target.value))}
                aria-label="Current monthly rent"
                className="w-full accent-[#087f5b]"
              />
              <div className="grid gap-2 text-xs sm:grid-cols-2">
                <div className="rounded-lg border border-[#d4d8d3] bg-white p-3">
                  <div className="text-[#58635f]">Typical stabilized baseline (~65%)</div>
                  <div className="mt-0.5 text-base font-bold text-[#17201d]">
                    ~${Math.round(monthlyRent * 0.65).toLocaleString()}/mo
                  </div>
                </div>
                <div className="rounded-lg border border-[#d4d8d3] bg-white p-3">
                  <div className="text-[#58635f]">Est. annual overcharge (if stabilized)</div>
                  <div className="mt-0.5 text-base font-bold text-[#087f5b]">
                    ~${Math.round(monthlyRent * 0.35 * 12).toLocaleString()}/yr
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#d4d8d3] pt-4">
              <span className="text-xs text-[#58635f]">
                Want official proof of your apartment&apos;s rent history?
              </span>
              <a
                href="https://portal.hcr.ny.gov/app/ask"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#087f5b] px-4 py-2 text-xs font-bold text-white hover:opacity-90"
              >
                Request Official NY HCR Rent History
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </section>
        )}

        <footer className="mt-14 flex flex-wrap items-center justify-between gap-2 border-t border-[#d4d8d3] pt-6 text-xs text-[#58635f]">
          <span>Built by Drevic — Need a custom web app or site?</span>
          <a
            href="https://drevic.com?ref=rentcheck"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-[#087f5b] hover:underline"
          >
            drevic.com
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </footer>
      </main>
    </div>
  );
}
