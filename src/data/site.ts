// Site-wide config — NOT a content collection. Webflow models this as two
// CMS collections (Practice Information, Practice Social Links) but both
// are effectively singletons, not repeatable content. See
// Skeleton-Build-Spec.md §4.2. Per-client values get filled in here (or in
// a sibling .json this module imports) during client intake.
//
// NOTE (2026-09-08): direct social-profile links used to live here as a
// plain array (`socialLinks`). They're now their own real content
// collection (src/content/social-links/, accessed via
// getAllSocialLinks()) so each platform's icon renders from the inline-SVG
// library in src/lib/icons/social.ts instead of a name string — see
// content.config.ts. googleReviewsLink/facebookReviewsLink/yelpReviewLink
// below are a different thing (review-platform CTA links used by
// ReputationWidget), unaffected by that move.

export interface SiteInfo {
  practiceName: string;
  // The number SHOWN everywhere. Every tel: link dials callTrackingNumber when
  // set, else this — always build links with phoneHref() from
  // src/lib/utils/phone.ts, never by hand (check:links enforces one number).
  phoneNumber?: string;
  callTrackingNumber?: string; // e.g. "+18635914728" — dialed, never displayed
  email?: string;
  address?: string; // street line — see showStreetAddress
  addressLine2?: string; // "City, ST 00000"
  addressLocality?: string; // city, for the schema PostalAddress
  addressRegion?: string; // state, e.g. "FL"
  postalCode?: string;
  addressLink?: string;
  // Publish the street address? Defaults to true, or to FALSE when mobileVet
  // is true (a mobile/home-based business usually works from a private home).
  // When false, getSiteInfo() drops address, addressLink and mapEmbedLink, so
  // no component, page or schema node can leak it; city/ZIP stay.
  // Confirm with the client at intake — never publish a home address by default.
  showStreetAddress?: boolean;
  mobileVet?: boolean;
  serviceAreaOfCoverage?: string; // comma-separated cities; becomes schema areaServed
  // Primary booking action — every "book" CTA (header button, service pages'
  // closing block, CTA bands) reads these instead of hard-coding a route.
  bookingUrl?: string;
  bookingLabel?: string;
  businessDescription?: string; // one or two plain sentences for the schema Business node
  // Machine-readable hours for schema (hours above is display HTML), e.g.
  // [{ dayOfWeek: ["Monday","Tuesday"], opens: "08:00", closes: "18:00" }]
  openingHoursSpecification?: { dayOfWeek: string[]; opens: string; closes: string }[];
  hours?: string; // rich text/HTML — formatted hours table, not a plain string
  afterHours?: string; // rich text/HTML
  mapEmbedLink?: string;
  googleReviewsLink?: string;
  facebookReviewsLink?: string;
  yelpReviewLink?: string;
  googleRating?: number; // static fallback shown until googleWidgetId is configured
  googleReviewCount?: number;
  logoColor?: string; // asset path
  logoWhite?: string; // asset path
  footerAbout?: string; // ~160-char practice blurb, Footer's About Us column
  cityState?: string; // "[CITY, ST]" display string
  googleWidgetId?: string;
  // UserWay accessibility-widget account id. Optional override only — leave
  // unset to use the agency's own company-wide account (E6izlREqK3, baked
  // into AccessibilityWidget.astro as the default); set this only if a
  // specific client needs their own separate UserWay account.
  userwayAccountId?: string;
  url?: string; // site's canonical origin, e.g. "https://example.com" — the SINGLE
  // place the domain is configured. astro.config.mjs imports this file directly
  // and sets Astro's `site` from this field, so canonical URLs, OG/Twitter tags,
  // and the sitemap all derive from it automatically — never hard-code the
  // domain anywhere else. MUST be the real production domain (no trailing
  // slash) before launch, or canonical/sitemap URLs will point at the
  // placeholder below.
  // Schema.org @type for the site-wide Business node (see Skeleton-Build-Spec.md
  // §9/§14 item 8). Set it from intake — defaults to "VeterinaryCare", but a
  // non-clinic client (trainer, groomer, boarding) is NOT VeterinaryCare:
  // use e.g. ["LocalBusiness", "ProfessionalService"]. A mobile business
  // also sets mobileVet + serviceAreaOfCoverage (→ areaServed).
  businessSchemaType?: string | string[];
  // Google Tag Manager container id (e.g. "GTM-XXXXXXX"). BaseLayout loads it when set.
  gtmId?: string;
  // Thin promo bar above the header (Webflow "info side bar"). Omit to hide it.
  announcement?: { text: string; linkText?: string; href?: string };
  // Header "Pet portal" button and For Pet Owners menu item (Webflow navbar).
  petPortalUrl?: string;
  // "Order Food and Meds" nav item — the practice's online pharmacy.
  pharmacyUrl?: string;
}

// Healthy Paws (Miami FL, mobile practice) — from the live Webflow site (site 624de2ee363be42a154a766c,
// healthypawsinc.com), 2026-11-29. No Practice Information CMS collection: everything is static
// markup. The site shows and dials (305) 709-6380 (no separate tracking number; a few contact
// blocks dial +13054247885 instead — reported, not copied). Mobile vet: the only address shown is
// P.O. Box 650805, Miami, FL 33265. Email info@healthypawsinc.com (contact pages).
// googleWidgetId = the live pill's own widget id (4.7, 82 reviews). googleReviewsLink and
// facebookReviewsLink are Healthy Paws' own: live's review popup still links to Fetch A Vet's.
export const siteInfo: SiteInfo = {
  practiceName: "Healthy Paws",
  phoneNumber: "(305) 709-6380",
  email: "info@healthypawsinc.com",
  address: "P.O. Box 650805",
  addressLine2: "Miami, FL 33265",
  addressLocality: "Miami",
  addressRegion: "FL",
  postalCode: "33265",
  showStreetAddress: false,
  mobileVet: true,
  serviceAreaOfCoverage: "Miami-Dade County",
  businessSchemaType: "VeterinaryCare",
  bookingUrl:
    "https://petcare.vettersoftware.com/new-visit?vetId=SFRqR0NZejRmTzh2M0pySEx1bVlPZ0xDTzROaXhiekRxU0FvN0VYaFdOOD06OpEC2-jAe-16bl9bAzZo-bw",
  bookingLabel: "Request A Visit",
  businessDescription:
    "Healthy Paws is a full-service mobile animal hospital in Miami serving Miami-Dade County, caring for dogs, cats, rabbits, horses, cows, goats, sheep, pigs and chickens at home.",
  openingHoursSpecification: [
    { dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "09:00", closes: "17:00" },
    { dayOfWeek: ["Saturday"], opens: "09:00", closes: "12:00" },
  ],
  hours: "<p>Monday-Friday: 9:00 am - 5:00 pm<br />Saturday: 9:00 am - 12:00 pm</p>",
  mapEmbedLink:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d158684.3221117568!2d-80.3322717572967!3d25.784792816002945!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x88d9b0a20ec8c111%3A0xff96f271ddad4f65!2sMiami%2C%20FL%2C%20USA!5e0!3m2!1sen!2sgt!4v1649720032106!5m2!1sen!2sgt",
  googleReviewsLink: "https://search.google.com/local/writereview?placeid=ChIJQx_29rXp2YgRIn12FpeTVCo",
  facebookReviewsLink: "https://www.facebook.com/Healthy-Paws-Mobile-Veterinary-Services-1568643326798884/reviews",
  googleRating: 4.8,
  googleWidgetId: "ChIJQx_29rXp2YgRIn12FpeTVCo",
  cityState: "Miami, FL",
  url: "https://www.healthypawsinc.com",
  logoColor: "/images/pages/header/logo.svg",
  gtmId: "GTM-N6JBD2K8",
  pharmacyUrl:
    "https://healthypaws.securevetsource.com/site/view/site/view/HomeDelivery.pml?retUrl=https://www.healthypawsinc.com/&cmsTitle=Healthy%20Paws",
};
