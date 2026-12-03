# OushodhGuard Mesh

**AI Prescription Safety, Live Pharmacy Stock & Emergency Blood Router**

> **Live Interactive Prototype:** https://oushodhguard-mesh.vercel.app  
> **Competition:** AETHERMIND 2026 — BRAC University Computer Club × Machine Learning Bangladesh × ACI AI Lab  
> **Track:** Medical and Healthcare (Section 2.2 — *Disconnected Pharmacies & Emergency Supply*)  
> **UN SDG Alignment:** Primary **Target 3.8** (Safe, effective, quality & affordable essential medicines) • Secondary **Target 3.d** (AMR early warning & health-risk reduction)  
> **Team:** **Nural Nexus** (`AM26-0145`) — International University of Business Agriculture & Technology (IUBAT), Dept. of CSE

| Team Member | Role | University & Dept. | GitHub |
|---|---|---|---|
| **Torikul Islam Naeem** | Team Leader • Architecture & Frontend | IUBAT • CSE | [@Torikulislam20241](https://github.com/Torikulislam20241) |
| **Nazmul Huda** | Member 2 • UI Systems & Mapping | IUBAT • CSE | *Team Roster #2* |
| **Md Marajus Salehin Anim** | Member 3 • Clinical Data & Validation | IUBAT • CSE | *Team Roster #3* |

---

## Round 1 Compliance & Audit Notice (Pre-Dec 11 Freeze)

Per **AETHERMIND 2026 Official Rulebook (Sections 5.1 & 7.2)**:
- **Repository Creation Date:** Created on **December 2, 2026** (strictly after the November 25, 2026 floor).
- **Strict Round 1 Boundary:** Prior to **December 11, 2026 at 12:00 PM BST**, this repository contains **ONLY static frontend UI source code (React + TypeScript + Vite + Tailwind CSS), static local mock fixtures, and documentation**.
- **Zero Prohibited Code:** Contains **zero** backend servers, **zero** SQL/PostGIS database schemas, **zero** external API keys/integrations, and **zero** trained AI/ML inference scripts.
- **Independent Verification:** Deployed live on Vercel (`https://oushodhguard-mesh.vercel.app`) directly from `main` via Vercel–GitHub integration.

---

## Clinical & Regulatory Disclaimer

> **IMPORTANT:** OushodhGuard Mesh is a **pharmacist clinical decision-support and patient adherence tool** designed around DGDA Model Pharmacy workflows. **It is NOT a certified medical device** and never replaces a licensed physician's diagnosis or registered pharmacist's clinical judgment. Every low-confidence OCR output (`<0.80`) requires explicit 1-tap dispenser visual confirmation before dispensing.

---

## The Healthcare Crisis in Bangladesh (Evidence Base)

| Indicator | Verified Bangladesh Metric | Benchmark / Statute | Primary Source |
|---|---:|---|---|
| **Handwritten Prescriptions** | **97.1%** of doctors still write by hand (`5.84%` illegible) | Avg `3.91` drugs/Rx vs WHO `1.6–1.8` | BD Prescription Audit & BRACU Pharmacy Audit (May 2025, 993 Rx) |
| **Potential Drug-Drug Interactions** | **60.4%** of Dhaka hospital Rx (`9.65%` serious, `63.4%` moderate) | Counter DDI check currently absent | Dhaka Cross-Sectional Hospital Study (`PMC11730072`, 394 Rx) |
| **Antibiotic Overuse & Generic Gap** | **66.06%** Rx include antibiotics; **0.1%** generic names | WHO antibiotic ceiling: `26.8%` | BRACU Dept. of Pharmacy Audit (May 2025); Survey (`PMC13316817`: `80.6%` OTC dispense) |
| **AMR Mortality & Legal Penalty** | **~125,000** annual AMR deaths; **৳20,000 fine** | **Drugs & Cosmetics Act, 2023 (Act 29)** | Health Ministry (Nov 2026) / IHME; UNEP-LEAP Act No. 29 |
| **Emergency Stock & Blood Gap** | **41%** district blood centers face shortages | Only `31–32%` voluntary blood donors | National Transfusion Assessment; `227,375` DGDA-licensed retail pharmacies |

---

## Live Interactive Prototype Walkthrough (60-Second Judge Tour)

Open **https://oushodhguard-mesh.vercel.app** on desktop or mobile to test all 4 workflows:

1. **Step 1 — `Scan & Privacy` (`Screen1Scanner.tsx`)**
   - **Real On-Device Canvas PII Blur:** Upload any prescription photo (or select 3 realistic BD clinical cases) — HTML5 `<canvas>` (`ctx.filter = blur(14px)`) masks patient name, phone, and physician header locally in-browser with an adjustable header-mask slider and downloadable redacted PNG.
   - **Explicit Non-Pre-Ticked Consent (BD PDPA 2026 §§5, 9, 13):** Verbal patient consent is un-checked by default and logged into a live audit trail (accessible via `Tech & Compliance`).
   - **Confidence-Gated Verification + Live Real Rx Builder:** Blurry line (`64% < 0.80`) triggers top-3 candidate selection (`Maxpro 20mg` / `Sergel 20mg` / `Maxpro 40mg`), OR switch to **`Your Real Rx (Live Builder)`** to search 18+ Bangladeshi brands (`bdDrugCatalog.ts`) and run real dynamic checks immediately.

2. **Step 2 — `Safety & Savings` (`Screen2ClinicalSafety.tsx`)**
   - **Deterministic `DDInter 2.0` Flags:** Surfaces color-coded **Serious** (`Clopidogrel + Diclofenac`) and **Moderate** (`Clopidogrel + Esomeprazole`) warnings with mechanism and pharmacist action—computed deterministically (never LLM-guessed).
   - **`WHO AWaRe 2025` & `Drugs Act 2023` Gate:** Tags antibiotics (`Access` / `Watch` / `Reserve`). Toggle **`Test Walk-In Without Rx`** (or choose Scenario 3) to trigger the **৳20,000 fine compliance lock** and **1-Tap ৳99 Tele-GP** e-Rx escalation modal.
   - **DGDA Bioequivalent Generic Savings:** Interactive brand-to-generic switch showing exact Taka (`৳`) and percentage savings.

3. **Step 3 — `Bangla Dosage` (`Screen3BanglaDosage.tsx`)**
   - **Visual `সকাল – দুপুর – রাত` Schedule + Bangla Voice:** Generates pictorial morning/noon/night pill counts with meal rules (`খাওয়ার ৩০ মিনিট আগে / ভরা পেটে`) and synchronized `bn-BD` speech synthesis (`00:20` guide) to combat Bangladesh's `48.2%` non-completion rate.
   - **Real Scannable ISO-18004 QR Code & WhatsApp Card:** Uses `qrcode` to generate a phone-scannable QR slip containing the patient's exact schedule (downloadable as PNG).

4. **Step 4 — `Stock & Blood SOS` (`Screen4EmergencyMesh.tsx`)**
   - **Auto-GPS + Real OpenStreetMap (`leaflet`):** Automatically detects the visitor's live location (`navigator.geolocation`) and filters **37 real OpenStreetMap-mapped Bangladeshi pharmacies** across Uttara/IUBAT, Tongi, Badda, Mirpur, Dhanmondi, Chattogram, Sylhet, Rajshahi, and Khulna by true Haversine distance (2–10 km) with a **live ticking `30:00` reserve countdown**.
   - **Urgent Blood SOS Bridge (Sec 2.2):** Broadcast `Packed RBC` / `Platelet Apheresis` requests to **7 real Dhaka hospital & blood centers** (Uttara General, Lake View, Lubana, Crescent, Red Crescent, Badhon BTC, Bangladesh Blood Bank) gated by the mandatory **5-test TTI screening checklist** (`HIV 1&2`, `HBsAg`, `HCV`, `Syphilis`, `Malaria`) under Bangladesh's **Safe Blood Transfusion Act, 2002**.

---

## Planned 4-Stage Non-Wrapper Hybrid AI Architecture (Round 2: Dec 11–20)

To avoid thin LLM-wrapper penalties and eliminate clinical hallucination, perceptual OCR is strictly separated from deterministic clinical rules:

```text
[1. Edge PWA Capture]
   On-Device Canvas PII Blur (BD PDPA 2026) ──▶ Fine-Tuned YOLO Line Cropper (CC BY 4.0)
                                                        │
                                                        ▼
[2. Confidence-Gated Hybrid OCR & Entity Resolution]
   Fine-Tuned TrOCR (RxHandBD + BD 78-Class) + MedEx Levenshtein/Phonetic Match (21,712 brands)
      ├── Confidence >= 0.80 (~80% lines) ──▶ Local Fast Path (~৳0.05/scan, <2.5s)
      └── Confidence <  0.80 (~20% lines) ──▶ MedGemma 1.5 4B (HAI-DEF) + Mandatory Dispenser Tap
                                                        │
                                                        ▼
[3. Zero-Hallucination Deterministic Clinical Engine (<50 ms)]
   PostgreSQL + DDInter 2.0 (302,516 DDIs) + WHO AWaRe 2025 + Drugs Act 2023 Gate + MedEx MRP Parity
                                                        │
                                                        ▼
[4. Patient Adherence & Hyperlocal Supply Mesh]
   Bangla TTS + সকাল–দুপুর–রাত ISO QR Slip  |  PostGIS 2–5 km Stock Reserve + Blood SOS (5-Test Gate)
```

### Venture Sustainability Snapshot
- **Revenue Streams:** Freemium Pharmacy SaaS (`Free` 50 scans/mo + live mesh; **`৳799/mo` Pro**; **`৳1,999/mo` Model/Chain**; `৳950/mo` blended ARPU) + **4% Hyperlocal Emergency Commission** (`~৳630/mo`) + **B2B Anonymized Upazila Stockout Analytics** (`৳15–30 lakh/yr` per pharma client).
- **Modeled Unit Economics:** `৳1,580/mo` target revenue vs. `৳128/mo` hybrid AI/cloud cost = **`91.9%` gross margin**, **`1.72-month` CAC payback**, **`448-pharmacy` break-even** (`0.20%` of Bangladesh's `227,375` licensed shops), scaling toward **`৳8.69 Crore` Year 3 ARR**.

---

## Mandatory AI, Model, Dataset & Third-Party Disclosure Table (Section 7.2)

### 1. AI Coding Assistants & Media Synthesis Tools Used (Round 1)
| Tool / Assistant | Exact Scope in Round 1 |
|---|---|
| **Google Gemini / Antigravity Agent** | Assisted with Round 1 static React + TypeScript + Tailwind frontend UI prototyping, local mock fixtures, PDF deck layout scripting, and documentation. **Zero** backend, database, or ML code was generated or committed. |
| **Microsoft Edge Neural TTS (`edge-tts` / `bn-BD-NabanitaNeural`)** | Used offline at build time to synthesize the static Bangladeshi Bangla voice MP3 guides stored in `public/audio/` (clearly labeled as static audio assets; zero runtime TTS API calls). |
| **Kokoro TTS & Anthropic Claude (Pitch Video Media)** | Used to synthesize the English AI voiceover (`AI Voiceover: Kokoro TTS` labeled on every video frame) and render slides/mockups for the 3-minute Round 1 YouTube pitch video. |

### 2. Planned Open-Weight Models & Open Datasets (For Dec 11–20 Build Sprint)
| Component | Resource / Dataset / Model | Scale & Provenance | License & Disclosure Terms |
|---|---|---|---|
| **Rx Line Detection** | BD Mixed Bangla-English Prescription Dataset (`Mendeley k62rfd23kz`, Mar 2026) + YOLO | 200 de-identified Bangla/English/mixed prescriptions with YOLO boxes | **CC BY 4.0** (free for research/education with attribution) |
| **Handwritten Medicine OCR** | `RxHandBD` (`Zenodo 18478741`) + `Doctor's Handwritten Prescription BD` (`Mendeley zjjtptvn6f`) + Fine-tuned **TrOCR** | 5,578 word images (1,559 unique terms) + 4,680 word images (78 BD brands) | Research/educational license; benchmarked raw vs. post-corrected WER (`36% → 11%`) |
| **Ambiguous Line Fallback** | **MedGemma 1.5 4B** (Google DeepMind, Jan 2026) | Open-weight 4B multimodal medical VLM invoked only when OCR confidence `<0.80` | Governed by **HAI-DEF Terms of Use** (NOT Apache 2.0); **NOT a certified medical device** |
| **BD Drug Master Catalog** | MedEx Bangladesh Medicine Dataset (`Kaggle` / `nbakh16/pharma-market-analysis-bd`) | 21,712 brands, 1,711 generics, unit MRP in BDT | Research snapshot; live **DGDA Allopathic Drug Database** sync planned in production |
| **Interaction Graph** | **DDInter 2.0** (`ddinter2.scbdd.com`, *Nucleic Acids Research* 2025) | 302,516 DDIs across 2,290 drugs, 3,300 drug-disease rules (472 diseases), 430 drug-food mechanisms | Open CSV download by ATC; zero LLM calls |
| **Antibiotic Stewardship** | **WHO AWaRe Classification 2025** (`WHO Ref B09489`, Sep 2025) | Access / Watch / Reserve classification linked to 2030 ≥70% Access goal | Official WHO public technical reference |
| **Bangla Audio Accessibility** | Static `bn-BD-NabanitaNeural` MP3 assets (`public/audio/`) + Web Speech API (`bn-BD` / bilingual fallback) | Spoken `সকাল–দুপুর–রাত` dosage guidance | Pre-rendered static UI audio assets (AI-synthesized voice disclosed; zero runtime TTS API) |

### 3. Round 1 Frontend Open-Source Libraries (`package.json`)
| Library | Version | License | Purpose |
|---|---|---|---|
| `react` / `react-dom` | `^18.3.1` | MIT | Component UI rendering |
| `vite` / `@vitejs/plugin-react` | `^6.0.6` / `^4.3.4` | MIT | Static frontend build & bundler |
| `tailwindcss` / `postcss` / `autoprefixer` | `^3.4.17` / `^8.4.49` / `^10.4.20` | MIT | Responsive clinical styling |
| `lucide-react` | `^0.468.0` | ISC | Healthcare & navigation icons |
| `leaflet` | `^1.9.4` | BSD-2-Clause | Interactive OpenStreetMap pharmacy & GPS map UI |
| `qrcode` | `^1.5.4` | MIT | Client-side ISO-18004 scannable QR dosage slip |
| `typescript` | `^5.7.2` | Apache-2.0 | Static type safety |

### 4. Browser APIs & Public Map Tile Services (Round 1 — Zero Private API Keys)
| Service / Browser API | License / Terms | Purpose |
|---|---|---|
| **OpenStreetMap Raster Tiles** (`tile.openstreetmap.org`) | ODbL | Public street map tiles inside Leaflet (`Screen4EmergencyMesh.tsx`) |
| **Google Fonts** (`Plus Jakarta Sans`, `Noto Sans Bengali`, `JetBrains Mono`) | SIL Open Font License | Bilingual English & Bangla typography |
| **Browser Geolocation, Canvas 2D & Web Speech APIs** | W3C Web Standards | Local GPS centering, on-device pixel PII blurring, and dynamic dose audio fallback |

---

## Repository Structure (Round 1 Static Frontend Only)

```text
oushodhguard-mesh/
├── index.html                           # Font setup (Plus Jakarta Sans + Noto Sans Bengali) & SVG icon
├── LICENSE                              # MIT License (Team Nural Nexus retains 100% product IP)
├── README.md                            # Architecture, compliance & Section 7.2 disclosures
├── package.json                         # Frontend-only dependencies
├── public/audio/                        # Pre-rendered static bn-BD Bangla voice MP3 assets
└── src/
    ├── App.tsx                          # Multi-screen state, live custom Rx builder & audit state
    ├── types.ts                         # TypeScript interfaces
    ├── data/
    │   ├── bdDrugCatalog.ts             # 18 common BD brands + deterministic DDI rule engine
    │   ├── mockPrescriptions.ts         # 3 clinical prescription scenarios + Bangla scripts
    │   └── mockPharmaciesAndBlood.ts    # Pharmacy stock nodes, blood banks & 5-test Act 2002 panel
    └── components/
        ├── HeaderShell.tsx              # Responsive 4-step navigation & offline/disclosure controls
        ├── Screen1Scanner.tsx           # HTML5 Canvas PII blur, YOLO boxes, <0.80 gate & Live Rx builder
        ├── Screen2ClinicalSafety.tsx    # DDInter 2.0 alerts, AWaRe/Drugs Act gate, ৳99 Tele-GP & savings
        ├── Screen3BanglaDosage.tsx      # সকাল–দুপুর–রাত schedule, Bangla voice & real ISO QR slip
        ├── Screen4EmergencyMesh.tsx     # Live GPS + Leaflet OpenStreetMap stock mesh & Blood SOS
        └── ComplianceInfoModal.tsx      # Disclosures, clinical disclaimer & PDPA 2026 consent log
```

---

## 10-Day Build Sprint Roadmap (Dec 11 – Dec 20, 2026)

- **Days 1–2 (Dec 11–12):** FastAPI + PostgreSQL/PostGIS backend; ingest MedEx BD (`21.7K` brands), DDInter 2.0 (`302K` DDIs), WHO AWaRe 2025; seed 50 Dhaka/district pharmacies.
- **Days 3–4 (Dec 13–14):** Fine-tune YOLO line cropper (`Mendeley k62rfd23kz`) + TrOCR (`RxHandBD` / `BD 78-Class`) + MedEx Levenshtein/phonetic fuzzy resolver (`/scan-rx`).
- **Days 5–6 (Dec 15–16):** Connect `<0.80` confidence-gated MedGemma 1.5 4B fallback + dispenser confirmation + BD PDPA 2026 consent audit + generic MRP parity.
- **Days 7–8 (Dec 17–18):** Server-side Bangla TTS dosage generator + PostGIS 2–5 km live inventory sync & Urgent Blood SOS 5-test TTI workflow.
- **Days 9–10 (Dec 19–20):** Reproducible evaluation benchmarks (raw vs. corrected WER/CER, 100-Rx deterministic DDI/AWaRe recall, p95 latency, offline PWA check) & physical paper Rx Demo Day rehearsal.

---

## Local Development

```bash
npm install
npm run dev      # Local development server
npm run build    # Production static bundle (dist/)
```

---

## License

Released under the **MIT License** — see [`LICENSE`](./LICENSE). Per AETHERMIND 2026 Section 7.1, Team Nural Nexus retains 100% intellectual property ownership.
