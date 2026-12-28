// Search and social metadata, and the questions shown at the bottom of the page.
export const SITE = {
  slug: "rent",
  name: "RentCheck NYC",
  url: "https://nycnow.app/rent",
  title: "Is My Apartment Rent-Stabilized? NYC Check | NYC Now",
  description: "Type your NYC address to see if your building is likely rent-stabilized, from its year built and unit count. Free, with how to get your official rent history.",
  tagline: "Checks whether a New York City apartment building is likely to be rent-stabilized.",
};

export const FAQ: Array<{ q: string; a: string }> = [
  {
    "q": "How do I know if my apartment is rent-stabilized in NYC?",
    "a": "Start with the building. Most buildings with six or more apartments built before 1974 are covered unless they were legally deregulated, for example by a co-op or condo conversion. Then ask New York State Homes and Community Renewal (HCR) for your apartment's rent history. It is free, and it is the record that settles it."
  },
  {
    "q": "Can a newer building be rent-stabilized?",
    "a": "Yes. Many buildings from after 1974 are stabilized for a set period because the owner took a tax break such as 421-a or J-51. RentCheck marks those as worth checking, because the tax break is not in the records it reads."
  },
  {
    "q": "What is the difference between rent-stabilized and rent-controlled?",
    "a": "Rent control is older and much rarer. It mostly covers tenants who have lived in the same apartment since before July 1, 1971, in a building from before February 1947. Rent stabilization covers far more apartments, and the Rent Guidelines Board sets its yearly increases."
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
