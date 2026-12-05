# OushodhGuard Mesh

Prescription safety assistant, Bangla patient dosage card, and emergency pharmacy stock & blood router built for **AETHERMIND 2026** (BRAC University Computer Club).

- **Live Prototype:** https://oushodhguard-mesh.vercel.app
- **Track:** Medical and Healthcare (Section 2.2: Disconnected Pharmacies & Emergency Supply)
- **UN SDG Target:** Primary `3.8` (Safe, quality, affordable essential medicines), Secondary `3.d` (AMR early warning & health-risk reduction)
- **Team:** **Nural Nexus** (`AM26-0145`), Dept. of CSE, IUBAT

## Team

| Member | Role | Institution | GitHub |
|---|---|---|---|
| **Torikul Islam Naeem** | Team Leader, Architecture & Frontend | IUBAT (CSE) | [@Torikulislam20241](https://github.com/Torikulislam20241) |
| **Nazmul Huda** | UI Systems & Geospatial Map | IUBAT (CSE) | [@nazzmullxd](https://github.com/nazzmullxd) |
| **Md Marajus Salehin Anim** | Clinical Data & Workflow Validation | IUBAT (CSE) | [@marajanim](https://github.com/marajanim) |

## Round 1 Scope & Clinical Disclaimer

- **Repository Boundary (Pre-Dec 11):** Per AETHERMIND 2026 rules, this repository contains only the static frontend UI prototype (React, TypeScript, Vite, Tailwind CSS), local mock JSON/TypeScript fixtures, static audio assets, and documentation. No backend server, database schema, external API keys, or ML inference code is included prior to December 11, 2026 (12:00 PM BST).
- **Clinical Disclaimer:** OushodhGuard Mesh is a pharmacist decision-support and patient adherence aid aligned with DGDA Model Pharmacy standards. It is **not** a certified medical device and does not replace licensed physician diagnosis or pharmacist verification.

## Problem Context (Bangladesh)

- **97.1%** of prescriptions are handwritten (`5.84%` illegible, average `3.91` drugs per Rx vs. WHO `1.6-1.8` standard; *BRACU Dept. of Pharmacy Audit, May 2025, n=993*).
- **60.4%** of audited Dhaka hospital prescriptions contain potential Drug-Drug Interactions (`9.65%` serious, `63.40%` moderate; *PMC11730072, n=394*).
- **66.06%** include antibiotics (vs. WHO `26.8%` ceiling), `0.1%` use generic names, and **~125,000** annual deaths are linked to AMR (*Health Ministry, Nov 2026*). Non-prescription antibiotic dispensing carries a **৳20,000** statutory fine under the *Drugs and Cosmetics Act, 2023*.
- **41%** of district blood banks experience shortages (`31-32%` voluntary donor share), and **227,375** DGDA-registered retail pharmacies lack shared live emergency inventory.

## Prototype Screens & Walkthrough

Open **https://oushodhguard-mesh.vercel.app** on desktop or mobile:

1. **Step 1: Scan & Privacy (`src/components/Screen1Scanner.tsx`)**
   - Switch between 3 Bangladeshi prescription scenarios or open **Your Real Rx (Live Builder)** to upload/capture a prescription photo.
   - **On-Device PII Blur:** HTML5 `<canvas>` (`ctx.filter = blur(14px)`) redacts patient and doctor headers locally in the browser with an adjustable header slider and PNG export (`BD Personal Data Protection Act, 2026` §§5, 9, 13).
   - **Confidence Gate:** OCR lines below `0.80` confidence require 1-tap pharmacist confirmation against top-3 candidates. In Live Builder mode, search 18 local brands (`src/data/bdDrugCatalog.ts`) and configure custom doses.

2. **Step 2: Safety & Savings (`src/components/Screen2ClinicalSafety.tsx`)**
   - **Interaction Screening:** Checks active ingredients against curated `DDInter 2.0` rules (Serious/Moderate severity, mechanism, and pharmacist action).
   - **Antibiotic Law Gate:** Tags `WHO AWaRe 2025` tiers (`Access` / `Watch` / `Reserve`). Trigger **Test Walk-In Without Rx** to verify the `Drugs Act 2023` (৳20,000 fine) lock and **1-Tap ৳99 Tele-GP** referral modal.
   - **Generic Parity:** Compares prescribed brands with DGDA-registered bioequivalent generics (`MedEx BD` MRP data) and updates bill savings dynamically.

3. **Step 3: Bangla Dosage (`src/components/Screen3BanglaDosage.tsx`)**
   - Displays `সকাল – দুপুর – রাত` schedules with meal instructions (`খাওয়ার ৩০ মিনিট আগে` / `ভরা পেটে`) and course-completion alerts.
   - **Bangla Voice & QR Slip:** Plays pre-rendered `bn-BD` voice guides (`public/audio/*.mp3`) or Web Speech fallback for custom prescriptions, and generates a scannable ISO-18004 QR code via `qrcode` (exportable as PNG).

4. **Step 4: Stock & Blood SOS (`src/components/Screen4EmergencyMesh.tsx`)**
   - **Live GPS + OpenStreetMap (`leaflet`):** Uses `navigator.geolocation` (with Dhaka/national corridor selectors) to sort 37 OpenStreetMap-mapped Bangladeshi pharmacies (`src/data/mockPharmaciesAndBlood.ts`) by Haversine distance with a live 30-minute hold timer.
   - **Urgent Blood SOS:** Lists 7 mapped Dhaka hospital & blood banks gated by the mandatory **5-test TTI checklist** (`HIV 1&2`, `HBsAg`, `HCV`, `Syphilis`, `Malaria`) under the *Safe Blood Transfusion Act, 2002*.

## Planned Architecture (Round 2: Dec 11-20)

```text
[1. Edge PWA]
   On-Device Canvas PII Blur (PDPA 2026) -> YOLO Rx Line Cropper (CC BY 4.0)
                                                 |
                                                 v
[2. Confidence-Gated Hybrid OCR]
   Fine-Tuned TrOCR (RxHandBD + BD 78-Class) + MedEx Fuzzy Match (21,712 brands)
      |-- Confidence >= 0.80 (~80% lines) -> Local Fast Path
      '-- Confidence <  0.80 (~20% lines) -> MedGemma 1.5 4B (HAI-DEF) + Dispenser Tap
                                                 |
                                                 v
[3. Deterministic Safety Engine (<50 ms)]
   PostgreSQL + DDInter 2.0 (302,516 DDIs) + WHO AWaRe 2025 + Drugs Act 2023 + MedEx MRP
                                                 |
                                                 v
[4. Patient Card & Supply Mesh]
   Bangla TTS + সকাল-দুপুর-রাত QR Slip  |  PostGIS 2-5 km Stock Mesh + Blood SOS (5-Test Gate)
```

- **Dec 11-12:** FastAPI + PostgreSQL/PostGIS setup; ingest MedEx BD, DDInter 2.0, and WHO AWaRe 2025 data.
- **Dec 13-14:** Fine-tune YOLO line detector (`Mendeley k62rfd23kz`) and TrOCR (`RxHandBD` / `BD 78-Class`) + MedEx Levenshtein/phonetic matcher.
- **Dec 15-16:** Wire `<0.80` confidence-gated MedGemma 1.5 4B fallback, pharmacist confirmation flow, and BD PDPA 2026 consent logs.
- **Dec 17-18:** Bangla TTS API + live PostGIS 2-5 km stock reserve and Blood SOS 5-test TTI gate.
- **Dec 19-20:** OCR CER/WER evaluation, 100-Rx deterministic DDI/AWaRe recall tests, and offline PWA benchmarks.

## Disclosures (AI Tools, Models, Datasets & Libraries)

### AI Tools Used
| Tool | Usage Scope |
|---|---|
| **Google Gemini / Antigravity** | Code scaffolding, TypeScript/React UI development assistance, documentation formatting, and pitch deck generation scripts. |
| **Microsoft Edge Neural TTS (`edge-tts` / `bn-BD-NabanitaNeural`)** | Offline generation of the 4 static Bangla MP3 files in `public/audio/`. |
| **Kokoro TTS & Anthropic Claude** | English AI voiceover synthesis (`AI Voiceover: Kokoro TTS` labeled on video frames) and slide visuals for the Round 1 pitch video. |

### Planned Models & Open Datasets (Round 2)
| Component | Resource / Dataset | Scale / Notes | License / Terms |
|---|---|---|---|
| **Line Detection** | BD Mixed Bangla-English Prescription Dataset (`Mendeley k62rfd23kz`) + YOLO | 200 annotated Bangla/English/mixed prescriptions | **CC BY 4.0** |
| **Handwritten OCR** | `RxHandBD` (`Zenodo 18478741`) + `Doctor's Handwritten Prescription BD` (`Mendeley zjjtptvn6f`) + TrOCR | 5,578 word images + 4,680 word images (78 BD brands) | Research / educational |
| **Low-Confidence VLM** | **MedGemma 1.5 4B** (Google DeepMind) | Fallback for `<0.80` OCR confidence lines only | **HAI-DEF Terms of Use** (not Apache 2.0; not a medical device) |
| **Drug Catalog** | MedEx Bangladesh Medicine Dataset (`Kaggle` / `nbakh16/pharma-market-analysis-bd`) | 21,712 brands, 1,711 generics, unit MRP in BDT | Educational snapshot; live DGDA sync planned |
| **Interaction Graph** | **DDInter 2.0** (`ddinter2.scbdd.com`, *Nucleic Acids Research* 2025) | 302,516 DDIs, 3,300 drug-disease rules, 430 drug-food rules | Open CSV dataset |
| **AMR Stewardship** | **WHO AWaRe Classification 2025** (`WHO Ref B09489`) | Access / Watch / Reserve categories | WHO public technical reference |

### Frontend Libraries & External Services
| Package / Service | Version | License | Purpose |
|---|---|---|---|
| `react` / `react-dom` | `^18.3.1` | MIT | UI component rendering |
| `vite` / `@vitejs/plugin-react` | `^6.0.6` / `^4.3.4` | MIT | Static frontend build tool |
| `tailwindcss` / `postcss` / `autoprefixer` | `^3.4.17` / `^8.4.49` / `^10.4.20` | MIT | Responsive CSS utilities |
| `lucide-react` | `^0.468.0` | ISC | UI icons |
| `leaflet` | `^1.9.4` | BSD-2-Clause | Interactive map rendering |
| `qrcode` | `^1.5.4` | MIT | Client-side ISO-18004 QR generation |
| `typescript` | `^5.7.2` | Apache-2.0 | Static type checking |
| OpenStreetMap Tiles & Google Fonts | — | ODbL / SIL OFL | Map tiles and Noto Sans Bengali / Plus Jakarta Sans fonts |
| W3C Geolocation, Canvas 2D & Web Speech APIs | — | Web Standards | Browser GPS, local header blur, and speech fallback |

## Local Setup

```bash
npm install
npm run dev      # Local dev server
npm run build    # Production bundle (dist/)
```

## License

MIT License — see [`LICENSE`](./LICENSE).
