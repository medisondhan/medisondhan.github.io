import fs from "node:fs/promises";
import path from "node:path";

const API = process.env.MEDISONDHAN_API || "https://sjp-website-api.shahjalalpramanik-bpl.workers.dev";
const SITE = "https://medisondhan.github.io";
// Include the public trust, contact, and policy pages in every sitemap refresh.
const types = new Set(["doctor", "facility", "diagnostic_test", "medicine"]);
const basePages = ["", "hospitals.html", "doctors", "diagnostic-tests.html", "medicines.html", "ambulance.html", "about.html", "contact.html", "privacy-policy.html", "terms.html", "medical-disclaimer.html", "editorial-policy.html", "report.html"].map(p => SITE + "/" + p);
const siteFooter = '<footer class="foot">MediSondhan · A Product of SJP Technologies<br><nav><a href="/about.html">About</a><a href="/contact.html">Contact</a><a href="/privacy-policy.html">Privacy Policy</a><a href="/terms.html">Terms of Use</a><a href="/medical-disclaimer.html">Medical Disclaimer</a><a href="/editorial-policy.html">Editorial Policy</a><a href="/report.html">Feedback & Reports</a></nav></footer>';
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
function reviewedNote(record) {
  const raw = record.last_verified_at;
  if (!raw) return "";
  const date = new Date(raw);
  if (!Number.isFinite(date.getTime())) return "";
  const formatted = new Intl.DateTimeFormat("en-GB", { day:"2-digit", month:"short", year:"numeric", timeZone:"UTC" }).format(date);
  return '<p class="reviewed-note">Last verified: ' + esc(formatted) + '</p>';
}
const titleFor = { doctor:"Doctor Details", facility:"Hospital & Healthcare Facility Details", diagnostic_test:"Diagnostic Test Details", medicine:"Medicine Details" };
const labels = {
  name_bn:"নাম", name_en:"Name", generic_name_bn:"Generic Name", generic_name_en:"Generic Name",
  degrees_bn:"Degrees", degrees_en:"Degrees", specialties_json:"Specialties", workplace_ids_json:"Workplaces",
  chamber_locations_json:"Chamber Locations", appointment_phone_public:"Appointment Phone",
  experience_years:"Years of Experience", consultation_fee:"Consultation Fee", visiting_hours:"Visiting Hours",
  department:"Department", designation:"Designation", hospital_name:"Hospital / Institution",
  test_method:"Test Method", test_category:"Test Category", fasting_required:"Fasting Required",
  report_time:"Report Time", price_min_amount:"Minimum Price", price_max_amount:"Maximum Price",
  price_pack_amount:"Pack Price", price_pack_size:"Pack Size", clinical_purpose_en:"Clinical Purpose",
  result_context_en:"Result Interpretation", reference_range_en:"Reference Range",
  facility_type:"Facility Type", address_bn:"ঠিকানা", address_en:"Address", area:"Area", city:"City",
  district:"District", phone_public_json:"Contact Numbers", website:"Website", services_json:"Services",
  opening_hours_json:"Opening Hours", description_bn:"বিবরণ", description_en:"Description",
  preparation_bn:"পরীক্ষার প্রস্তুতি", preparation_en:"Preparation", price_amount:"Price",
  price_min_amount:"Minimum Price", price_max_amount:"Maximum Price", currency:"Currency",
  sample_type_bn:"Sample Type", clinical_purpose_bn:"Clinical Purpose", result_context_bn:"Result Context",
  reference_range_bn:"Reference Range", report_time_bn:"Report Time", dosage_form:"Dosage Form",
  strength:"Strength", general_information_en:"General Information", warnings_en:"Warnings"
};
const profileFields = [
  ["route_en","Route of Administration"],["indications_en","Indications"],["mechanism_of_action_en","Mechanism of Action"],
  ["therapeutic_class_en","Therapeutic Class"],["adult_dose_en","Adult Dosage"],["child_dose_en","Paediatric Dosage"],
  ["side_effects_en","Side Effects"],["contraindications_en","Contraindications"],["warnings_en","Warnings and Precautions"],
  ["interactions_en","Drug Interactions"],["pregnancy_note_en","Pregnancy and Breastfeeding"],["storage_en","Storage"],
  ["overdose_management_en","Overdose Management"]
];
function valueText(value) {
  if (value == null || value === "") return "";
  let parsed = value;
  if (typeof value === "string" && /^[\\[{]/.test(value.trim())) {
    try { parsed = JSON.parse(value); } catch { /* retain ordinary text */ }
  }
  const flatten = (item) => {
    if (item == null || item === "") return [];
    if (Array.isArray(item)) return item.flatMap(flatten);
    if (typeof item === "object") return Object.entries(item)
      .filter(([,v]) => v != null && v !== "")
      .map(([k,v]) => {
        const label = k.replaceAll("_", " ").replace(/\\b\\w/g, ch => ch.toUpperCase());
        const values = flatten(v);
        return values.length ? label + ": " + values.join(", ") : "";
      }).filter(Boolean);
    return [String(item)];
  };
  return flatten(parsed).join("\n");
}
function isInternalField(key) {
  return key === "id" || key === "verified_brands" || key === "last_verified_at" || key === "profile_image" ||
    /(^|_)(source|citation|reference_url|reference_name|internal|raw|debug)(_|$)/i.test(key) ||
    /(^|_)(id|ids)(_json)?$/i.test(key) ||
    /^(created_at|updated_at|reviewed_at|verification_status|review_status|currency)$/i.test(key);
}
function field(label, value) {
  const text = valueText(value);
  return text ? '<section class="field"><h2>' + esc(label) + '</h2><p>' + esc(text) + '</p></section>' : "";
}
function brandHtml(brand, brandHref = '') {
  const heading = brand.brand_name_en || brand.brand_name_bn || "Verified brand";
  let html = '<article class="brand"><h2>' + esc(heading) + '</h2>';
  if (brandHref) html += '<p><a href="' + esc(brandHref) + '">Open brand details</a></p>';
  html += field("Manufacturer", brand.manufacturer_name_en || brand.manufacturer_name_bn);
  html += field("Strength", brand.strength) + field("Dosage Form", brand.dosage_form);
  html += '<div class="profiles">';
  for (const [key, label] of profileFields) html += '<details><summary>' + esc(label) + '</summary><div>' + esc(valueText(brand[key]) || "Information currently unavailable.") + '</div></details>';
  const prices = [];
  if (brand.price_min_amount != null || brand.price_max_amount != null) {
    const min = brand.price_min_amount == null ? null : "৳" + Number(brand.price_min_amount).toLocaleString("en-BD");
    const max = brand.price_max_amount == null ? null : "৳" + Number(brand.price_max_amount).toLocaleString("en-BD");
    prices.push("Price: " + (min && max && min !== max ? min + "–" + max : (min || max)));
  } else if (brand.price_amount != null) prices.push("Price: ৳" + Number(brand.price_amount).toLocaleString("en-BD"));
  if (brand.price_pack_amount != null) prices.push("Pack Price: ৳" + Number(brand.price_pack_amount).toLocaleString("en-BD") + (brand.price_pack_size ? " (" + brand.price_pack_size + ")" : ""));
  else if (brand.price_pack_size) prices.push("Pack Size: " + brand.price_pack_size);
  html += '<details><summary>Price</summary><div>' + esc(prices.join("\n") || "Price information is currently unavailable.") + '</div></details></div></article>';
  return html;
}
function brandIndexHtml(brand, brandHref = '') {
  const heading = brand.brand_name_en || brand.brand_name_bn || "Verified brand";
  let html = '<article class="brand"><h2>' + esc(heading) + '</h2>';
  if (brandHref) html += '<p><a href="' + esc(brandHref) + '">View full brand information and clinical sections</a></p>';
  html += field("Manufacturer", brand.manufacturer_name_en || brand.manufacturer_name_bn);
  html += field("Strength", brand.strength) + field("Dosage Form", brand.dosage_form);
  const prices = [];
  if (brand.price_min_amount != null || brand.price_max_amount != null) {
    const min = brand.price_min_amount == null ? null : "৳" + Number(brand.price_min_amount).toLocaleString("en-BD");
    const max = brand.price_max_amount == null ? null : "৳" + Number(brand.price_max_amount).toLocaleString("en-BD");
    prices.push("Price: " + (min && max && min !== max ? min + "–" + max : (min || max)));
  } else if (brand.price_amount != null) prices.push("Price: ৳" + Number(brand.price_amount).toLocaleString("en-BD"));
  if (brand.price_pack_amount != null) prices.push("Pack Price: ৳" + Number(brand.price_pack_amount).toLocaleString("en-BD") + (brand.price_pack_size ? " (" + brand.price_pack_size + ")" : ""));
  else if (brand.price_pack_size) prices.push("Pack Size: " + brand.price_pack_size);
  if (prices.length) html += field("Price", prices.join("\\n"));
  html += '</article>';
  return html;
}

function brandSlug(brand) {
  const name = [brand.brand_name_en || brand.brand_name_bn || "medicine", brand.strength, brand.dosage_form].filter(Boolean).join(" ");
  const base = name.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,64).replace(/-+$/g,"") || "medicine-product";
  const id = String(brand.id || "product").toLowerCase().replace(/[^a-z0-9]+/g,"");
  return base + "--" + (id || "product");
}

function render(type, id, record) {
  const name = record.generic_name_en || record.name_en || record.name_bn || record.generic_name_bn || titleFor[type];
  const canonical = SITE + "/records/" + type + "/" + encodeURIComponent(id) + "/";
  const brands = type === "medicine" ? (record.verified_brands || []) : [];
  const description = type === "medicine"
    ? (name + " generic medicine: uses, safety information and " + brands.length + " verified brand/product listings in Bangladesh on MediSondhan.").slice(0,155)
    : (name + " — verified healthcare information on MediSondhan.").slice(0,155);
  const schemaType = { medicine:"Drug", doctor:"Physician", facility:"MedicalOrganization", diagnostic_test:"MedicalTest" }[type];
  const entity = { "@type":schemaType, name, identifier:id };
  if (type === "medicine") {
    entity.nonProprietaryName = name;
    if (record.generic_name_en) entity.activeIngredient = record.generic_name_en;
    if (record.dosage_form) entity.dosageForm = record.dosage_form;
    entity.url = canonical;
  }
  if (type === "doctor" && record.degrees_en) entity.hasCredential = record.degrees_en;
  if (type === "facility" && record.address_en) entity.address = record.address_en;
  if (type === "diagnostic_test" && record.description_en) entity.description = record.description_en;
  const graph = { "@context":"https://schema.org", "@type":"WebPage", name:name + " | " + titleFor[type] + " | MediSondhan", description, url:canonical, mainEntity:entity };
  // Do not emit Drug as Product structured data: Google requires offers, review, or aggregateRating for Product rich results. MediSondhan does not fabricate these values.
  let body = "";
  if (type === "medicine") {
    body += reviewedNote(record) + field("Generic Name", record.generic_name_en || record.generic_name_bn);
    body += field("Dosage Form", record.dosage_form) + field("Strength", record.strength);
    body += field("General Information", record.general_information_en);
    body += field("Warnings", record.warnings_en);
    const brands = record.verified_brands || [];
    body += '<h2>Verified Brands (' + brands.length + ')</h2><p>Open an individual brand page to view its complete product information and all 13 clinical sections.</p>' + brands.map(brand => brandIndexHtml(brand, brand.id ? SITE + "/records/medicine/" + encodeURIComponent(id) + "/brands/" + encodeURIComponent(brandSlug(brand)) + "/" : '')).join("");
    body = '<p class="notice">Do not use this medicine without the advice of a registered physician.</p>' + body;
  } else {
    body += reviewedNote(record);
    if (type === "doctor") {
      const photo = String(record.profile_image || "");
      const validPhoto = photo.startsWith("data:image/") || /^https:/i.test(photo);
      body += '<section class="doctor-photo-panel" aria-label="ডাক্তারের প্রোফাইল ছবি">' +
        (validPhoto
          ? '<img src="' + esc(photo) + '" alt="' + esc(name) + '" loading="eager">'
          : '<div class="doctor-photo-placeholder"><span aria-hidden="true">👨‍⚕️</span><strong>প্রোফাইল ছবি</strong><small>ছবি এখনো যুক্ত করা হয়নি</small></div>') +
        '</section>';
    }
    for (const [key, val] of Object.entries(record)) {
      if (isInternalField(key)) continue;
      // Doctor workplace IDs are internal. Render only the canonical facility
      // names already resolved by the doctor detail API; never flatten the
      // workplace_facilities objects because that exposes their internal IDs.
      if (type === "doctor" && ["workplace_facilities","institution"].includes(key)) continue;
      body += field(labels[key] || key.replaceAll("_"," "), val);
    }
    if (type === "doctor") {
      const workplaces = (Array.isArray(record.workplace_facilities) ? record.workplace_facilities : [])
        .map(item => {
          const name = item.name_bn || item.name_en || item.facility_name_bn || item.facility_name_en || "";
          if (!name || /^dghs-facility-[A-Za-z0-9_-]+$/i.test(String(name).trim())) return "";
          const location = item.location || [item.area,item.city,item.district].filter(Boolean).join(" · ");
          return [name,location].filter(Boolean).join(" — ");
        }).filter(Boolean);
      const institution = String(record.institution || "").trim();
      const workplaceText = workplaces.join("\n") ||
        (institution && !/^dghs-facility-[A-Za-z0-9_-]+$/i.test(institution) ? institution : "");
      body += field("Workplace", workplaceText);
    }
  }
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>' + esc(name + " | " + titleFor[type] + " | MediSondhan") + '</title><meta name="description" content="' + esc(description) + '">' +
    '<link rel="canonical" href="' + esc(canonical) + '"><meta name="robots" content="index,follow">' +
    '<script type="application/ld+json">' + JSON.stringify(graph).replace(/</g,"\\u003c") + '</script>' +
    '<style>body{margin:0;background:#f2f7f8;color:#17354a;font:16px/1.7 system-ui,sans-serif}.top{background:linear-gradient(125deg,#084d5c,#087f83,#23679a);color:white;padding:28px max(18px,calc((100% - 900px)/2))}.top a{color:white}.wrap{max-width:900px;margin:24px auto;padding:0 16px}.panel{background:white;border-radius:16px;padding:24px}.doctor-photo-panel{display:flex;justify-content:center;margin:0 0 22px}.doctor-photo-panel img{display:block;width:min(220px,60vw);height:220px;object-fit:cover;border-radius:18px;border:1px solid #dce8ec;background:#f2f7f8}.doctor-photo-placeholder{width:min(220px,60vw);height:220px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;border:1px dashed #9bb8c1;border-radius:18px;background:#f2f7f8;color:#456575}.doctor-photo-placeholder span{font-size:56px}.doctor-photo-placeholder strong{font-size:16px}.doctor-photo-placeholder small{font-size:12px}.field{padding:10px 0;border-bottom:1px solid #e5edef}.field h2{font-size:15px;color:#617987;margin:0}.field p{white-space:pre-wrap;overflow-wrap:anywhere;margin:4px 0}.brand{border:1px solid #dce8ec;border-radius:12px;padding:14px;margin:14px 0}.brand h2{margin-top:0}.profiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.profiles details{border:1px solid #d6e6e9;border-radius:10px;background:#f7fbfb}.profiles summary{padding:10px;cursor:pointer;font-weight:700;color:#176b6c}.profiles details div{padding:10px;white-space:pre-wrap;overflow-wrap:anywhere;border-top:1px solid #e3edef}.notice{background:#fff3e8;padding:12px;border-radius:8px;font-weight:700}.reviewed-note{font-size:13px;color:#526777;background:#f0f7f7;border-left:3px solid #087f83;padding:8px 12px;border-radius:6px}.foot{text-align:center;color:#718692;font-size:13px;padding:20px 12px 32px}.foot a{color:#087f83;text-decoration:none;margin:0 7px;display:inline-block}@media(max-width:600px){.panel{padding:16px}.profiles{grid-template-columns:1fr}}</style></head><body>' +
    '<header class="top"><a href="' + SITE + '/">← MediSondhan Home</a><h1>' + esc(name) + '</h1><div>Verified Health Catalogue · MediSondhan</div></header>' +
    '<main class="wrap"><article class="panel">' + (body || "<p>No additional details are available.</p>") + '</article></main>' + siteFooter + '</body></html>';
}
function renderBrandPage(genericId, generic, brand, brandId) {
  const genericName = generic.generic_name_en || generic.generic_name_bn || "Medicine";
  const brandName = brand.brand_name_en || brand.brand_name_bn || genericName;
  const title = [brandName, brand.strength, brand.dosage_form, brand.manufacturer_name_en || brand.manufacturer_name_bn, genericName, "MediSondhan"].filter(Boolean).join(" | ");
  const canonical = SITE + "/records/medicine/" + encodeURIComponent(genericId) + "/brands/" + encodeURIComponent(brandSlug(brand)) + "/";
  const priceMin = brand.price_min_amount != null ? Number(brand.price_min_amount) : (brand.price_amount != null ? Number(brand.price_amount) : null);
  const priceMax = brand.price_max_amount != null ? Number(brand.price_max_amount) : priceMin;
  const priceText = priceMin != null ? " Listed price " + (priceMax != null && priceMax !== priceMin ? "৳" + priceMin + "–৳" + priceMax : "৳" + priceMin) + "." : "";
  const description = (brandName + (brand.strength ? " " + brand.strength : "") + " " + (brand.dosage_form || "medicine") + " contains " + genericName + "." + priceText + " Product information on MediSondhan.").replace(/\s+/g," ").trim().slice(0,155);
  const product = {"@type":"Product",name:[brandName,brand.strength,brand.dosage_form].filter(Boolean).join(" "),description,sku:brandId,brand:{"@type":"Brand",name:brandName},category:"Medicine",isVariantOf:{"@type":"Drug",name:genericName,url:SITE + "/records/medicine/" + encodeURIComponent(genericId) + "/"}};
  if (brand.manufacturer_name_en || brand.manufacturer_name_bn) product.manufacturer = {"@type":"Organization",name:brand.manufacturer_name_en || brand.manufacturer_name_bn};
  if (brand.strength) product.additionalProperty = [{"@type":"PropertyValue",name:"Strength",value:brand.strength}];
  if (brand.dosage_form) (product.additionalProperty ||= []).push({"@type":"PropertyValue",name:"Dosage form",value:brand.dosage_form});
  if (priceMin != null && Number.isFinite(priceMin) && (priceMax == null || Number.isFinite(priceMax))) {
    product.offers = priceMax != null && priceMax !== priceMin
      ? {"@type":"AggregateOffer","priceCurrency":"BDT","lowPrice":priceMin,"highPrice":priceMax}
      : {"@type":"Offer","priceCurrency":"BDT","price":priceMin};
  }
  const graph = {"@context":"https://schema.org","@graph":[{"@type":"WebPage",name:title,description,url:canonical,mainEntity:product},product]};
  const body = reviewedNote(brand) + '<p><a href="' + esc(SITE + "/records/medicine/" + encodeURIComponent(genericId) + "/") + '">View all verified brands of ' + esc(genericName) + '</a></p>' +
    '<p class="notice">Do not use this medicine without the advice of a registered physician.</p>' +
    brandHtml(brand);
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>' + esc(title) + '</title><meta name="description" content="' + esc(description) + '">' +
    '<link rel="canonical" href="' + esc(canonical) + '"><meta name="robots" content="index,follow">' +
    '<script type="application/ld+json">' + JSON.stringify(graph).replace(/</g,"\\u003c") + '</script>' +
    '<style>body{margin:0;background:#f2f7f8;color:#17354a;font:16px/1.7 system-ui,sans-serif}.top{background:linear-gradient(125deg,#084d5c,#087f83,#23679a);color:white;padding:28px max(18px,calc((100% - 900px)/2))}.top a{color:white}.wrap{max-width:900px;margin:24px auto;padding:0 16px}.panel{background:white;border-radius:16px;padding:24px}.brand{border:1px solid #dce8ec;border-radius:12px;padding:14px;margin:14px 0}.brand h2{margin-top:0}.profiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.profiles details{border:1px solid #d6e6e9;border-radius:10px;background:#f7fbfb}.profiles summary{padding:10px;cursor:pointer;font-weight:700;color:#176b6c}.profiles details div{padding:10px;white-space:pre-wrap;overflow-wrap:anywhere;border-top:1px solid #e3edef}.notice{background:#fff3e8;padding:12px;border-radius:8px;font-weight:700}@media(max-width:600px){.panel{padding:16px}.profiles{grid-template-columns:1fr}}</style></head><body>' +
    '<header class="top"><a href="' + SITE + '/">← MediSondhan Home</a><h1>' + esc(title) + '</h1><div>Verified Health Catalogue · MediSondhan</div></header>' +
    '<main class="wrap"><article class="panel">' + body + '</article></main>' + siteFooter + '</body></html>';
}

async function getJson(url) {
  const response = await fetch(url, { headers:{ "Accept":"application/json", "Cache-Control":"no-cache" } });
  if (!response.ok) throw new Error("HTTP " + response.status + " for " + url);
  return response.json();
}
const source = await getJson(API + "/health-platform/sitemap-records");
if (source.ok !== true || !Array.isArray(source.urls) || source.total !== source.urls.length || source.total > 50000) throw new Error("Invalid sitemap source payload");
const urls = [...new Set(source.urls)];
if (urls.length !== source.urls.length) throw new Error("Duplicate source URLs");
const sitemapUrls = [...basePages];
const diagnosticRecords = [];
let completed = 0;
for (let offset = 0; offset < urls.length; offset += 8) {
  const batch = urls.slice(offset, offset + 8);
  await Promise.all(batch.map(async sourceUrl => {
    const parsed = new URL(sourceUrl);
    const type = parsed.searchParams.get("type");
    const id = parsed.searchParams.get("id");
    if (parsed.origin !== SITE || parsed.pathname !== "/record.html" || !types.has(type) || !id) throw new Error("Unexpected sitemap URL: " + sourceUrl);
    const detailUrl = new URL(API + "/health-platform/detail");
    detailUrl.searchParams.set("type", type);
    detailUrl.searchParams.set("id", id);
    const payload = await getJson(detailUrl);
    if (payload.ok !== true || !payload.record || String(payload.record.id) !== id) throw new Error("Invalid detail payload for " + type + "/" + id);
    if (type === "diagnostic_test") {
      const testName = payload.record.name_en || payload.record.name_bn || payload.record.generic_name_en || payload.record.generic_name_bn || id;
      const summary = payload.record.clinical_purpose_en || payload.record.clinical_purpose_bn || payload.record.description_en || payload.record.description_bn || "";
      diagnosticRecords.push({ id, name: testName, summary });
    }
    const relative = path.join("records", type, id, "index.html");
    await fs.mkdir(path.dirname(relative), { recursive:true });
    await fs.writeFile(relative, render(type, id, payload.record), "utf8");
    sitemapUrls.push(SITE + "/records/" + type + "/" + encodeURIComponent(id) + "/");
    if (type === "medicine") {
      const seenBrandIds = new Set();
      for (const brand of (payload.record.verified_brands || [])) {
        const brandId = String(brand.id || "").trim();
        if (!brandId || seenBrandIds.has(brandId)) continue;
        seenBrandIds.add(brandId);
        const brandRelative = path.join("records", "medicine", id, "brands", encodeURIComponent(brandSlug(brand)), "index.html");
        await fs.mkdir(path.dirname(brandRelative), { recursive:true });
        await fs.writeFile(brandRelative, renderBrandPage(id, payload.record, brand, brandId), "utf8");
        sitemapUrls.push(SITE + "/records/medicine/" + encodeURIComponent(id) + "/brands/" + encodeURIComponent(brandSlug(brand)) + "/");
      }
    }
    completed++;
  }));
  console.log("Prerendered " + completed + "/" + urls.length);
}
const diagnosticSection = '<section id="diagnostic-test-directory" aria-labelledby="diagnostic-directory-title"><h2 id="diagnostic-directory-title">Browse Diagnostic Test Details</h2><p>Explore individual diagnostic test records, including available test information, sample details, preparation guidance and published price information.</p><ul>' + diagnosticRecords.sort((a,b)=>a.name.localeCompare(b.name)).map(item => '<li><a href="' + SITE + '/records/diagnostic_test/' + encodeURIComponent(item.id) + '/">' + esc(item.name) + '</a>' + (item.summary ? '<p>' + esc(item.summary) + '</p>' : '') + '</li>').join("") + '</ul></section>';
const pagePath = "diagnostic-tests.html";
let diagnosticPage = await fs.readFile(pagePath, "utf8");
const startMarker = "<!-- MEDISONDHAN_DIAGNOSTIC_DIRECTORY_START -->";
const endMarker = "<!-- MEDISONDHAN_DIAGNOSTIC_DIRECTORY_END -->";
const block = startMarker + diagnosticSection + endMarker;
if (diagnosticPage.includes(startMarker) && diagnosticPage.includes(endMarker)) {
  diagnosticPage = diagnosticPage.replace(new RegExp(startMarker + "[\\s\\S]*?" + endMarker), block);
} else {
  diagnosticPage = diagnosticPage.replace("</article></main>", block + "</article></main>");
}
await fs.writeFile(pagePath, diagnosticPage, "utf8");
console.log("Diagnostic directory links generated: " + diagnosticRecords.length);
const xmlEscape = value => value.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&apos;");
const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  sitemapUrls.map(value => "  <url><loc>" + xmlEscape(value) + "</loc></url>").join("\n") + "\n</urlset>\n";
await fs.writeFile("sitemap.xml", xml, "utf8");
console.log("Sitemap complete: " + sitemapUrls.length + " URLs; verified records: " + completed + "; source counts: " + JSON.stringify(source.counts));

// Sitemap refresh trigger: include the latest verified production records and doctor profiles.
