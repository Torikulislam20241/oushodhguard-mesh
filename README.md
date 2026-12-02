# OushodhGuard Mesh

**AI Prescription Safety, Live Pharmacy Stock & Emergency Blood Router**

> **Competition:** AETHERMIND 2026 (BRAC University Computer Club × Machine Learning Bangladesh × ACI AI Lab)  
> **Track:** Medical and Healthcare (Section 2.2 — Disconnected Pharmacies & Emergency Supply)  
> **Live Static Prototype:** https://oushodhguard-mesh.vercel.app  
> **Team:** **Nural Nexus** (`AM26-0145`) — International University of Business Agriculture & Technology (IUBAT), Dept. of CSE  
> **Team Members:** Torikul Islam Naeem (`@Torikulislam20241`, Team Leader), Nazmul Huda, Md Marajus Salehin Anim  
> **UN SDG Target:** Primary **SDG 3.8** (Safe, effective, quality & affordable essential medicines) • Secondary **SDG 3.d** (AMR early warning & health-risk reduction)

---

## Round 1 Scope & Compliance Notice (Pre-Dec 11 Freeze)

Per **AETHERMIND 2026 Official Rulebook Section 5.1**, this repository strictly contains **ONLY the Round 1 Static Frontend UI Prototype (React + Vite + Tailwind CSS + local mock JSON fixtures) and documentation** prior to **December 11, 2026 at 12:00 PM BST**.

- **Zero backend servers**, **zero database schemas**, **zero live API integrations/keys**, and **zero trained AI/ML model scripts** are included in Round 1.
- All backend FastAPI services, PostgreSQL/PostGIS schemas, YOLO/TrOCR/MedGemma inference pipelines, and DDInter 2.0 / WHO AWaRe / MedEx ingestion will be committed exclusively during the unlocked **10-Day Build Sprint (December 11–20, 2026)** across daily individual member commits.

---

## Clinical & Regulatory Disclaimer

> **IMPORTANT:** OushodhGuard Mesh is a **pharmacist clinical decision-support and patient adherence workflow** aligned with DGDA Model Pharmacy standards. **It is NOT a certified medical device** and does not replace licensed physician diagnosis or registered pharmacist judgment. All low-confidence OCR outputs (`<0.80`) enforce mandatory dispenser visual verification against the original prescription crop before dispensing.

---

## Problem Statement (Bangladesh Healthcare Crisis)

- **97.1%** of prescriptions across Bangladesh remain handwritten, with primary-care consults often lasting under 1–3 minutes.
- **60.4%** of audited Dhaka hospital prescriptions contain potential **Drug-Drug Interactions (pDDIs)** (`9.65%` serious, `63.40%` moderate).
- **66.06%** of audited outpatient prescriptions contain antibiotics (vs. WHO's `26.8%` ceiling), only **0.1%** specify generic names, and **~125,000** lives are lost annually to antimicrobial resistance (AMR; Nov 2026 Health Ministry statement, alongside IHME/One Health Trust burden modeling).
- **৳20,000 statutory fine** applies under the **Drugs and Cosmetics Act, 2023 (Act No. 29)** for dispensing medicines/antibiotics without a registered physician's prescription, yet **227,375 DGDA-licensed neighborhood pharmacies** lack lightweight AI tools to comply or share emergency inventory.
- **41%** of district blood centers face shortages (volunteer donors meet ~31–32% of demand), while disconnected pharmacies lose urgent insulin, dengue IV saline, and cardiac medication sales.

---

## Implemented Round 1 Static Prototype (4 Clickable Screens)

1. **Screen 1 — Rx Scanner & On-Device PII Privacy Shield**
   - Sample Bangladeshi handwritten Rx scenarios + client-side photo preview (`FileReader`).
   - Interactive **On-Device PII Blur** toggle masking patient name, phone number, and physician identifiers prior to server inference (**Bangladesh Personal Data Protection Act, 2026 — Sections 5, 9, and 13**), paired with a non-pre-ticked explicit verbal consent toggle & verifiable audit log.
   - Interactive **YOLO Line Cropper** bounding boxes + **Confidence Gate (`<0.80`)** routing messy lines to **MedGemma 1.5 4B Fallback** top-3 candidate pills for mandatory 1-tap dispenser confirmation.
2. **Screen 2 — Zero-Hallucination Clinical Safety, AMR & Generic Parity**
   - Deterministic **DDInter 2.0** interaction flags (`Serious` / `Moderate` with pharmacological mechanism and pharmacist management action).
   - **WHO AWaRe 2025** (`Access` / `Watch` / `Reserve`) stewardship badges + **Drugs and Cosmetics Act, 2023 (`৳20,000` penalty)** non-Rx antibiotic compliance block with **1-tap `৳99` Tele-GP** escalation modal.
   - **MedEx BD** DGDA-approved bioequivalent generic price-parity calculator showing live Taka (`৳`) and percentage savings.
3. **Screen 3 — Bangla Patient Adherence & Voice Dosage Card**
   - Visual **`সকাল – দুপুর – রাত`** pill schedule with meal-timing instructions (`খাওয়ার আগে / পরে`).
   - Interactive **Bangla Voice Playback** (`bn-BD` Web Speech synthesis with simulated waveform fallback) + **Day-3 / Day-5** course-completion reminders (combating Bangladesh's `48.2%` non-completion rate).
   - **WhatsApp Card** & **Printable Thermal QR Slip** preview modals.
4. **Screen 4 — Hyperlocal Live Pharmacy Stock (2–5 km) & Urgent Blood SOS Router**
   - Interactive Dhaka neighborhood geospatial mesh linking nearby pharmacies within 2–5 km for critical stockouts (`Mixtard 30/70 Insulin`, `IV Normal Saline 0.9%`, `Adrenaline Inj`) with **30-minute hold & runner dispatch** (`4%` hyperlocal commission model).
   - **Urgent Blood SOS Bridge** broadcasting packed RBC / platelet requests to nearby blood banks and verified donors alongside the mandatory **Safe Blood Transfusion Act, 2002** 5-test TTI screening checklist (`HIV 1&2`, `HBsAg`, `HCV`, `Syphilis`, `Malaria`).

---

## Planned 4-Stage Non-Wrapper Hybrid AI Architecture (Dec 11–20 Sprint)

```text
[1. Edge PWA Capture]
   On-Device Canvas PII Blur (BD PDPA 2026) ──▶ YOLO Rx Line Cropper (CC BY 4.0)
                                                        │
                                                        ▼
[2. Confidence-Gated Hybrid OCR]
   Fine-Tuned TrOCR (RxHandBD + BD 78-Class) + MedEx BD Levenshtein/Phonetic Match (21,712 brands)
      ├── Confidence >= 0.80 (~80% lines) ──▶ Local Fast Path (~৳0.05/scan, <2.5s)
      └── Confidence <  0.80 (~20% lines) ──▶ MedGemma 1.5 4B (HAI-DEF) + Mandatory Dispenser Tap
                                                        │
                                                        ▼
[3. Zero-Hallucination Deterministic Clinical Engine (<50 ms)]
   DDInter 2.0 Graph (302,516 DDIs) + WHO AWaRe 2025 + Drugs Act 2023 Gate + MedEx Generic Parity
                                                        │
                                                        ▼
[4. Patient Adherence & Hyperlocal Supply Mesh]
   Bangla Voice + সকাল–দুপুর–রাত QR Card   |   PostGIS 2–5 km Stock Reserve + Blood SOS (5-Test Gate)
```

---

## Mandatory AI, Model, Dataset & Third-Party Disclosure Table (Section 7.2)

### 1. AI Coding Assistants Used (Round 1)
| Tool / Assistant | Purpose in Round 1 |
|---|---|
| **Google Gemini / Antigravity Agent** | Assisted with Round 1 static React/TypeScript UI prototyping, mock JSON fixture structuring, and documentation formatting (zero backend/ML code generated). |

### 2. Planned Open-Weight AI Models & Clinical Datasets (For Dec 11–20 Build Sprint)
| Component | Model / Dataset / Resource | Scale & Scope | License & Attribution / Caveat |
|---|---|---|---|
| **Handwritten Rx Line Detection** | BD Mixed Bangla-English Prescription Dataset (`Mendeley Data k62rfd23kz`, Mar 2026) + YOLO Detector | 200 de-identified Bangla/English/mixed prescriptions with YOLO bounding boxes | **CC BY 4.0** (free for research/education with attribution) |
| **Handwritten Medicine OCR** | `RxHandBD` (`Zenodo 18478741`) + `Doctor's Handwritten Prescription BD` (`Mendeley zjjtptvn6f` / Kaggle) + Fine-tuned **TrOCR** | 5,578 word images (1,559 unique terms) + 4,680 word images across 78 BD brands | Research/educational license; declared for hackathon benchmarking |
| **Low-Confidence VLM Fallback** | **MedGemma 1.5 4B** (Google DeepMind, Jan 2026) | Open-weight 4B multimodal model invoked strictly on `<0.80` OCR confidence lines | Governed by **HAI-DEF Terms of Use** (NOT Apache 2.0); NOT a certified medical device |
| **Bangladesh Drug Master Catalog** | MedEx Bangladesh Medicine Dataset (`Kaggle` / `nbakh16/pharma-market-analysis-bd`) | 21,712 active brands, 1,711 generics, 232–245 manufacturers, unit MRP in BDT | Educational/research snapshot; live DGDA Allopathic Drug Database sync planned for production |
| **Deterministic Interaction Engine** | **DDInter 2.0** (`ddinter2.scbdd.com`, *Nucleic Acids Research* 2025) | 302,516 DDIs across 2,290 drugs, 3,300 drug-disease interactions, 430 drug-food mechanisms | Open CSV download by ATC; zero external LLM calls |
| **Antibiotic Stewardship Registry** | **WHO AWaRe Classification 2025** (`WHO Ref B09489`, Sep 2025) | Official Access / Watch / Reserve classification linked to 2030 ≥70% Access target | Official WHO public technical document |
| **Bangla Audio Accessibility** | Browser Web Speech API (`bn-BD`) / Planned Bangla TTS | Spoken patient dosage card (`সকাল–দুপুর–রাত`) | Standard Web API in Round 1 prototype |

### 3. Frontend Open-Source Libraries (Round 1 Repository)
| Library | Version | License | Purpose |
|---|---|---|---|
| `react` / `react-dom` | `^18.3.1` | MIT | Static single-page UI components |
| `vite` / `@vitejs/plugin-react` | `^6.0.6` / `^4.3.4` | MIT | Frontend bundler (static build only) |
| `tailwindcss` / `postcss` / `autoprefixer` | `^3.4.17` | MIT | Clinical responsive styling |
| `lucide-react` | `^0.468.0` | ISC | Medical & navigation iconography |
| `leaflet` | `^1.9.4` | BSD-2-Clause | Interactive OpenStreetMap geospatial pharmacy & GPS map UI |
| `qrcode` | `^1.5.4` | MIT | Client-side ISO-18004 scannable QR dosage slip generation |
| `typescript` | `^5.7.2` | Apache-2.0 | Static type safety |

---

## 10-Day Build Sprint Roadmap (Dec 11–20, 2026 — Unlocked After Top-40 Confirmation)

- **Days 1–2 (Dec 11–12):** FastAPI + PostgreSQL/PostGIS backend; ingest MedEx BD, DDInter 2.0, WHO AWaRe 2025; seed 50 Dhaka/district pharmacies.
- **Days 3–4 (Dec 13–14):** Fine-tune YOLO line cropper + TrOCR recognizer + MedEx Levenshtein/phonetic fuzzy resolver (`/scan-rx` endpoint).
- **Days 5–6 (Dec 15–16):** Connect `<0.80` confidence-gated MedGemma 1.5 4B fallback + mandatory dispenser confirm + BD PDPA 2026 consent log + generic MRP parity.
- **Days 7–8 (Dec 17–18):** Bangla Audio TTS dosage generator + Live PostGIS 2–5 km stock reserve & Urgent Blood SOS 5-test TTI gate.
- **Days 9–10 (Dec 19–20):** Reproducible evaluation suite (raw vs. MedEx-corrected WER/CER, 100-Rx deterministic DDI/AWaRe recall, p95 latency, offline PWA cache check) & Demo Day physical paper Rx rehearsal.

---

## Local Setup (Round 1 Static Mockup)

```bash
npm install
npm run dev
```

To create a production static bundle:

```bash
npm run build
```

---

## License

Released under the **MIT License** — see [`LICENSE`](./LICENSE). Team Nural Nexus retains 100% ownership of product IP per AETHERMIND 2026 Section 7.1.
