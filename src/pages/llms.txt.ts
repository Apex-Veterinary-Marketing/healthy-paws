// Dynamic endpoint (not a static public/llms.txt) so it's generated from the
// same config singleton and content collections as the rest of the site,
// per Skeleton-Build-Spec.md §10 ("an llms.txt file at the site root,
// favoring structured Q&A-shaped content"). This is the structural half of
// that requirement — real per-client narrative copy (practice voice,
// differentiators) is still a content/authoring task at launch, not
// something this endpoint can generate; see Plan.md §8.
import type { APIRoute } from "astro";
import { getSiteInfo } from "../lib/data/site";
import { BLOG_BASE } from "../lib/data/blog";

export const GET: APIRoute = async ({ site }) => {
  const base = site!;
  const url = (path: string) => new URL(path, base).href;

  const siteInfo = await getSiteInfo();

  const lines: string[] = [];
  lines.push(`# ${siteInfo.practiceName}`);
  lines.push("");
  // businessDescription describes a non-clinic business correctly; the
  // generic line assumes a veterinary practice. getSiteInfo() has already
  // removed a non-public street address.
  const summary = siteInfo.businessDescription || `Veterinary practice${siteInfo.cityState ? ` in ${siteInfo.cityState}` : ""}.`;
  const location = siteInfo.address || siteInfo.addressLine2;
  lines.push(`> ${summary}${location ? ` ${location}` : ""}${siteInfo.phoneNumber ? ` · ${siteInfo.phoneNumber}` : ""}`);
  lines.push("");

  // Healthy Paws: the live site's own pages (static Webflow pages, no services collection).
  const pages: [string, string][] = [
    ["Home", "/"], ["Meet Our Team", "/meet-the-team"], ["All Services", "/services-2"],
    ["Low Cost Vaccine Clinic", "/low-cost-vaccine-clinic"], ["FAQs", "/faq"], ["Resources", "/resources"],
    ["Hablamos Español", "/hablamos-espanol"], ["Contact Us", "/general-requests"], ["Blog", BLOG_BASE],
  ];
  const services: [string, string][] = [
    ["Chickens", "/veterinary-services-for-chickens"], ["Goats & Sheep", "/veterinary-services-for-goats-sheep"],
    ["Pigs", "/veterinary-sevices-for-pigs"], ["Cows", "/veterinary-services-for-cows"],
    ["Horses", "/veterinary-services-for-horses"], ["Rabbits", "/rabbit-services"],
    ["Wellness Care", "/services/veterinary-wellness-examinations-in-miami"],
    ["Vaccinations", "/services/dog-cat-vaccinations-in-miami"],
    ["Digital Ultrasound", "/services/pet-digital-veterinary-radiology-in-miami"],
    ["Laboratory Diagnostics", "/services/pet-laboratory-diagnostics-in-miami"],
    ["In-Home Euthanasia", "/services/in-home-euthanasia"],
    ["Allergy Consults", "/services/pet-allergy-testing-in-miami"],
    ["Cautery & Cryotherapy", "/services/pet-cautery-cryotherapy"],
    ["Teeth Extractions", "/services/dental-care/veterinary-tooth-extractions-in-miami"],
    ["Dental Cleanings", "/services/dental-care/dog-cat-teeth-cleanings-in-miami"],
    ["Small Mass Removal", "/services/veterinary-small-mass-removal-in-miami"],
  ];
  lines.push("## Pages");
  for (const [n, p] of pages) lines.push(`- [${n}](${url(p)})`);
  lines.push("");
  lines.push("## Services");
  for (const [n, p] of services) lines.push(`- [${n}](${url(p)})`);
  lines.push("");

  const body = lines.join("\n").trimEnd() + "\n";
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
