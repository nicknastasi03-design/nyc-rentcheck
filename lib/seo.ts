// Search and social metadata, and the questions shown at the bottom of the page.
export const SITE = {
  slug: "rent",
  name: "RentCheck NYC",
  url: "https://nycnow.app/rent",
  title: "Is My Apartment Rent-Stabilized? NYC Check | NYC Now",
  description: "Type your NYC address to see if your building is likely rent-stabilized, from its year built and unit count. Free, plus how to get your rent history.",
  tagline: "Checks whether a New York City apartment building is likely to be rent-stabilized.",
};

export const FAQ: Array<{ q: string; a: string }> = [
  {
    "q": "How do I know if my apartment is rent-stabilized in NYC?",
    "a": "Start with the building. Buildings with six or more apartments built before 1974 are generally covered unless they were legally deregulated, for example by a co-op or condo conversion. Then ask New York State Homes and Community Renewal (HCR) for your apartment's rent history. Tenants can request it online, in person or by mail."
  },
  {
    "q": "Can a building with fewer than 6 apartments be rent-stabilized?",
    "a": "Yes, in one main case. Buildings with three or more apartments built or extensively renovated on or after January 1, 1974 with special tax benefits can be stabilized, generally while the benefits last."
  },
  {
    "q": "Can a newer building be rent-stabilized?",
    "a": "Yes, if the owner got special tax benefits such as 421-a or J-51. RentCheck marks buildings from 1974 or later with three or more units as worth checking, because the tax break is not in the records it reads."
  },
  {
    "q": "Who can get an apartment's rent history?",
    "a": "HCR releases it only to the apartment's legal tenant, the building owner or their authorized representative."
  },
  {
    "q": "My building is not on the city's rent-stabilized list. Does that settle it?",
    "a": "No. The Rent Guidelines Board lists come from building registrations filed with HCR. A building whose owner registered late or not at all may be missing. The lists also do not say which apartments are stabilized."
  },
  {
    "q": "What is the difference between rent-stabilized and rent-controlled?",
    "a": "Rent control is older. In New York City it generally covers tenants in buildings built before February 1, 1947 who have lived there continuously since before July 1, 1971. Rent stabilization is a separate system, and the Rent Guidelines Board sets its yearly lease increases."
  },
  {
    "q": "Where does RentCheck get its data?",
    "a": "Year built and unit counts come from the city's PLUTO property records, and building registration comes from HPD. Both are on NYC Open Data. The result is about the building, so one apartment inside it can still be different."
  },
  {
    "q": "Is RentCheck NYC free, and who makes it?",
    "a": "Yes, it is free with no sign-up. RentCheck NYC is part of NYC Now and is made by Drevic, a web studio in Brooklyn. It is not affiliated with the City of New York or the MTA."
  }
];

export const RELATED: Array<{ slug: string; name: string; what: string }> = [
  {
    "slug": "fairrent",
    "name": "Fair Rent",
    "what": "compare your rent and check an increase"
  },
  {
    "slug": "landlord",
    "name": "Landlord lookup",
    "what": "housing court cases for the building"
  },
  {
    "slug": "farecheck",
    "name": "FareCheck",
    "what": "find out if a rental fee is legal"
  }
];
