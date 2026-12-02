import { AWaReTier, DDIAlert, DDIFlagSeverity, GenericAlternative } from '../types';

export interface CatalogDrugItem {
  id: string;
  brand: string;
  generic: string;
  strength: string;
  manufacturer: string;
  unitMrpBdt: number;
  category: string;
  awareTier: AWaReTier;
  isAntibiotic: boolean;
  localStockStatus: 'In Stock' | 'Low Stock' | 'Out of Stock';
  localStockQty: number;
  defaultDose: {
    morning: number;
    noon: number;
    night: number;
    mealRuleBn: string;
    mealRuleEn: string;
    durationDays: number;
    instructionBn: string;
  };
  genericAlternative?: GenericAlternative;
}

export const BD_DRUG_CATALOG: CatalogDrugItem[] = [
  {
    id: 'cat-maxpro-20',
    brand: 'Maxpro 20mg',
    generic: 'Esomeprazole Magnesium',
    strength: '20 mg',
    manufacturer: 'Renata PLC',
    unitMrpBdt: 7.0,
    category: 'PPI / Gastric',
    awareTier: 'Non-Antibiotic',
    isAntibiotic: false,
    localStockStatus: 'In Stock',
    localStockQty: 220,
    defaultDose: {
      morning: 1,
      noon: 0,
      night: 1,
      mealRuleBn: 'খাওয়ার ৩০ মিনিট আগে',
      mealRuleEn: '30 min before meal',
      durationDays: 14,
      instructionBn: 'গ্যাস্ট্রিকের ক্যাপসুল; সকাল ও রাতের খাবারের ৩০ মিনিট আগে খাবেন।',
    },
    genericAlternative: {
      brandName: 'Esotid 20mg',
      manufacturer: 'Square Pharmaceuticals PLC',
      unitMrpBdt: 4.5,
      dgdaRegNo: 'DGDA-DAR-012-791',
      savingsPercent: 35.7,
    },
  },
  {
    id: 'cat-sergel-20',
    brand: 'Sergel 20mg',
    generic: 'Esomeprazole Magnesium',
    strength: '20 mg',
    manufacturer: 'Healthcare Pharmaceuticals Ltd.',
    unitMrpBdt: 7.0,
    category: 'PPI / Gastric',
    awareTier: 'Non-Antibiotic',
    isAntibiotic: false,
    localStockStatus: 'In Stock',
    localStockQty: 185,
    defaultDose: {
      morning: 1,
      noon: 0,
      night: 1,
      mealRuleBn: 'খাওয়ার ৩০ মিনিট আগে',
      mealRuleEn: '30 min before meal',
      durationDays: 14,
      instructionBn: 'সকাল ও রাতে খাবারের আধা ঘণ্টা আগে সেবন করুন।',
    },
    genericAlternative: {
      brandName: 'Esotid 20mg',
      manufacturer: 'Square Pharmaceuticals PLC',
      unitMrpBdt: 4.5,
      dgdaRegNo: 'DGDA-DAR-012-791',
      savingsPercent: 35.7,
    },
  },
  {
    id: 'cat-seclo-20',
    brand: 'Seclo 20mg',
    generic: 'Omeprazole',
    strength: '20 mg',
    manufacturer: 'Square Pharmaceuticals PLC',
    unitMrpBdt: 6.0,
    category: 'PPI / Gastric',
    awareTier: 'Non-Antibiotic',
    isAntibiotic: false,
    localStockStatus: 'In Stock',
    localStockQty: 310,
    defaultDose: {
      morning: 1,
      noon: 0,
      night: 1,
      mealRuleBn: 'খাওয়ার ৩০ মিনিট আগে',
      mealRuleEn: '30 min before meal',
      durationDays: 14,
      instructionBn: 'খালি পেটে খাবারের আধা ঘণ্টা আগে খাবেন।',
    },
    genericAlternative: {
      brandName: 'Losectil 20mg',
      manufacturer: 'Eskayef Pharmaceuticals Ltd.',
      unitMrpBdt: 4.0,
      dgdaRegNo: 'DGDA-DAR-045-102',
      savingsPercent: 33.3,
    },
  },
  {
    id: 'cat-pantonix-20',
    brand: 'Pantonix 20mg',
    generic: 'Pantoprazole',
    strength: '20 mg',
    manufacturer: 'Incepta Pharmaceuticals Ltd.',
    unitMrpBdt: 7.0,
    category: 'PPI / Gastric',
    awareTier: 'Non-Antibiotic',
    isAntibiotic: false,
    localStockStatus: 'In Stock',
    localStockQty: 190,
    defaultDose: {
      morning: 1,
      noon: 0,
      night: 0,
      mealRuleBn: 'সকালে খালি পেটে',
      mealRuleEn: 'Before breakfast',
      durationDays: 14,
      instructionBn: 'ক্লোপিডোগ্রেলের সাথে নিরাপদ গ্যাস্ট্রিক ওষুধ; সকালে খালি পেটে খাবেন।',
    },
    genericAlternative: {
      brandName: 'Pantid 20mg',
      manufacturer: 'Opsonin Pharma Ltd.',
      unitMrpBdt: 4.5,
      dgdaRegNo: 'DGDA-DAR-082-511',
      savingsPercent: 35.7,
    },
  },
  {
    id: 'cat-napa-500',
    brand: 'Napa 500mg',
    generic: 'Paracetamol',
    strength: '500 mg',
    manufacturer: 'Beximco Pharmaceuticals Ltd.',
    unitMrpBdt: 1.2,
    category: 'Analgesic / Antipyretic',
    awareTier: 'Non-Antibiotic',
    isAntibiotic: false,
    localStockStatus: 'In Stock',
    localStockQty: 500,
    defaultDose: {
      morning: 1,
      noon: 1,
      night: 1,
      mealRuleBn: 'ভরা পেটে (জ্বর বা ব্যথায়)',
      mealRuleEn: 'After meal',
      durationDays: 5,
      instructionBn: 'জ্বর বা শরীর ব্যথা থাকলে ভরা পেটে খাবেন।',
    },
  },
  {
    id: 'cat-ace-plus',
    brand: 'Ace Plus',
    generic: 'Paracetamol + Caffeine',
    strength: '500 mg + 65 mg',
    manufacturer: 'Square Pharmaceuticals PLC',
    unitMrpBdt: 2.5,
    category: 'Analgesic / Antipyretic',
    awareTier: 'Non-Antibiotic',
    isAntibiotic: false,
    localStockStatus: 'In Stock',
    localStockQty: 260,
    defaultDose: {
      morning: 1,
      noon: 0,
      night: 1,
      mealRuleBn: 'ভরা পেটে',
      mealRuleEn: 'After meal',
      durationDays: 5,
      instructionBn: 'মাথা বা শরীর ব্যথায় খাবারের পর খাবেন।',
    },
  },
  {
    id: 'cat-voltalin-50',
    brand: 'Voltalin-D 50mg',
    generic: 'Diclofenac Sodium',
    strength: '50 mg',
    manufacturer: 'Novartis (Bangladesh) Ltd.',
    unitMrpBdt: 5.5,
    category: 'NSAID Painkiller',
    awareTier: 'Non-Antibiotic',
    isAntibiotic: false,
    localStockStatus: 'In Stock',
    localStockQty: 90,
    defaultDose: {
      morning: 1,
      noon: 0,
      night: 1,
      mealRuleBn: 'ভরা পেটে (সকাল ও রাত)',
      mealRuleEn: 'After meal',
      durationDays: 7,
      instructionBn: 'তীব্র ব্যথার ওষুধ; গ্যাস্ট্রিক বা রক্ত পাতলার ওষুধের সাথে সতর্কতা প্রয়োজন।',
    },
    genericAlternative: {
      brandName: 'Clofenac 50mg',
      manufacturer: 'Square Pharmaceuticals PLC',
      unitMrpBdt: 2.2,
      dgdaRegNo: 'DGDA-DAR-012-409',
      savingsPercent: 60.0,
    },
  },
  {
    id: 'cat-clopid-75',
    brand: 'Clopid 75mg',
    generic: 'Clopidogrel Bisulfate',
    strength: '75 mg',
    manufacturer: 'Drug International Ltd.',
    unitMrpBdt: 12.0,
    category: 'Cardiac / Antiplatelet',
    awareTier: 'Non-Antibiotic',
    isAntibiotic: false,
    localStockStatus: 'In Stock',
    localStockQty: 140,
    defaultDose: {
      morning: 0,
      noon: 1,
      night: 0,
      mealRuleBn: 'দুপুরের খাবারের পর',
      mealRuleEn: 'After lunch',
      durationDays: 30,
      instructionBn: 'রক্ত পাতলা রাখার ওষুধ; ডাক্তারের পরামর্শ ছাড়া বন্ধ করবেন না।',
    },
    genericAlternative: {
      brandName: 'Clocard 75mg',
      manufacturer: 'Opsonin Pharma Ltd.',
      unitMrpBdt: 7.5,
      dgdaRegNo: 'DGDA-DAR-082-114',
      savingsPercent: 37.5,
    },
  },
  {
    id: 'cat-azyth-500',
    brand: 'Azyth 500mg',
    generic: 'Azithromycin',
    strength: '500 mg',
    manufacturer: 'Beximco Pharmaceuticals Ltd.',
    unitMrpBdt: 35.0,
    category: 'Antibiotic',
    awareTier: 'Watch',
    isAntibiotic: true,
    localStockStatus: 'In Stock',
    localStockQty: 45,
    defaultDose: {
      morning: 1,
      noon: 0,
      night: 0,
      mealRuleBn: 'সকালের খাবারের ১ ঘণ্টা পর',
      mealRuleEn: '1 hr after breakfast',
      durationDays: 5,
      instructionBn: 'অ্যান্টিবায়োটিক — অবশ্যই টানা ৫ দিন সম্পূর্ণ কোর্স শেষ করবেন।',
    },
    genericAlternative: {
      brandName: 'Azithrocin 500mg',
      manufacturer: 'DGDA-Approved Generic',
      unitMrpBdt: 24.0,
      dgdaRegNo: 'DGDA-DAR-119-028',
      savingsPercent: 31.4,
    },
  },
  {
    id: 'cat-ciprocin-500',
    brand: 'Ciprocin 500mg',
    generic: 'Ciprofloxacin',
    strength: '500 mg',
    manufacturer: 'Square Pharmaceuticals PLC',
    unitMrpBdt: 15.0,
    category: 'Antibiotic',
    awareTier: 'Watch',
    isAntibiotic: true,
    localStockStatus: 'In Stock',
    localStockQty: 110,
    defaultDose: {
      morning: 1,
      noon: 0,
      night: 1,
      mealRuleBn: 'খাবারের পর (১২ ঘণ্টা পরপর)',
      mealRuleEn: 'Every 12 hours',
      durationDays: 7,
      instructionBn: 'WHO Watch অ্যান্টিবায়োটিক — ডাক্তারের প্রেসক্রিপশন ছাড়া বিক্রি নিষিদ্ধ।',
    },
    genericAlternative: {
      brandName: 'Ciprox 500mg',
      manufacturer: 'Opsonin Pharma Ltd.',
      unitMrpBdt: 10.5,
      dgdaRegNo: 'DGDA-DAR-082-319',
      savingsPercent: 30.0,
    },
  },
  {
    id: 'cat-moxacil-500',
    brand: 'Moxacil 500mg',
    generic: 'Amoxicillin',
    strength: '500 mg',
    manufacturer: 'Square Pharmaceuticals PLC',
    unitMrpBdt: 7.5,
    category: 'Antibiotic',
    awareTier: 'Access',
    isAntibiotic: true,
    localStockStatus: 'In Stock',
    localStockQty: 160,
    defaultDose: {
      morning: 1,
      noon: 1,
      night: 1,
      mealRuleBn: 'প্রতি ৮ ঘণ্টা পরপর',
      mealRuleEn: 'Every 8 hours',
      durationDays: 7,
      instructionBn: 'WHO Access অ্যান্টিবায়োটিক — ৭ দিনের সম্পূর্ণ কোর্স শেষ করুন।',
    },
  },
  {
    id: 'cat-cef3-200',
    brand: 'Cef-3 200mg',
    generic: 'Cefixime',
    strength: '200 mg',
    manufacturer: 'Square Pharmaceuticals PLC',
    unitMrpBdt: 35.0,
    category: 'Antibiotic',
    awareTier: 'Watch',
    isAntibiotic: true,
    localStockStatus: 'In Stock',
    localStockQty: 75,
    defaultDose: {
      morning: 1,
      noon: 0,
      night: 1,
      mealRuleBn: 'খাবারের পর',
      mealRuleEn: 'After meal',
      durationDays: 7,
      instructionBn: 'WHO Watch অ্যান্টিবায়োটিক — পূর্ণ কোর্স শেষ না করলে রেজিস্ট্যান্স তৈরি হয়।',
    },
    genericAlternative: {
      brandName: 'Fixal 200mg',
      manufacturer: 'Opsonin Pharma Ltd.',
      unitMrpBdt: 25.0,
      dgdaRegNo: 'DGDA-DAR-082-883',
      savingsPercent: 28.6,
    },
  },
  {
    id: 'cat-fexo-120',
    brand: 'Fexo 120mg',
    generic: 'Fexofenadine HCl',
    strength: '120 mg',
    manufacturer: 'Square Pharmaceuticals PLC',
    unitMrpBdt: 9.0,
    category: 'Antihistamine / Allergy',
    awareTier: 'Non-Antibiotic',
    isAntibiotic: false,
    localStockStatus: 'In Stock',
    localStockQty: 240,
    defaultDose: {
      morning: 0,
      noon: 0,
      night: 1,
      mealRuleBn: 'রাতে খাবারের পর',
      mealRuleEn: 'At night after meal',
      durationDays: 10,
      instructionBn: 'অ্যালার্জি ও সর্দির জন্য রাতে ১টি করে খাবেন।',
    },
    genericAlternative: {
      brandName: 'Fenadin 120mg',
      manufacturer: 'Renata PLC',
      unitMrpBdt: 6.5,
      dgdaRegNo: 'DGDA-DAR-034-210',
      savingsPercent: 27.8,
    },
  },
  {
    id: 'cat-monas-10',
    brand: 'Monas 10mg',
    generic: 'Montelukast',
    strength: '10 mg',
    manufacturer: 'ACME Laboratories Ltd.',
    unitMrpBdt: 17.5,
    category: 'Respiratory / Asthma',
    awareTier: 'Non-Antibiotic',
    isAntibiotic: false,
    localStockStatus: 'In Stock',
    localStockQty: 130,
    defaultDose: {
      morning: 0,
      noon: 0,
      night: 1,
      mealRuleBn: 'প্রতিদিন রাতে ঘুমানোর আগে',
      mealRuleEn: 'Once nightly',
      durationDays: 30,
      instructionBn: 'শ্বাসকষ্ট বা অ্যালার্জিক কাশি নিয়ন্ত্রণে প্রতিদিন রাতে ১টি খাবেন।',
    },
    genericAlternative: {
      brandName: 'Montair 10mg',
      manufacturer: 'Incepta Pharmaceuticals Ltd.',
      unitMrpBdt: 14.0,
      dgdaRegNo: 'DGDA-DAR-091-612',
      savingsPercent: 20.0,
    },
  },
  {
    id: 'cat-motigut-10',
    brand: 'Motigut 10mg',
    generic: 'Domperidone',
    strength: '10 mg',
    manufacturer: 'Incepta Pharmaceuticals Ltd.',
    unitMrpBdt: 3.5,
    category: 'Gastrokinetic / Anti-emetic',
    awareTier: 'Non-Antibiotic',
    isAntibiotic: false,
    localStockStatus: 'In Stock',
    localStockQty: 200,
    defaultDose: {
      morning: 1,
      noon: 1,
      night: 1,
      mealRuleBn: 'খাওয়ার ১৫–৩০ মিনিট আগে',
      mealRuleEn: '15-30 min before meal',
      durationDays: 7,
      instructionBn: 'বমি ভাব ও পেট ফাঁপার জন্য খাবারের আগে সেবন করুন।',
    },
  },
  {
    id: 'cat-comet-500',
    brand: 'Comet 500mg',
    generic: 'Metformin HCl',
    strength: '500 mg',
    manufacturer: 'Square Pharmaceuticals PLC',
    unitMrpBdt: 2.5,
    category: 'Diabetes',
    awareTier: 'Non-Antibiotic',
    isAntibiotic: false,
    localStockStatus: 'In Stock',
    localStockQty: 350,
    defaultDose: {
      morning: 1,
      noon: 0,
      night: 1,
      mealRuleBn: 'খাবারের সাথে বা ঠিক পরে',
      mealRuleEn: 'With meal',
      durationDays: 30,
      instructionBn: 'ডায়াবেটিস নিয়ন্ত্রণে সকাল ও রাতের খাবারের পর খাবেন।',
    },
  },
  {
    id: 'cat-mixtard',
    brand: 'Mixtard 30/70 FlexPen',
    generic: 'Human Insulin (Soluble 30% + Isophane 70%)',
    strength: '100 IU/ml',
    manufacturer: 'Novo Nordisk (Transcom)',
    unitMrpBdt: 685.0,
    category: 'Diabetes / Emergency Cold-Chain',
    awareTier: 'Non-Antibiotic',
    isAntibiotic: false,
    localStockStatus: 'Out of Stock',
    localStockQty: 0,
    defaultDose: {
      morning: 1,
      noon: 0,
      night: 1,
      mealRuleBn: 'খাওয়ার ৩০ মিনিট আগে (চামড়ার নিচে)',
      mealRuleEn: '30 min pre-meal SC',
      durationDays: 30,
      instructionBn: 'স্টক আউট হলে লাইভ ম্যাপ থেকে নিকটস্থ ফার্মেসিতে রিজার্ভ করুন।',
    },
  },
  {
    id: 'cat-saline-iv',
    brand: 'Solo 0.9% IV Saline 1000ml',
    generic: 'Sodium Chloride 0.9% IV Infusion',
    strength: '1000 ml',
    manufacturer: 'Beximco / Libra Infusions',
    unitMrpBdt: 112.0,
    category: 'Dengue / Emergency IV Fluid',
    awareTier: 'Non-Antibiotic',
    isAntibiotic: false,
    localStockStatus: 'Low Stock',
    localStockQty: 1,
    defaultDose: {
      morning: 1,
      noon: 0,
      night: 1,
      mealRuleBn: 'ডাক্তারের নির্দেশমতো শিরা-পথে',
      mealRuleEn: 'IV as directed',
      durationDays: 2,
      instructionBn: 'ডেঙ্গু জ্বরে রক্তচাপ ও প্লেটলেট পর্যবেক্ষণে রাখুন।',
    },
  },
];

interface DeterministicDDIRule {
  id: string;
  ddinterCode: string;
  severity: DDIFlagSeverity;
  matchGenerics: [string, string];
  mechanism: string;
  pharmacistAction: string;
}

const DETERMINISTIC_DDI_RULES: DeterministicDDIRule[] = [
  {
    id: 'rule-clopid-diclo',
    ddinterCode: 'DDInter-2.0 #DDI-04128',
    severity: 'Serious',
    matchGenerics: ['Clopidogrel', 'Diclofenac'],
    mechanism:
      'Additive antiplatelet inhibition + NSAID gastric prostaglandin suppression multiplies risk of upper GI bleeding.',
    pharmacistAction:
      'HOLD Diclofenac dispense; consult prescriber or switch analgesia to Paracetamol (Napa 500mg).',
  },
  {
    id: 'rule-clopid-eso',
    ddinterCode: 'DDInter-2.0 #DDI-08914',
    severity: 'Moderate',
    matchGenerics: ['Clopidogrel', 'Esomeprazole'],
    mechanism:
      'CYP2C19 competitive inhibition can blunt bioactivation of Clopidogrel prodrug to its active metabolite.',
    pharmacistAction:
      'Advise Pantoprazole (Pantonix / Pantid 20mg) as safer CYP2C19-sparing alternative or separate dosing by 12h.',
  },
  {
    id: 'rule-clopid-omep',
    ddinterCode: 'DDInter-2.0 #DDI-08911',
    severity: 'Serious',
    matchGenerics: ['Clopidogrel', 'Omeprazole'],
    mechanism:
      'Strong CYP2C19 inhibition significantly lowers Clopidogrel antiplatelet efficacy, increasing thrombotic risk.',
    pharmacistAction:
      'Avoid Omeprazole co-administration; consult prescriber to substitute Pantoprazole (Pantonix 20mg).',
  },
  {
    id: 'rule-azyth-domp',
    ddinterCode: 'DDInter-2.0 #DDI-12405',
    severity: 'Serious',
    matchGenerics: ['Azithromycin', 'Domperidone'],
    mechanism:
      'Additive QT-interval prolongation raises risk of ventricular arrhythmia (Torsades de Pointes).',
    pharmacistAction:
      'Avoid co-dispensing Domperidone with macrolides; confirm alternative antiemetic with prescriber.',
  },
  {
    id: 'rule-cipro-domp',
    ddinterCode: 'DDInter-2.0 #DDI-13019',
    severity: 'Moderate',
    matchGenerics: ['Ciprofloxacin', 'Domperidone'],
    mechanism:
      'Fluoroquinolone + Domperidone causes additive QT prolongation risk in cardiac-risk patients.',
    pharmacistAction:
      'Monitor cardiac history / avoid unnecessary Domperidone during Ciprofloxacin course.',
  },
  {
    id: 'rule-para-dup',
    ddinterCode: 'DDInter-2.0 #DUP-00412',
    severity: 'Moderate',
    matchGenerics: ['Paracetamol', 'Paracetamol + Caffeine'],
    mechanism:
      'Therapeutic duplication: both items contain 500 mg Paracetamol, risking cumulative hepatotoxicity (>4g/day).',
    pharmacistAction:
      'Confirm whether patient should take only one Paracetamol product rather than both simultaneously.',
  },
];

export function evaluateDeterministicDDIs(generics: string[]): DDIAlert[] {
  const alerts: DDIAlert[] = [];
  const lowerList = generics.map((g) => g.toLowerCase());

  for (const rule of DETERMINISTIC_DDI_RULES) {
    const [a, b] = rule.matchGenerics;
    const idxA = lowerList.findIndex((g) => g.includes(a.toLowerCase()));
    const idxB = lowerList.findIndex((g, idx) => idx !== idxA && g.includes(b.toLowerCase()));
    if (idxA !== -1 && idxB !== -1) {
      alerts.push({
        id: rule.id,
        ddinterCode: rule.ddinterCode,
        severity: rule.severity,
        drugA: generics[idxA],
        drugB: generics[idxB],
        mechanism: rule.mechanism,
        pharmacistAction: rule.pharmacistAction,
        sourceLabel: 'DDInter 2.0 Deterministic Rule Engine',
      });
    }
  }
  return alerts;
}
