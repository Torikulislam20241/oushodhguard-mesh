export type ScreenId = 'scanner' | 'safety' | 'dosage' | 'mesh';

export type AWaReTier = 'Access' | 'Watch' | 'Reserve' | 'Non-Antibiotic';

export type DDIFlagSeverity = 'Serious' | 'Moderate' | 'Minor';

export interface GenericAlternative {
  brandName: string;
  manufacturer: string;
  unitMrpBdt: number;
  dgdaRegNo: string;
  savingsPercent: number;
}

export interface DecodedMedicineLine {
  id: string;
  lineNumber: number;
  bbox: { top: number; left: number; width: number; height: number };
  handwrittenHint: string;
  rawTrOcrText: string;
  resolvedBrand: string;
  genericName: string;
  strength: string;
  manufacturer: string;
  unitMrpBdt: number;
  quantityUnits: number;
  confidence: number;
  enginePath: 'TrOCR + MedEx Fuzzy' | 'MedGemma 1.5 4B Fallback';
  topCandidates?: Array<{
    brand: string;
    generic: string;
    manufacturer: string;
    unitMrpBdt: number;
    score: number;
  }>;
  awareTier: AWaReTier;
  isAntibiotic: boolean;
  localStockStatus: 'In Stock' | 'Low Stock' | 'Out of Stock';
  localStockQty: number;
  genericAlternative?: GenericAlternative;
  dosage: {
    morning: number;
    noon: number;
    night: number;
    mealRuleBn: string;
    mealRuleEn: string;
    durationDays: number;
    instructionBn: string;
  };
}

export interface DDIAlert {
  id: string;
  ddinterCode: string;
  severity: DDIFlagSeverity;
  drugA: string;
  drugB: string;
  mechanism: string;
  pharmacistAction: string;
  sourceLabel: string;
}

export interface PrescriptionScenario {
  id: string;
  label: string;
  badge: string;
  hasValidRx: boolean;
  scanLatencyMs: number;
  hospitalName: string;
  doctorName: string;
  bmdcReg: string;
  patientName: string;
  patientPhone: string;
  patientAgeSex: string;
  rxDate: string;
  diagnosisHint: string;
  lines: DecodedMedicineLine[];
  ddiAlerts: DDIAlert[];
  banglaAudioScript: string;
}

export interface PharmacyStockNode {
  id: string;
  name: string;
  area: string;
  lat: number;
  lng: number;
  distanceKm: number;
  etaMinutes: number;
  dgdaLicense: string;
  isModelPharmacy: boolean;
  openHours: string;
  phoneMask: string;
  mapX: number;
  mapY: number;
  inventory: Record<
    string,
    {
      brand: string;
      generic: string;
      qty: number;
      unit: string;
      priceBdt: number;
      shortExpiryAlert?: string;
    }
  >;
}

export interface BloodBankNode {
  id: string;
  name: string;
  type: 'Licensed Blood Bank' | 'Hospital Transfusion Unit' | 'Verified Donor Cluster';
  area: string;
  lat: number;
  lng: number;
  distanceKm: number;
  responseEtaMin: number;
  mapX: number;
  mapY: number;
  availableComponents: Record<string, number>;
  lastScreenedAt: string;
}

export interface ConsentAuditEntry {
  id: string;
  timestamp: string;
  action: string;
  pdpaClause: string;
  piiBlurred: boolean;
  operator: string;
}
