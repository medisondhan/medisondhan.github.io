# Paracetamol catalogue baseline — MediSondhan

Updated: 2026-12-08  
Scope: Bangladesh, single-ingredient Paracetamol products only. Combination products (for example Paracetamol + Caffeine) are excluded and must have their own generic record.

## Record structure: 18 information fields

The catalogue keeps product identity separate from the shared generic monograph. Every brand/strength/form is a separate product record.

1. Generic name
2. Brand name
3. Active ingredient and strength
4. Dosage form / route
5. Manufacturer
6. Pack presentation
7. Unit / pack price and price-check date
8. Therapeutic class
9. Indications
10. Pharmacology
11. Dosage and administration
12. Contraindications
13. Side effects
14. Precautions / warnings
15. Drug interactions
16. Pregnancy and lactation
17. Overdose information
18. Storage instructions

Unavailable values must be displayed as “তথ্য পাওয়া যায়নি”; never infer a brand-specific pack, price, registration number or product insert from another brand. Clinical monograph information is generic-level unless a manufacturer leaflet confirms it for that product.

## Source-backed product identity baseline

These are product presentations identified in Bangladesh references. Each row is a distinct product identity; different strengths/forms are not merged.

| Brand | Generic | Strength | Form | Manufacturer | Evidence |
|---|---|---:|---|---|---|
| Napa | Paracetamol | 500 mg | Tablet | Beximco Pharmaceuticals Ltd. | MedEx product page |
| Ace | Paracetamol | 500 mg | Tablet | Square Pharmaceuticals PLC | MedEx product page; Square product leaflet |
| Fast | Paracetamol | 500 mg | Tablet | ACME Laboratories Ltd. | MedEx product page |
| Xcel | Paracetamol | 500 mg | Tablet | ACI Limited | MedEx product page; ACI leaflet |
| Reset | Paracetamol | 500 mg | Tablet | Incepta Pharmaceuticals Ltd. | MedEx product page |
| Renova | Paracetamol | 500 mg | Tablet | Opsonin Pharma Ltd. | MedEx product page |
| Fap | Paracetamol | 500 mg | Tablet | Beacon Pharmaceuticals PLC | MedEx generic brand list |
| Depol | Paracetamol | 500 mg | Tablet | Desh Pharmaceuticals Ltd. | RxAI brand listing |
| Pamix | Paracetamol | 500 mg | Tablet | Ziska Pharmaceuticals Ltd. | Pharma Bangladesh brand listing |
| Cetam | Paracetamol | 500 mg | Tablet | Pacific Pharmaceuticals Ltd. | MedEx generic brand list |
| Tamino | Paracetamol | 120 mg/5 ml | Syrup | NIPRO JMI Pharma Ltd. | Oushodh brand listing |
| Qcet | Paracetamol | 120 mg/5 ml | Syrup | OSL Pharma Ltd. | Oushodh brand listing |
| Zerin | Paracetamol | 120 mg/5 ml | Syrup | Jayson Pharmaceuticals Ltd. | Pharma Bangladesh brand listing |
| Xpa | Paracetamol | 500 mg | Tablet | Aristopharma Ltd. | MedEx generic brand list |

### Important identity distinctions

- Depol 500 mg Tablet and Depol Extended 665 mg Tablet are separate products.
- Ace 500 mg Tablet, Ace XR 665 mg Tablet, and Ace Power 1000 mg Tablet are separate products.
- Fast 500 mg Tablet, Fast XR 665 mg Tablet, and Fast One 1000 mg Tablet are separate products.
- Renova 500 mg Tablet, Renova XR 665 mg Tablet, and Renova Max 1000 mg Tablet are separate products.
- Reset 500 mg Tablet and Reset ER 665 mg Tablet are separate products.
- Combination products are not included under Paracetamol-only.

## Generic-level clinical information source set

- Indications, pharmacology, dose, contraindications, adverse effects, precautions and storage: MedEx Paracetamol monograph.
- Product-specific presentation and manufacturer: product pages / Bangladesh brand list.
- Manufacturer-specific confirmation available in this baseline:
  - Square Pharmaceuticals Ace product leaflet (composition, dosage forms, indications, contraindication, side effects, pregnancy/lactation and storage).
  - ACI Xcel leaflet (composition, presentation, indications, dosage, side effects, contraindication and precautions).

## Source links

- MedEx Paracetamol generic and brand catalogue: https://medex.com.bd/generics/860/paracetamol/brand-names
- MedEx Paracetamol monograph: https://medex.com.bd/generics/860/paracetamol
- Napa 500 mg: https://medex.com.bd/brands/10452/napa-500-mg-tablet/en
- Ace 500 mg: https://medex.com.bd/brands/10377/ace-500-mg-tablet/en
- Fast 500 mg: https://medex.com.bd/brands/10426/fast-500-mg-tablet/en
- Xcel 500 mg: https://medex.com.bd/brands/10539/xcel-500-mg-tablet/en
- Reset 500 mg: https://medex.com.bd/brands/10506/reset-500-mg-tablet
- Renova 500 mg: https://medex.com.bd/brands/10496/renova-500-mg-tablet
- Square Ace product leaflet: https://www.squarepharma.com.bd/downloads/1585042810_pdoc_Ace%20DS%20for%20website%2011.pdf
- ACI Xcel product leaflet: https://www.aci-bd.com/Generic/Paracetamol.pdf
- Depol listing: https://practice.rxai.bd/drugs/brands/30002-paracetamol
- Pamix listing: https://www.pha.bd/generics/1/paracetamol
- Tamino / Qcet listing: https://oushodh.dev/generics/paracetamol

## Publication state

This document is a research baseline in the repository, not a claim that records have been inserted into Production D1 or are live on the public site. Production updates must be applied through the actual D1-backed Worker/admin write path after existing product records are inventoried and matched, so that existing records are enriched rather than duplicated.


## Enrichment pass — 2026-12-08

### Generic-level fields populated from the Bengali monograph

| Field | Value |
|---|---|
| Therapeutic class | Non-Opioid Analgesics |
| Indications | জ্বর এবং বিভিন্ন ধরনের হালকা থেকে মাঝারি ব্যথা; যেমন মাথা/দাঁত/কান/শরীর/মাসিক/পিঠ/অস্ত্রোপচার-পরবর্তী ব্যথা। |
| Pharmacology | Paracetamol (acetaminophen) analgesic ও antipyretic; প্রধানত CNS-এ prostaglandin synthesis কমানোর মাধ্যমে কাজ করে বলে বিবেচিত। |
| Dosage and administration | Form, age, weight ও clinical condition অনুযায়ী মাত্রা আলাদা। শিশুদের ক্ষেত্রে ওজনভিত্তিক চিকিৎসক/লেবেল নির্দেশনা অনুসরণ করতে হবে; একাধিক paracetamol-containing product একসঙ্গে নয়। |
| Contraindications | Paracetamol বা formulation-এর কোনো উপাদানে hypersensitivity থাকলে ব্যবহার নিষিদ্ধ। |
| Side effects | সাধারণত সহনীয়; বিরলভাবে rash/allergy, রক্তের উপাদানে পরিবর্তন বা pancreatitis হতে পারে। |
| Precautions / warnings | গুরুতর hepatic/renal impairment-এ সতর্কতা; নির্ধারিত মাত্রা অতিক্রম নয়; একই সঙ্গে অন্য paracetamol-containing medicine নয়। |
| Drug interactions | দীর্ঘমেয়াদি enzyme-inducing anticonvulsants (যেমন carbamazepine, phenytoin, phenobarbital), rifampicin এবং নিয়মিত alcohol use-এ ঝুঁকি/কার্যকারিতা পরিবর্তিত হতে পারে। |
| Pregnancy and lactation | প্রস্তাবিত মাত্রায় ব্যবহারে প্রকাশিত তথ্য আশ্বস্তকারী; গর্ভাবস্থা/স্তন্যদানে চিকিৎসকের পরামর্শ অনুসরণ করতে হবে। |
| Overdose information | Overdose-এ গুরুতর liver injury হতে পারে; সন্দেহ হলে লক্ষণ আসার অপেক্ষা না করে জরুরি চিকিৎসা প্রয়োজন। |
| Storage instructions | আলো ও তাপ থেকে দূরে, শুষ্ক স্থানে; শিশুদের নাগালের বাইরে। |

Clinical fields above are shared generic-level content, not brand-specific manufacturer claims. The full dose schedule and overdose management must be checked against the product leaflet and current clinical protocol before display to consumers.

### Current listed identity and price snapshot

MedEx's live Bangladesh catalogue was checked on 2026-12-08. The following prices are catalogue-listed unit prices, not a guarantee of current retail availability:

| Brand / presentation | Manufacturer | Listed price | Identity status in this pass |
|---|---|---:|---|
| Napa 500 mg tablet | Beximco Pharmaceuticals PLC | ৳1.20 / tablet | Listed |
| Ace 500 mg tablet | Square Pharmaceuticals PLC | ৳1.20 / tablet | Listed |
| Fast 500 mg tablet | ACME Laboratories Ltd. | ৳1.20 / tablet | Listed |
| Xcel 500 mg tablet | Advanced Chemical Industries PLC | ৳1.20 / tablet | Listed |
| Reset 500 mg tablet | Incepta Pharmaceuticals Ltd. | ৳1.20 / tablet | Listed |
| Renova 500 mg tablet | Opsonin Pharma Ltd. | ৳1.20 / tablet | Listed |
| Fap 500 mg tablet | Beacon Pharmaceuticals PLC | ৳0.70 / tablet | Listed |
| Pamix 500 mg tablet | Ziska Pharmaceuticals Ltd. | ৳0.80 / tablet | Listed |
| Cetam 500 mg tablet | Pacific Pharmaceuticals Ltd. | ৳1.20 / tablet | Listed |
| Qcet 500 mg tablet | OSL Pharma Limited | ৳1.20 / tablet | Listed |
| Xpa 500 mg tablet | Aristopharma Ltd. | ৳1.20 / tablet | Listed |
| Depol 500 mg tablet | Desh Pharmaceuticals Ltd. | তথ্য পাওয়া যায়নি | এই pass-এ MedEx-এ 500 mg identity পুনরায় নিশ্চিত হয়নি; Depol Extended 665 mg আলাদা listed product |
| Tamino 120 mg/5 ml syrup | NIPRO JMI Pharma Ltd. | তথ্য পাওয়া যায়নি | এই pass-এ 120 mg/5 ml identity পুনরায় নিশ্চিত হয়নি; Tamino ER 665 mg-এর listing-কে syrup হিসেবে ধরা যাবে না |
| Zerin 120 mg/5 ml syrup | Jayson Pharmaceuticals Ltd. | তথ্য পাওয়া যায়নি | এই pass-এ independent product listing পুনরায় নিশ্চিত হয়নি |

### Important correction / data-quality rule

Do not silently carry forward the earlier baseline's Depol 500 mg, Tamino syrup, or Zerin syrup identity as verified. They remain pending source confirmation. A brand's extended-release 665 mg presentation is not interchangeable with a 500 mg immediate-release tablet or a 120 mg/5 ml liquid.

### Publication status

This pass enriches the repository research record only. It does not update Production D1, does not change live verification flags, and does not claim that the public search now displays these fields. The Worker/D1 write path and existing live record IDs still need to be confirmed before safe upsert publication.

### Sources checked

- MedEx Bengali Paracetamol monograph and brand catalogue (checked 2026-12-08): https://medex.com.bd/generics/860/paracetamol/bn
- MedEx English Paracetamol brand catalogue: https://medex.com.bd/generics/860/paracetamol/brand-names
