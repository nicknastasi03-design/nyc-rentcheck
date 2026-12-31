import type { ReactNode } from "react";
import { FAQ, RELATED, SITE } from "@/lib/seo";

const HCR_RULES = "https://hcr.ny.gov/rent-stabilization-and-emergency-tenant-protection-act";
const HCR_HISTORY = "https://hcr.ny.gov/most-common-rent-regulation-issues-tenants";
const RGB_LISTS = "https://rentguidelinesboard.cityofnewyork.us/resources/rent-stabilized-building-lists/";
const LINK = "font-semibold text-[var(--c-accent)] hover:underline";

const RULES: Array<[string, string]> = [
  ["6 or more homes, built February 1947 through 1973", "Generally yes."],
  ["6 or more homes, built before February 1947", "Generally yes if you moved in after June 30, 1971. Someone there continuously since before July 1, 1971 may be rent controlled."],
  ["3 or more homes, built or extensively renovated 1974 or later", "Only with special tax benefits, generally while they last."],
  ["Anything else", "Usually not."],
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "@id": `${SITE.url}#app`,
      name: SITE.name,
      url: SITE.url,
      description: SITE.tagline,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      isPartOf: { "@type": "WebSite", name: "NYC Now", url: "https://nycnow.app/" },
      publisher: { "@type": "Organization", name: "Drevic", url: "https://drevic.com" },
    },
    {
      "@type": "FAQPage",
      "@id": `${SITE.url}#faq`,
      mainEntity: FAQ.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ],
};

/** Server-rendered rules, rent history steps, questions, related tools and structured data, shown above the footer. */
export default function Faq(): ReactNode {
  return (
    <>
      <section aria-labelledby="rules-heading" className="mt-14">
        <h2 id="rules-heading" className="dk-display text-2xl font-semibold sm:text-3xl">
          Rent-stabilized building lookup: what your result means
        </h2>
        <p className="mt-3 max-w-2xl text-base leading-relaxed">
          The lookup shows the year your building was built and how many homes it has. Here is what those two numbers
          generally mean, using the{" "}
          <a href={HCR_RULES} target="_blank" rel="noreferrer" className={LINK}>state&apos;s rules</a>.
          Co-ops and condos are different. A rent-regulated tenant who stayed through a non-eviction conversion without
          buying keeps that protection, but other apartments may not have it.
        </p>
        <div className="nn-sheet mt-4">
          <table className="w-full max-w-3xl text-left text-[0.9375rem]">
            <thead>
              <tr>
                <th scope="col" className="py-2 pr-4 font-semibold">Your building</th>
                <th scope="col" className="py-2 font-semibold">Rent-stabilized?</th>
              </tr>
            </thead>
            <tbody>
              {RULES.map(([building, answer]) => (
                <tr key={building} className="border-t border-[var(--c-border)] align-top">
                  <th scope="row" className="w-2/5 py-3 pr-4 font-semibold">{building}</th>
                  <td className="py-3 leading-relaxed">{answer}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 max-w-2xl text-base leading-relaxed">
          Example, looked up December 29, 2026: 145 East 16th Street in Manhattan shows year built 1963, 231 homes and a
          current HPD registration on file. That makes it likely stabilized. It does not prove any one apartment is, so
          the next step there is the rent history.
        </p>
        <p className="mt-3 max-w-2xl text-base leading-relaxed">
          RentCheck does not search the state&apos;s list of registered buildings. You can look for your address in the{" "}
          <a href={RGB_LISTS} target="_blank" rel="noreferrer" className={LINK}>Rent Guidelines Board building lists</a>,
          which are borough PDFs. To check the price or an increase, use{" "}
          <a href="https://nycnow.app/fairrent" className={LINK}>Fair Rent</a>.
        </p>
      </section>
      <section aria-labelledby="history-heading" className="mt-10">
        <h2 id="history-heading" className="dk-display text-2xl font-semibold sm:text-3xl">
          How to request your rent history
        </h2>
        <ul className="mt-4 max-w-2xl text-base leading-relaxed [&>li]:border-t [&>li]:border-[var(--c-border)] [&>li]:py-3">
          <li>
            Online: use the{" "}
            <a href="https://portal.hcr.ny.gov/app/ask" target="_blank" rel="noreferrer" className={LINK}>state&apos;s request form</a>.
            The answer is mailed to your apartment in about 20 business days.
          </li>
          <li>
            In person: make an appointment at an HCR Borough Rent Office. Bring a photo ID and proof you live there, such
            as a lease, rent receipt or utility bill.
          </li>
          <li>
            By mail: send form REC-1 with proof you live there to Records Access Officer, Gertz Plaza, 92-31 Union Hall
            Street, Jamaica, NY 11433.
          </li>
          <li>Questions: HCR&apos;s rent information line is 833-499-0343.</li>
        </ul>
        <p className="mt-3 max-w-2xl text-base leading-relaxed">
          Sources:{" "}
          <a href={HCR_HISTORY} target="_blank" rel="noreferrer" className={LINK}>HCR&apos;s tenant page</a>,{" "}
          <a href="https://portal.hcr.ny.gov/app/ask" target="_blank" rel="noreferrer" className={LINK}>HCR&apos;s request form</a> and{" "}
          <a href={HCR_RULES} target="_blank" rel="noreferrer" className={LINK}>HCR&apos;s rent stabilization page</a>, checked
          December 29, 2026. NYC Now is not the city or the state. To see housing court cases for your building, try the{" "}
          <a href="https://nycnow.app/landlord" className={LINK}>Landlord lookup</a>.
        </p>
      </section>
      <section aria-labelledby="faq-heading" className="mt-14">
        <h2 id="faq-heading" className="dk-display text-2xl font-semibold sm:text-3xl">
          Questions
        </h2>
        <div className="nn-sheet mt-4 divide-y divide-[var(--c-border)]">
          {FAQ.map((f) => (
            <details key={f.q} className="group px-4 py-3 sm:px-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-semibold [&::-webkit-details-marker]:hidden">
                <h3 className="text-base">{f.q}</h3>
                <span aria-hidden="true" className="text-2xl font-semibold transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-2 max-w-2xl text-base leading-relaxed text-[var(--c-muted)]">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
      <section aria-labelledby="related-heading" className="mt-10">
        <h2 id="related-heading" className="dk-display text-2xl font-semibold sm:text-3xl">
          Related tools
        </h2>
        <ul className="mt-4 max-w-2xl text-base [&>li]:border-t [&>li]:border-[var(--c-border)] [&>li]:py-2">
          {RELATED.map((r) => (
            <li key={r.slug}>
              <a href={`https://nycnow.app/${r.slug}`} className="inline-flex min-h-11 items-center font-bold">
                {r.name}
              </a>
              : {r.what}
            </li>
          ))}
        </ul>
      </section>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
