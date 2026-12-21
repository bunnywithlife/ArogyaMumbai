/* ============================================================
   ArogyaRail Mumbai — Comprehensive Mumbai Hospital, Rail,
   Procedure, Doctor & Government Scheme Dataset
   (Coordinates are approximate real-world Mumbai lat/lng)
   ============================================================ */

const RAIL_LINES = {
  WR: { code: 'WR', name: 'Western Line', color: '#c83232' },
  CR: { code: 'CR', name: 'Central Line', color: '#1e5aa8' },
  HR: { code: 'HR', name: 'Harbour Line', color: '#b4730a' },
  TH: { code: 'TH', name: 'Trans-Harbour', color: '#167a69' }
};

const STATIONS = [
  // Western Line
  { id: 'CCG', name: 'Churchgate', line: 'WR', lines: ['WR'], lat: 18.9322, lng: 72.8264 },
  { id: 'CYR', name: 'Charni Road', line: 'WR', lines: ['WR'], lat: 18.9516, lng: 72.8185 },
  { id: 'GTR', name: 'Grant Road', line: 'WR', lines: ['WR'], lat: 18.9632, lng: 72.8161 },
  { id: 'MMCT', name: 'Mumbai Central', line: 'WR', lines: ['WR'], lat: 18.9690, lng: 72.8194 },
  { id: 'PL', name: 'Lower Parel', line: 'WR', lines: ['WR'], lat: 18.9953, lng: 72.8300 },
  { id: 'PBHD', name: 'Prabhadevi', line: 'WR', lines: ['WR'], lat: 19.0074, lng: 72.8358 },
  { id: 'DR', name: 'Dadar', line: 'WR', lines: ['WR', 'CR'], lat: 19.0178, lng: 72.8432 },
  { id: 'MM', name: 'Mahim Jn', line: 'WR', lines: ['WR', 'HR'], lat: 19.0410, lng: 72.8466 },
  { id: 'BA', name: 'Bandra', line: 'WR', lines: ['WR', 'HR'], lat: 19.0544, lng: 72.8402 },
  { id: 'STC', name: 'Santacruz', line: 'WR', lines: ['WR'], lat: 19.0818, lng: 72.8415 },
  { id: 'VLP', name: 'Vile Parle', line: 'WR', lines: ['WR'], lat: 19.0996, lng: 72.8439 },
  { id: 'ADH', name: 'Andheri', line: 'WR', lines: ['WR', 'HR'], lat: 19.1197, lng: 72.8464 },
  { id: 'GMN', name: 'Goregaon', line: 'WR', lines: ['WR'], lat: 19.1648, lng: 72.8493 },
  { id: 'MDD', name: 'Malad', line: 'WR', lines: ['WR'], lat: 19.1870, lng: 72.8484 },
  { id: 'KILE', name: 'Kandivali', line: 'WR', lines: ['WR'], lat: 19.2041, lng: 72.8518 },
  { id: 'BVI', name: 'Borivali', line: 'WR', lines: ['WR'], lat: 19.2290, lng: 72.8573 },

  // Central Line
  { id: 'CSMT', name: 'CSMT', line: 'CR', lines: ['CR', 'HR'], lat: 18.9398, lng: 72.8355 },
  { id: 'BY', name: 'Byculla', line: 'CR', lines: ['CR'], lat: 18.9750, lng: 72.8330 },
  { id: 'PR', name: 'Parel', line: 'CR', lines: ['CR'], lat: 19.0095, lng: 72.8376 },
  { id: 'MTN', name: 'Matunga', line: 'CR', lines: ['CR'], lat: 19.0273, lng: 72.8504 },
  { id: 'SIN', name: 'Sion', line: 'CR', lines: ['CR'], lat: 19.0465, lng: 72.8632 },
  { id: 'CLA', name: 'Kurla', line: 'CR', lines: ['CR', 'HR'], lat: 19.0658, lng: 72.8794 },
  { id: 'GC', name: 'Ghatkopar', line: 'CR', lines: ['CR'], lat: 19.0860, lng: 72.9082 },
  { id: 'VK', name: 'Vikhroli', line: 'CR', lines: ['CR'], lat: 19.1112, lng: 72.9277 },
  { id: 'MLND', name: 'Mulund', line: 'CR', lines: ['CR'], lat: 19.1726, lng: 72.9565 },
  { id: 'TNA', name: 'Thane', line: 'CR', lines: ['CR', 'TH'], lat: 19.1860, lng: 72.9759 },

  // Harbour / Trans-Harbour Line
  { id: 'VDLR', name: 'Wadala Road', line: 'HR', lines: ['HR'], lat: 19.0176, lng: 72.8588 },
  { id: 'CMBR', name: 'Chembur', line: 'HR', lines: ['HR'], lat: 19.0623, lng: 72.9006 },
  { id: 'MNKD', name: 'Mankhurd', line: 'HR', lines: ['HR'], lat: 19.0486, lng: 72.9317 },
  { id: 'VSH', name: 'Vashi', line: 'HR', lines: ['HR', 'TH'], lat: 19.0630, lng: 72.9990 },
  { id: 'BEPR', name: 'Belapur CBD', line: 'HR', lines: ['HR', 'TH'], lat: 19.0190, lng: 73.0398 }
];

const RAIL_POLYLINE_IDS = {
  WR: ['CCG', 'CYR', 'GTR', 'MMCT', 'PL', 'PBHD', 'DR', 'MM', 'BA', 'STC', 'VLP', 'ADH', 'GMN', 'MDD', 'KILE', 'BVI'],
  CR: ['CSMT', 'BY', 'PR', 'DR', 'MTN', 'SIN', 'CLA', 'GC', 'VK', 'MLND', 'TNA'],
  HR: ['CSMT', 'VDLR', 'CLA', 'CMBR', 'MNKD', 'VSH', 'BEPR'],
  TH: ['TNA', 'VSH']
};

const PROCEDURES = [
  { id: 'gen-opd', name: 'General OPD / Fever Consultation', category: 'Consultation', keywords: 'fever cough cold viral doctor physician opd checkup general', govtRange: [10, 20], trustRange: [300, 700], privateRange: [800, 1800], schemeCovered: false },
  { id: 'cardio-eval', name: 'Cardiology Consult + ECG & Echo', category: 'Cardiac', keywords: 'heart chest pain cardiology ecg echo bp hypertension cardiologist', govtRange: [20, 250], trustRange: [1800, 3500], privateRange: [3200, 6500], schemeCovered: true },
  { id: 'angioplasty', name: 'Angioplasty (PTCA + Stent)', category: 'Cardiac', keywords: 'heart block stent angioplasty ptca coronary surgery cardiac', govtRange: [25000, 65000], trustRange: [110000, 190000], privateRange: [180000, 340000], schemeCovered: true },
  { id: 'cataract', name: 'Cataract Surgery (Phaco + IOL)', category: 'Ophthalmology', keywords: 'eye cataract vision motiyabind lens phaco ophthalmology', govtRange: [0, 3500], trustRange: [16000, 32000], privateRange: [28000, 65000], schemeCovered: true },
  { id: 'mri-brain', name: 'MRI Brain (Plain)', category: 'Diagnostics', keywords: 'mri brain scan head migraine stroke radiology imaging', govtRange: [1800, 3000], trustRange: [4500, 7200], privateRange: [6500, 11500], schemeCovered: true },
  { id: 'ct-chest', name: 'CT Scan Chest / HRCT', category: 'Diagnostics', keywords: 'ct scan hrct chest lungs cough tb radiology imaging', govtRange: [1000, 1800], trustRange: [2800, 4800], privateRange: [4200, 7800], schemeCovered: true },
  { id: 'fever-panel', name: 'Dengue, Malaria & CBC Panel', category: 'Pathology', keywords: 'dengue malaria cbc blood test platelet fever lab pathology', govtRange: [0, 250], trustRange: [650, 1100], privateRange: [1200, 2200], schemeCovered: false },
  { id: 'dialysis', name: 'Hemodialysis Session (CKD)', category: 'Nephrology', keywords: 'dialysis kidney ckd renal creatinine nephrology', govtRange: [0, 500], trustRange: [1400, 2400], privateRange: [2200, 4200], schemeCovered: true },
  { id: 'knee-tkr', name: 'Total Knee Replacement (TKR)', category: 'Orthopedics', keywords: 'knee joint replacement ortho arthritis bone tkr surgery', govtRange: [40000, 80000], trustRange: [145000, 230000], privateRange: [220000, 390000], schemeCovered: true },
  { id: 'maternity', name: 'Normal Delivery Package', category: 'Maternity', keywords: 'delivery pregnancy maternity normal gynecologist baby obgyn', govtRange: [0, 1500], trustRange: [28000, 52000], privateRange: [55000, 125000], schemeCovered: true },
  { id: 'c-section', name: 'Caesarean Delivery (C-Section)', category: 'Maternity', keywords: 'c-section caesarean pregnancy delivery gynecology maternity', govtRange: [0, 3000], trustRange: [48000, 85000], privateRange: [95000, 195000], schemeCovered: true },
  { id: 'oncology', name: 'Oncology Consult / Chemo Planning', category: 'Oncology', keywords: 'cancer tumor chemo chemotherapy oncology biopsy', govtRange: [20, 500], trustRange: [1500, 3500], privateRange: [3000, 8500], schemeCovered: true },
  { id: 'pediatric', name: 'Pediatrician & Vaccination OPD', category: 'Pediatrics', keywords: 'child baby kids vaccine pediatrician fever immunization', govtRange: [10, 100], trustRange: [450, 900], privateRange: [900, 1800], schemeCovered: true },
  { id: 'diabetes', name: 'Diabetes Consult + HbA1c Panel', category: 'Endocrinology', keywords: 'diabetes sugar hba1c insulin thyroid endocrinology', govtRange: [20, 200], trustRange: [900, 1700], privateRange: [1600, 3200], schemeCovered: false },
  { id: 'derma', name: 'Dermatology / Skin Allergy OPD', category: 'Dermatology', keywords: 'skin rash allergy eczema acne dermatologist hair', govtRange: [10, 50], trustRange: [500, 950], privateRange: [1000, 2200], schemeCovered: false },
  { id: 'ent', name: 'ENT / Sinus & Hearing Check', category: 'ENT', keywords: 'ear nose throat ent sinus tonsil hearing vertigo', govtRange: [10, 80], trustRange: [500, 1000], privateRange: [1100, 2400], schemeCovered: false },
  { id: 'dental-rct', name: 'Dental Root Canal (RCT)', category: 'Dental', keywords: 'tooth teeth dental root canal rct pain dentist', govtRange: [150, 600], trustRange: [2500, 4800], privateRange: [4500, 9500], schemeCovered: false },
  { id: 'mental-health', name: 'Psychiatry / Mental Health OPD', category: 'Psychiatry', keywords: 'anxiety depression stress therapy psychiatrist mental health sleep', govtRange: [10, 100], trustRange: [800, 1500], privateRange: [1500, 3200], schemeCovered: false }
];

const GOVT_SCHEMES = [
  {
    id: 'mjpjay',
    code: 'MJPJAY',
    level: 'Maharashtra State',
    title: 'Mahatma Jyotirao Phule Jan Arogya Yojana',
    coverage: 'Up to ₹5,00,000 / year',
    summary: 'Integrated with AB-PMJAY across Maharashtra, offering cashless secondary & tertiary care for 1,356+ medical and surgical procedures (cardiac, cancer, renal, orthopedic, neuro, burns) at empanelled public and private hospitals.',
    eligibility: [
      'Yellow, Orange (Antyodaya / APL), or White ration card holders with Maharashtra domicile (expanded universal coverage).',
      'Students in govt/aided hostels, registered farmers in distressed districts, and accredited journalists.'
    ],
    documents: [
      'Maharashtra Ration Card (Yellow / Orange / White)',
      'Aadhaar Card / Valid Photo ID',
      'ABHA ID (optional, recommended)',
      'Doctor referral note / initial diagnostic report'
    ],
    steps: [
      'Verify your ration card at the Aarogya Mitra desk inside any empanelled hospital.',
      'Complete biometric/e-KYC authentication and receive a pre-authorization request.',
      'Treatment, medicines, and 10 days of post-discharge medication are cashless.'
    ],
    helpline: '1800-233-2200 / 155388',
    portal: 'https://www.jeevandayee.gov.in',
    tags: ['cashless', 'universal', 'surgery', 'maternity', 'cardiac', 'cancer', 'dialysis']
  },
  {
    id: 'pmjay',
    code: 'AB-PMJAY',
    level: 'Central Govt',
    title: 'Ayushman Bharat – PM-JAY & Vay Vandana (70+)',
    coverage: 'Up to ₹5,00,000 / family',
    summary: 'India’s largest public health assurance scheme covering 1,949+ procedures including pre-existing diseases from Day 1, hospitalization, ICU, diagnostics, and 15 days post-care medicines. All senior citizens aged 70+ qualify regardless of income under Ayushman Vay Vandana.',
    eligibility: [
      'SECC-2011 listed families, NFSA ration card holders, and ALL citizens aged 70 years and above.',
      'No cap on family size or age.'
    ],
    documents: [
      'Aadhaar Card (for age 70+ Vay Vandana verification)',
      'Ration Card / PM-JAY Eligibility Letter',
      'Registered mobile number for OTP'
    ],
    steps: [
      'Check eligibility on beneficiary.nha.gov.in or via Ayushman App.',
      'Generate your Ayushman e-Card at a CSC centre or hospital Ayushman desk.',
      'Show the card at any empanelled hospital for paperless cashless admission.'
    ],
    helpline: '14555',
    portal: 'https://beneficiary.nha.gov.in',
    tags: ['cashless', 'senior70', 'bpl', 'surgery', 'cardiac', 'cancer', 'dialysis', 'ortho']
  },
  {
    id: 'bmc-free',
    code: 'BMC-HBT',
    level: 'Mumbai Municipal',
    title: 'BMC Municipal Hospitals & Aapla Davakhana',
    coverage: '₹10–₹20 OPD · Free Drugs',
    summary: 'Subsidized and free primary, secondary, and tertiary healthcare run by Brihanmumbai Municipal Corporation across KEM, Sion, Nair, Cooper, 16 peripheral hospitals, and 250+ Hinduhridaysamrat Balasaheb Thackeray Aapla Davakhana clinics.',
    eligibility: [
      'Open to EVERY resident and visitor in Mumbai — no income certificate required.',
      'Free lab tests and generic medicines for all walk-in OPD patients.'
    ],
    documents: [
      'Aadhaar / Voter ID (optional for emergency; helpful for digital case paper)',
      '₹10–₹20 case paper fee at tertiary hospitals (free at Aapla Davakhana)'
    ],
    steps: [
      'Book an OPD slot on ArogyaRail or walk into the hospital registration counter.',
      'Collect free prescribed medicines from the hospital pharmacy or Aapla Davakhana.',
      'For MRI/CT/Pathology, avail BMC-capped diagnostic rates (60–80% lower than private).'
    ],
    helpline: '1916 (BMC Control)',
    portal: 'https://portal.mcgm.gov.in',
    tags: ['universal', 'opd', 'diagnostics', 'free-drugs', 'emergency']
  },
  {
    id: 'cmrf',
    code: 'CMRF-MH',
    level: 'Maharashtra State',
    title: 'Chief Minister’s Relief Fund (Medical Assistance)',
    coverage: '₹25,000 – ₹2,00,000 grant',
    summary: 'Direct financial assistance sanctioned to empanelled hospitals for costly life-saving surgeries (heart transplant, cancer, cochlear implant, liver/kidney transplant, NICU, accident trauma) not fully covered by other schemes.',
    eligibility: [
      'Annual family income below ₹1,60,000 (verified via Tehsildar / Yellow or Orange ration card).',
      'Patient admitted at a CMRF-empanelled hospital in Maharashtra.'
    ],
    documents: [
      'Hospital cost estimate signed by Medical Superintendent',
      'Income certificate (Tehsildar) & Ration Card copy',
      'Aadhaar Card & clinical summary / biopsy / angiogram report'
    ],
    steps: [
      'Obtain a formal estimate letter from the hospital’s Medical Social Worker (MSW).',
      'Email/upload application through the CM Medical Assistance Cell portal (aaplesarkar).',
      'Sanctioned amount is transferred directly to the hospital account.'
    ],
    helpline: '022-22026948',
    portal: 'https://cmrf.maharashtra.gov.in',
    tags: ['low-income', 'surgery', 'cancer', 'cardiac', 'transplant']
  },
  {
    id: 'jssk',
    code: 'JSSK',
    level: 'Central / State',
    title: 'Janani Shishu Suraksha Karyakram',
    coverage: '100% Free Delivery & Newborn',
    summary: 'Guarantees zero out-of-pocket expense for pregnant women delivering at public health institutions and sick newborns up to 30 days (extended to infants up to 1 year for illnesses).',
    eligibility: [
      'All pregnant women delivering in Govt/BMC/State hospitals (no income bar).',
      'Sick infants up to 1 year of age.'
    ],
    documents: [
      'Mother & Child Protection (MCP) Card',
      'Aadhaar Card & Bank Passbook (for linked JSY/PMMVY cash benefit)'
    ],
    steps: [
      'Register pregnancy at nearest BMC maternity home, Aapla Davakhana, or Govt hospital.',
      'Receive free ANC checkups, iron/calcium supplements, normal/C-section delivery, blood & diet.',
      'Free ambulance drop-back home after discharge.'
    ],
    helpline: '104 / 108',
    portal: 'https://nhm.gov.in',
    tags: ['maternity', 'universal', 'pediatric', 'free-drugs']
  },
  {
    id: 'esic',
    code: 'ESIC',
    level: 'Central Govt',
    title: 'Employees’ State Insurance Scheme',
    coverage: 'Full Cashless + Sickness Pay',
    summary: 'Comprehensive medical, surgical, maternity, and specialty care for insured salaried workers and their dependents, with no upper ceiling on annual medical expenditure.',
    eligibility: [
      'Salaried employees in covered establishments earning up to ₹21,000/month (₹25,000 for PwD).',
      'Family members (spouse, children, dependent parents).'
    ],
    documents: [
      'ESIC e-Pehchan Card / Insurance Number (IP No.)',
      'Aadhaar Card linked with IP portal'
    ],
    steps: [
      'Visit your mapped ESI dispensary or ESIC Hospital (e.g., Andheri, Worli, Mulund, Vashi).',
      'For super-specialty care, collect a referral letter to empanelled private hospitals.'
    ],
    helpline: '1800-11-2526',
    portal: 'https://www.esic.gov.in',
    tags: ['salaried', 'cashless', 'maternity', 'surgery', 'opd']
  },
  {
    id: 'cghs',
    code: 'CGHS',
    level: 'Central Govt',
    title: 'Central Government Health Scheme',
    coverage: 'Cashless / CGHS Rate Cover',
    summary: 'Comprehensive healthcare for Central Government employees, pensioners, MPs, and eligible dependents through Wellness Centres and empanelled private multi-specialty hospitals in Mumbai.',
    eligibility: [
      'Serving Central Govt employees & pensioners residing in Mumbai/MMR.',
      'Eligible dependents listed on CGHS Plastic Card.'
    ],
    documents: [
      'CGHS Beneficiary Card',
      'Wellness Centre Referral Memo (for non-emergency private empanelment)'
    ],
    steps: [
      'Book appointment via CGHS Wellness Centre or directly in emergency cases.',
      'Pensioners enjoy direct cashless billing at empanelled Mumbai hospitals.'
    ],
    helpline: '1800-208-8900',
    portal: 'https://cghs.gov.in',
    tags: ['govt-employee', 'senior70', 'cashless', 'opd', 'surgery']
  },
  {
    id: 'pmndp',
    code: 'PMNDP',
    level: 'Central / BMC',
    title: 'Pradhan Mantri National Dialysis Programme',
    coverage: 'Free / Subsidized Dialysis',
    summary: 'Provides free hemodialysis sessions for BPL families and deeply subsidized sessions at public/PPP dialysis units inside BMC & State hospitals across Mumbai.',
    eligibility: [
      'BPL / Yellow & Orange ration card holders receive free dialysis.',
      'Non-BPL patients pay capped government PPP rates (~₹350–₹500/session).'
    ],
    documents: [
      'Nephrologist prescription recommending maintenance dialysis',
      'Ration Card / Aadhaar Card',
      'Recent viral markers (HIV, HBsAg, HCV) report'
    ],
    steps: [
      'Apply at the hospital dialysis coordinator desk with your nephrologist note.',
      'Get allotted a recurring weekly slot (2–3 sessions/week) in morning/afternoon shifts.'
    ],
    helpline: '104',
    portal: 'https://pmndp.mohfw.gov.in',
    tags: ['dialysis', 'bpl', 'low-income', 'cashless']
  },
  {
    id: 'rbsk',
    code: 'RBSK',
    level: 'Central / State',
    title: 'Rashtriya Bal Swasthya Karyakram',
    coverage: 'Free Care (0–18 Years)',
    summary: 'Free early screening and tertiary surgical correction for children aged 0–18 years covering the 4 D’s: Birth Defects, Deficiencies, Childhood Diseases, and Developmental Delays (including congenital heart defects & cleft lip).',
    eligibility: [
      'All children aged 0–18 years enrolled in Anganwadis, Govt/aided schools, or referred from public hospitals.'
    ],
    documents: [
      'RBSK Referral Card from School/Anganwadi Mobile Health Team',
      'Child’s Birth Certificate / Parent Aadhaar'
    ],
    steps: [
      'Screening takes place at school/Anganwadi or District Early Intervention Centre (DEIC).',
      'Referred children receive zero-cost tertiary surgery at empanelled Mumbai hospitals.'
    ],
    helpline: '104',
    portal: 'https://rbsk.mohfw.gov.in',
    tags: ['pediatric', 'universal', 'surgery', 'cardiac']
  },
  {
    id: 'pmbjp',
    code: 'PMBJP',
    level: 'Central Govt',
    title: 'Jan Aushadhi Pariyojana (Generic Medicines)',
    coverage: '50% – 90% Lower Drug Cost',
    summary: 'Government-certified quality generic medicines, insulin, cardiac/BP pills, surgical implants, and sanitary pads sold at heavily reduced prices through 100+ Jan Aushadhi Kendras across Mumbai.',
    eligibility: [
      'Open to every citizen with a valid doctor prescription — no ID or ration card required.'
    ],
    documents: [
      'Any doctor’s prescription (generic molecule names preferred)'
    ],
    steps: [
      'Ask your doctor to write the generic salt name alongside any brand name.',
      'Locate the nearest Kendra near railway stations (Dadar, Bandra, Kurla, Thane, Andheri, KEM).'
    ],
    helpline: '1800-180-8080',
    portal: 'https://janaushadhi.gov.in',
    tags: ['universal', 'free-drugs', 'opd', 'diabetes']
  },
  {
    id: 'abha',
    code: 'ABHA',
    level: 'Digital Health ID',
    title: 'Ayushman Bharat Health Account (14-Digit ID)',
    coverage: 'Free Digital Health Locker',
    summary: 'Create a single interoperable 14-digit health ID to store prescriptions, lab reports, MRI scans, and discharge summaries — share seamlessly across KEM, Nair, private hospitals, and ArogyaRail bookings.',
    eligibility: [
      'Every Indian resident with Aadhaar or Driving Licence.'
    ],
    documents: [
      'Aadhaar Card linked with mobile OTP (or Driving Licence)'
    ],
    steps: [
      'Generate your ABHA number inside your ArogyaRail Profile or at abha.abdm.gov.in.',
      'Use Scan & Share at hospital OPD counters to skip manual paper queues.'
    ],
    helpline: '1800-11-4477',
    portal: 'https://abha.abdm.gov.in',
    tags: ['universal', 'digital', 'opd']
  }
];

/* Helper to build realistic 4-day IRCTC-style slots deterministically */
function mkDays(seed) {
  // seed: array of 4 items [status, count, time]
  const labels = getUpcomingDates();
  return seed.map((s, i) => ({
    dateKey: labels[i].key,
    label: labels[i].short,
    fullLabel: labels[i].full,
    status: s[0], // 'AVL' | 'LOW' | 'WL' | 'FULL' | 'CLOSED'
    count: s[1],
    nextTime: s[2],
    times: s[3] || ['09:30 AM', '10:15 AM', '11:30 AM', '02:30 PM', '04:00 PM']
  }));
}

function getUpcomingDates() {
  const days = [];
  const base = new Date();
  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  for (let i = 0; i < 4; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    const short = i === 0 ? `TODAY · ${d.getDate()}` : i === 1 ? `TOM · ${d.getDate()}` : `${weekdays[d.getDay()].toUpperCase()} · ${d.getDate()}`;
    const full = `${weekdays[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
    days.push({ key, short, full });
  }
  return days;
}

const HOSPITALS = [
  {
    id: 'kem',
    code: 'KEM',
    name: 'KEM Hospital (Seth G.S. Medical College)',
    type: 'Govt',
    locality: 'Parel',
    address: 'Acharya Donde Marg, Parel East, Mumbai 400012',
    stationId: 'PR',
    stationDistKm: 0.5,
    walkMins: 6,
    lat: 19.0022,
    lng: 72.8423,
    rating: 4.5,
    accreditation: 'BMC Tertiary',
    phone: '022-24107000',
    emergency24x7: true,
    ambulance: true,
    bloodBank: true,
    wheelchair: true,
    opdHours: '8:30 AM – 3:00 PM (Mon–Sat)',
    beds: { general: 42, icu: 6, er: 9, total: 1800 },
    schemes: ['MJPJAY', 'AB-PMJAY', 'BMC-HBT', 'JSSK', 'PMNDP', 'RBSK', 'CMRF-MH', 'ABHA'],
    offerings: [
      { procId: 'gen-opd', doctor: 'Dr. Ramesh Kulkarni', qual: 'MD Medicine', fee: 20, cashless: false, room: 'OPD 104 · Ground', avgWaitMins: 35, quota: 'BMC', days: [['AVL', 28, '09:30 AM'], ['AVL', 34, '09:00 AM'], ['AVL', 40, '09:00 AM'], ['AVL', 32, '09:30 AM']] },
      { procId: 'cardio-eval', doctor: 'Dr. Arvind Patwardhan', qual: 'DM Cardiology', fee: 40, cashless: true, room: 'CVTC Block · 2F', avgWaitMins: 50, quota: 'MJPJAY', days: [['LOW', 2, '11:30 AM'], ['AVL', 7, '09:30 AM'], ['AVL', 11, '09:30 AM'], ['WL', 4, 'Waitlist']] },
      { procId: 'cataract', doctor: 'Dr. Sunita Deshmukh', qual: 'MS Ophthalmology', fee: 1200, cashless: true, room: 'Eye Wing · 3F', avgWaitMins: 45, quota: 'AB-PMJAY', days: [['FULL', 0, 'Full'], ['WL', 5, 'Waitlist'], ['LOW', 3, '10:00 AM'], ['AVL', 8, '09:30 AM']] },
      { procId: 'mri-brain', doctor: 'Dr. Nikhil Jadhav', qual: 'MD Radiology', fee: 2200, cashless: true, room: 'MRI Centre · Basement', avgWaitMins: 60, quota: 'BMC', days: [['WL', 6, 'Waitlist'], ['LOW', 2, '02:00 PM'], ['AVL', 5, '11:00 AM'], ['AVL', 6, '10:30 AM']] },
      { procId: 'dialysis', doctor: 'Dr. Meenal Joshi', qual: 'DM Nephrology', fee: 0, cashless: true, room: 'Nephro Unit · 4F', avgWaitMins: 20, quota: 'PMNDP', days: [['LOW', 1, '04:00 PM'], ['AVL', 4, '08:00 AM'], ['LOW', 2, '01:00 PM'], ['AVL', 5, '08:00 AM']] },
      { procId: 'maternity', doctor: 'Dr. Kavita Naik', qual: 'MD OB-GYN', fee: 0, cashless: true, room: 'Maternity Block · 1F', avgWaitMins: 25, quota: 'JSSK', days: [['AVL', 9, '10:00 AM'], ['AVL', 10, '09:30 AM'], ['AVL', 8, '09:30 AM'], ['AVL', 11, '10:00 AM']] }
    ]
  },
  {
    id: 'tmh',
    code: 'TMH',
    name: 'Tata Memorial Hospital (Cancer Centre)',
    type: 'Govt',
    locality: 'Parel',
    address: 'Dr. E. Borges Road, Parel, Mumbai 400012',
    stationId: 'PR',
    stationDistKm: 0.4,
    walkMins: 5,
    lat: 19.0046,
    lng: 72.8428,
    rating: 4.8,
    accreditation: 'NABH · DAE Govt',
    phone: '022-24177000',
    emergency24x7: true,
    ambulance: true,
    bloodBank: true,
    wheelchair: true,
    opdHours: '8:00 AM – 4:00 PM (Mon–Sat)',
    beds: { general: 14, icu: 3, er: 5, total: 750 },
    schemes: ['MJPJAY', 'AB-PMJAY', 'CMRF-MH', 'CGHS', 'ABHA'],
    offerings: [
      { procId: 'oncology', doctor: 'Dr. Vikramaditya Rao', qual: 'DM Medical Oncology', fee: 20, cashless: true, room: 'Main Bldg · 1F', avgWaitMins: 65, quota: 'MJPJAY', days: [['LOW', 3, '11:00 AM'], ['AVL', 9, '09:00 AM'], ['AVL', 12, '09:00 AM'], ['LOW', 2, '02:00 PM']] },
      { procId: 'ct-chest', doctor: 'Dr. Priya Iyer', qual: 'MD Radiology', fee: 1200, cashless: true, room: 'Homi Bhabha · B1', avgWaitMins: 40, quota: 'AB-PMJAY', days: [['AVL', 6, '10:30 AM'], ['AVL', 8, '09:00 AM'], ['LOW', 3, '12:00 PM'], ['AVL', 7, '09:30 AM']] },
      { procId: 'mri-brain', doctor: 'Dr. Sameer Kulkarni', qual: 'MD Onco-Radiology', fee: 1900, cashless: true, room: 'Imaging Wing · G', avgWaitMins: 55, quota: 'MJPJAY', days: [['WL', 3, 'Waitlist'], ['LOW', 2, '03:00 PM'], ['AVL', 5, '10:00 AM'], ['AVL', 4, '10:00 AM']] }
    ]
  },
  {
    id: 'sion',
    code: 'LTMG',
    name: 'Sion Hospital (Lokmanya Tilak Municipal)',
    type: 'Govt',
    locality: 'Sion',
    address: 'Dr. Babasaheb Ambedkar Rd, Sion West, Mumbai 400022',
    stationId: 'SIN',
    stationDistKm: 0.7,
    walkMins: 8,
    lat: 19.0405,
    lng: 72.8594,
    rating: 4.3,
    accreditation: 'BMC Tertiary',
    phone: '022-24063000',
    emergency24x7: true,
    ambulance: true,
    bloodBank: true,
    wheelchair: true,
    opdHours: '8:30 AM – 2:30 PM (Mon–Sat)',
    beds: { general: 36, icu: 5, er: 11, total: 1460 },
    schemes: ['MJPJAY', 'AB-PMJAY', 'BMC-HBT', 'JSSK', 'PMNDP', 'RBSK', 'ABHA'],
    offerings: [
      { procId: 'gen-opd', doctor: 'Dr. Ashok Sawant', qual: 'MD Medicine', fee: 20, cashless: false, room: 'OPD 12 · Ground', avgWaitMins: 30, quota: 'BMC', days: [['AVL', 35, '09:30 AM'], ['AVL', 42, '09:00 AM'], ['AVL', 38, '09:00 AM'], ['AVL', 40, '09:00 AM']] },
      { procId: 'cataract', doctor: 'Dr. Manjula Shenoy', qual: 'MS Ophthalmology', fee: 950, cashless: true, room: 'Eye OPD · 2F', avgWaitMins: 35, quota: 'MJPJAY', days: [['AVL', 6, '10:30 AM'], ['AVL', 9, '09:30 AM'], ['AVL', 7, '09:30 AM'], ['LOW', 3, '11:00 AM']] },
      { procId: 'fever-panel', doctor: 'Dr. Neha Pawar', qual: 'MD Pathology', fee: 0, cashless: true, room: 'Central Lab · G', avgWaitMins: 25, quota: 'BMC', days: [['AVL', 50, '08:30 AM'], ['AVL', 50, '08:30 AM'], ['AVL', 48, '08:30 AM'], ['AVL', 50, '08:30 AM']] },
      { procId: 'knee-tkr', doctor: 'Dr. Rajesh Gaikwad', qual: 'MS Orthopedics', fee: 45000, cashless: true, room: 'Ortho Wing · 3F', avgWaitMins: 50, quota: 'AB-PMJAY', days: [['LOW', 2, '10:00 AM'], ['AVL', 4, '09:30 AM'], ['WL', 3, 'Waitlist'], ['AVL', 5, '09:30 AM']] },
      { procId: 'pediatric', doctor: 'Dr. Vaishali Shinde', qual: 'MD Pediatrics', fee: 10, cashless: true, room: 'Child Care · 1F', avgWaitMins: 20, quota: 'RBSK', days: [['AVL', 18, '09:30 AM'], ['AVL', 22, '09:00 AM'], ['AVL', 16, '09:00 AM'], ['AVL', 20, '09:30 AM']] }
    ]
  },
  {
    id: 'nair',
    code: 'NAIR',
    name: 'BYL Nair Charitable Hospital',
    type: 'Govt',
    locality: 'Mumbai Central',
    address: 'Dr. A.L. Nair Rd, Mumbai Central East, Mumbai 400008',
    stationId: 'MMCT',
    stationDistKm: 0.3,
    walkMins: 4,
    lat: 18.9744,
    lng: 72.8224,
    rating: 4.4,
    accreditation: 'BMC Tertiary',
    phone: '022-23027643',
    emergency24x7: true,
    ambulance: true,
    bloodBank: true,
    wheelchair: true,
    opdHours: '8:30 AM – 2:30 PM (Mon–Sat)',
    beds: { general: 31, icu: 4, er: 8, total: 1300 },
    schemes: ['MJPJAY', 'AB-PMJAY', 'BMC-HBT', 'JSSK', 'PMNDP', 'RBSK', 'ABHA'],
    offerings: [
      { procId: 'gen-opd', doctor: 'Dr. Farhan Ansari', qual: 'MD Internal Med', fee: 20, cashless: false, room: 'OPD 07 · G', avgWaitMins: 28, quota: 'BMC', days: [['AVL', 24, '10:00 AM'], ['AVL', 30, '09:00 AM'], ['AVL', 27, '09:00 AM'], ['AVL', 31, '09:00 AM']] },
      { procId: 'dental-rct', doctor: 'Dr. Shweta Rane', qual: 'MDS Endodontics (Nair Dental)', fee: 250, cashless: false, room: 'Dental College · 2F', avgWaitMins: 35, quota: 'BMC', days: [['AVL', 8, '10:30 AM'], ['AVL', 10, '09:30 AM'], ['LOW', 3, '11:30 AM'], ['AVL', 9, '09:30 AM']] },
      { procId: 'derma', doctor: 'Dr. Yogesh Salunkhe', qual: 'MD Dermatology', fee: 20, cashless: false, room: 'Skin OPD · 1F', avgWaitMins: 40, quota: 'BMC', days: [['LOW', 2, '12:00 PM'], ['AVL', 12, '09:30 AM'], ['AVL', 14, '09:30 AM'], ['AVL', 10, '09:30 AM']] },
      { procId: 'mental-health', doctor: 'Dr. Ananya Gokhale', qual: 'MD Psychiatry', fee: 20, cashless: false, room: 'Mind Care · 4F', avgWaitMins: 30, quota: 'BMC', days: [['AVL', 7, '10:30 AM'], ['AVL', 9, '10:00 AM'], ['AVL', 6, '10:00 AM'], ['CLOSED', 0, 'Closed']] },
      { procId: 'ent', doctor: 'Dr. Pravin Chavan', qual: 'MS ENT', fee: 20, cashless: false, room: 'ENT Wing · 2F', avgWaitMins: 25, quota: 'BMC', days: [['AVL', 11, '09:45 AM'], ['AVL', 15, '09:00 AM'], ['AVL', 13, '09:00 AM'], ['AVL', 10, '09:30 AM']] }
    ]
  },
  {
    id: 'jj',
    code: 'JJH',
    name: 'Sir J.J. Group of Hospitals',
    type: 'Govt',
    locality: 'Byculla',
    address: 'J.J. Marg, Nagpada, Byculla East, Mumbai 400008',
    stationId: 'BY',
    stationDistKm: 0.6,
    walkMins: 7,
    lat: 18.9632,
    lng: 72.8339,
    rating: 4.3,
    accreditation: 'State Medical College',
    phone: '022-23735555',
    emergency24x7: true,
    ambulance: true,
    bloodBank: true,
    wheelchair: true,
    opdHours: '8:30 AM – 3:00 PM (Mon–Sat)',
    beds: { general: 48, icu: 7, er: 12, total: 1352 },
    schemes: ['MJPJAY', 'AB-PMJAY', 'JSSK', 'PMNDP', 'RBSK', 'CMRF-MH', 'ABHA'],
    offerings: [
      { procId: 'angioplasty', doctor: 'Dr. Vivek Deshpande', qual: 'DM Cardiology', fee: 28000, cashless: true, room: 'Cath Lab · 3F', avgWaitMins: 60, quota: 'MJPJAY', days: [['LOW', 1, '02:00 PM'], ['AVL', 3, '10:00 AM'], ['AVL', 4, '09:30 AM'], ['AVL', 3, '10:00 AM']] },
      { procId: 'mri-brain', doctor: 'Dr. Imran Shaikh', qual: 'MD Radiology', fee: 1800, cashless: true, room: 'Radio Block · G', avgWaitMins: 45, quota: 'MJPJAY', days: [['AVL', 5, '11:00 AM'], ['AVL', 7, '09:30 AM'], ['AVL', 6, '09:30 AM'], ['LOW', 2, '01:00 PM']] },
      { procId: 'cataract', doctor: 'Dr. Vandana Bhosale', qual: 'MS Ophthalmology', fee: 0, cashless: true, room: 'Ophthal Wing · 1F', avgWaitMins: 40, quota: 'AB-PMJAY', days: [['AVL', 10, '09:30 AM'], ['AVL', 14, '09:00 AM'], ['AVL', 12, '09:00 AM'], ['AVL', 9, '09:30 AM']] },
      { procId: 'c-section', doctor: 'Dr. Nazneen Merchant', qual: 'MS OB-GYN', fee: 0, cashless: true, room: 'Maternity · 2F', avgWaitMins: 25, quota: 'JSSK', days: [['AVL', 6, '10:00 AM'], ['AVL', 6, '09:30 AM'], ['AVL', 8, '09:30 AM'], ['AVL', 5, '10:00 AM']] }
    ]
  },
  {
    id: 'cooper',
    code: 'COOP',
    name: 'RN Cooper Municipal General Hospital',
    type: 'Govt',
    locality: 'Vile Parle / Juhu',
    address: 'Bhaktivedanta Swami Marg, Juhu, Vile Parle West, Mumbai 400056',
    stationId: 'VLP',
    stationDistKm: 1.3,
    walkMins: 15,
    lat: 19.1078,
    lng: 72.8358,
    rating: 4.1,
    accreditation: 'BMC Tertiary',
    phone: '022-26207254',
    emergency24x7: true,
    ambulance: true,
    bloodBank: true,
    wheelchair: true,
    opdHours: '8:30 AM – 2:30 PM (Mon–Sat)',
    beds: { general: 24, icu: 3, er: 6, total: 636 },
    schemes: ['MJPJAY', 'AB-PMJAY', 'BMC-HBT', 'JSSK', 'PMNDP', 'ABHA'],
    offerings: [
      { procId: 'gen-opd', doctor: 'Dr. Sanjay Mahajan', qual: 'MD Medicine', fee: 10, cashless: false, room: 'OPD 03 · G', avgWaitMins: 22, quota: 'BMC', days: [['AVL', 29, '09:30 AM'], ['AVL', 33, '09:00 AM'], ['AVL', 30, '09:00 AM'], ['AVL', 28, '09:00 AM']] },
      { procId: 'fever-panel', doctor: 'Dr. Rutuja Parab', qual: 'MD Pathology', fee: 0, cashless: true, room: 'Path Lab · G', avgWaitMins: 18, quota: 'BMC', days: [['AVL', 40, '08:30 AM'], ['AVL', 40, '08:30 AM'], ['AVL', 40, '08:30 AM'], ['AVL', 35, '08:30 AM']] },
      { procId: 'diabetes', doctor: 'Dr. Kunal Mehta', qual: 'MD Endocrinology', fee: 20, cashless: false, room: 'OPD 14 · 1F', avgWaitMins: 30, quota: 'BMC', days: [['AVL', 11, '10:30 AM'], ['AVL', 14, '09:30 AM'], ['LOW', 3, '12:00 PM'], ['AVL', 10, '09:30 AM']] },
      { procId: 'dialysis', doctor: 'Dr. Smita Bapat', qual: 'DM Nephrology', fee: 350, cashless: true, room: 'Dialysis Unit · 2F', avgWaitMins: 25, quota: 'PMNDP', days: [['AVL', 3, '02:00 PM'], ['LOW', 1, '09:00 AM'], ['AVL', 4, '09:00 AM'], ['AVL', 3, '02:00 PM']] }
    ]
  },
  {
    id: 'bhabha',
    code: 'KBH',
    name: 'K.B. Bhabha Municipal Hospital',
    type: 'Govt',
    locality: 'Bandra',
    address: 'R.K. Patkar Marg, Bandra West, Mumbai 400050',
    stationId: 'BA',
    stationDistKm: 0.9,
    walkMins: 11,
    lat: 19.0558,
    lng: 72.8336,
    rating: 4.0,
    accreditation: 'BMC General',
    phone: '022-26422775',
    emergency24x7: true,
    ambulance: true,
    bloodBank: false,
    wheelchair: true,
    opdHours: '8:30 AM – 2:30 PM',
    beds: { general: 19, icu: 2, er: 4, total: 436 },
    schemes: ['BMC-HBT', 'MJPJAY', 'JSSK', 'RBSK', 'ABHA'],
    offerings: [
      { procId: 'gen-opd', doctor: 'Dr. Dilip Sawant', qual: 'MBBS, MD', fee: 10, cashless: false, room: 'OPD 01 · G', avgWaitMins: 20, quota: 'BMC', days: [['AVL', 22, '09:45 AM'], ['AVL', 26, '09:00 AM'], ['AVL', 25, '09:00 AM'], ['AVL', 24, '09:00 AM']] },
      { procId: 'pediatric', doctor: 'Dr. Farida Khan', qual: 'MD Pediatrics', fee: 10, cashless: true, room: 'Child Wing · 1F', avgWaitMins: 15, quota: 'RBSK', days: [['AVL', 15, '09:30 AM'], ['AVL', 17, '09:00 AM'], ['AVL', 14, '09:00 AM'], ['AVL', 19, '09:00 AM']] },
      { procId: 'maternity', doctor: 'Dr. Seema Gaikwad', qual: 'DGO, MD', fee: 0, cashless: true, room: 'Maternity · 2F', avgWaitMins: 20, quota: 'JSSK', days: [['AVL', 8, '10:00 AM'], ['AVL', 9, '09:30 AM'], ['AVL', 10, '09:30 AM'], ['AVL', 7, '10:00 AM']] }
    ]
  },
  {
    id: 'rajawadi',
    code: 'RJH',
    name: 'Rajawadi Municipal Hospital',
    type: 'Govt',
    locality: 'Ghatkopar',
    address: 'Rajawadi Colony, Ghatkopar East, Mumbai 400077',
    stationId: 'GC',
    stationDistKm: 0.6,
    walkMins: 7,
    lat: 19.0785,
    lng: 72.9016,
    rating: 4.1,
    accreditation: 'BMC Peripheral',
    phone: '022-21024150',
    emergency24x7: true,
    ambulance: true,
    bloodBank: true,
    wheelchair: true,
    opdHours: '8:30 AM – 2:30 PM',
    beds: { general: 28, icu: 3, er: 7, total: 596 },
    schemes: ['BMC-HBT', 'MJPJAY', 'AB-PMJAY', 'JSSK', 'PMNDP', 'ABHA'],
    offerings: [
      { procId: 'gen-opd', doctor: 'Dr. Prakash Mane', qual: 'MD Medicine', fee: 10, cashless: false, room: 'OPD 05 · G', avgWaitMins: 25, quota: 'BMC', days: [['AVL', 31, '09:30 AM'], ['AVL', 36, '09:00 AM'], ['AVL', 32, '09:00 AM'], ['AVL', 30, '09:00 AM']] },
      { procId: 'ct-chest', doctor: 'Dr. Aparna Kulkarni', qual: 'MD Radiology', fee: 1100, cashless: true, room: 'CT Wing · B1', avgWaitMins: 35, quota: 'BMC', days: [['AVL', 7, '11:00 AM'], ['AVL', 9, '09:30 AM'], ['AVL', 8, '09:30 AM'], ['AVL', 6, '10:00 AM']] },
      { procId: 'fever-panel', doctor: 'Dr. Suresh Tambe', qual: 'MD Pathology', fee: 0, cashless: true, room: 'Lab Counter · G', avgWaitMins: 20, quota: 'BMC', days: [['AVL', 45, '08:30 AM'], ['AVL', 45, '08:30 AM'], ['AVL', 45, '08:30 AM'], ['AVL', 45, '08:30 AM']] },
      { procId: 'cataract', doctor: 'Dr. Rekha Patil', qual: 'MS Ophthalmology', fee: 0, cashless: true, room: 'Eye OPD · 1F', avgWaitMins: 30, quota: 'MJPJAY', days: [['AVL', 9, '10:00 AM'], ['AVL', 11, '09:30 AM'], ['AVL', 8, '09:30 AM'], ['LOW', 3, '11:00 AM']] }
    ]
  },
  {
    id: 'shatabdi',
    code: 'SHAT',
    name: 'Dr. Babasaheb Ambedkar (Shatabdi) Hospital',
    type: 'Govt',
    locality: 'Kandivali',
    address: 'S.V. Road, Kandivali West, Mumbai 400067',
    stationId: 'KILE',
    stationDistKm: 1.0,
    walkMins: 12,
    lat: 19.2054,
    lng: 72.8414,
    rating: 4.0,
    accreditation: 'BMC Peripheral',
    phone: '022-28640717',
    emergency24x7: true,
    ambulance: true,
    bloodBank: true,
    wheelchair: true,
    opdHours: '8:30 AM – 2:30 PM',
    beds: { general: 22, icu: 2, er: 5, total: 425 },
    schemes: ['BMC-HBT', 'MJPJAY', 'AB-PMJAY', 'JSSK', 'PMNDP', 'ABHA'],
    offerings: [
      { procId: 'gen-opd', doctor: 'Dr. Mahesh Joshi', qual: 'MD Medicine', fee: 10, cashless: false, room: 'OPD 02 · G', avgWaitMins: 18, quota: 'BMC', days: [['AVL', 26, '09:30 AM'], ['AVL', 28, '09:00 AM'], ['AVL', 24, '09:00 AM'], ['AVL', 30, '09:00 AM']] },
      { procId: 'dialysis', doctor: 'Dr. Harish Shetty', qual: 'DM Nephrology', fee: 0, cashless: true, room: 'PMNDP Wing · 1F', avgWaitMins: 22, quota: 'PMNDP', days: [['AVL', 4, '10:30 AM'], ['AVL', 5, '08:00 AM'], ['LOW', 2, '01:00 PM'], ['AVL', 4, '08:00 AM']] },
      { procId: 'ent', doctor: 'Dr. Bhavna Shah', qual: 'MS ENT', fee: 10, cashless: false, room: 'ENT · 2F', avgWaitMins: 20, quota: 'BMC', days: [['AVL', 13, '10:00 AM'], ['AVL', 15, '09:30 AM'], ['AVL', 11, '09:30 AM'], ['AVL', 12, '09:30 AM']] }
    ]
  },
  // Charitable Trust Hospitals
  {
    id: 'hinduja',
    code: 'PDHH',
    name: 'P.D. Hinduja Hospital & Medical Research',
    type: 'Trust',
    locality: 'Mahim',
    address: 'Veer Savarkar Marg, Mahim West, Mumbai 400016',
    stationId: 'MM',
    stationDistKm: 0.7,
    walkMins: 9,
    lat: 19.0332,
    lng: 72.8384,
    rating: 4.7,
    accreditation: 'NABH · CAP Trust',
    phone: '022-24449199',
    emergency24x7: true,
    ambulance: true,
    bloodBank: true,
    wheelchair: true,
    opdHours: '8:00 AM – 7:00 PM',
    beds: { general: 16, icu: 4, er: 6, total: 400 },
    schemes: ['CGHS', 'CMRF-MH', 'ABHA'],
    offerings: [
      { procId: 'cardio-eval', doctor: 'Dr. Cyrus Contractor', qual: 'DM Cardiology', fee: 2400, cashless: false, room: 'OPD Tower · 3F', avgWaitMins: 20, quota: 'GENERAL', days: [['AVL', 6, '11:00 AM'], ['AVL', 9, '09:30 AM'], ['LOW', 2, '04:00 PM'], ['AVL', 8, '10:00 AM']] },
      { procId: 'mri-brain', doctor: 'Dr. Leena Kamat', qual: 'MD Radiology', fee: 5800, cashless: false, room: 'Imaging · B1', avgWaitMins: 15, quota: 'GENERAL', days: [['AVL', 5, '01:00 PM'], ['AVL', 8, '09:00 AM'], ['AVL', 6, '10:00 AM'], ['AVL', 7, '09:00 AM']] },
      { procId: 'angioplasty', doctor: 'Dr. Ashwin Mehta', qual: 'DM Interventional Cardio', fee: 145000, cashless: false, room: 'Cath Lab · 4F', avgWaitMins: 25, quota: 'CGHS', days: [['LOW', 2, '09:30 AM'], ['AVL', 3, '08:30 AM'], ['AVL', 4, '08:30 AM'], ['LOW', 1, '11:00 AM']] },
      { procId: 'diabetes', doctor: 'Dr. Ritu Parekh', qual: 'DM Endocrinology', fee: 1300, cashless: false, room: 'Clinic 208 · 2F', avgWaitMins: 18, quota: 'GENERAL', days: [['AVL', 7, '10:30 AM'], ['AVL', 10, '09:30 AM'], ['AVL', 8, '09:30 AM'], ['AVL', 9, '09:30 AM']] }
    ]
  },
  {
    id: 'lilavati',
    code: 'LILV',
    name: 'Lilavati Hospital & Research Centre',
    type: 'Trust',
    locality: 'Bandra',
    address: 'A-791 Bandra Reclamation, Bandra West, Mumbai 400050',
    stationId: 'BA',
    stationDistKm: 1.8,
    walkMins: 22,
    lat: 19.0510,
    lng: 72.8286,
    rating: 4.6,
    accreditation: 'NABH Trust',
    phone: '022-26751000',
    emergency24x7: true,
    ambulance: true,
    bloodBank: true,
    wheelchair: true,
    opdHours: '8:30 AM – 7:30 PM',
    beds: { general: 11, icu: 3, er: 4, total: 323 },
    schemes: ['CMRF-MH', 'ABHA'],
    offerings: [
      { procId: 'gen-opd', doctor: 'Dr. Tarun Advani', qual: 'MD Internal Med', fee: 650, cashless: false, room: 'OPD 112 · 1F', avgWaitMins: 22, quota: 'GENERAL', days: [['AVL', 8, '10:15 AM'], ['AVL', 12, '09:30 AM'], ['AVL', 10, '09:30 AM'], ['AVL', 11, '10:00 AM']] },
      { procId: 'cataract', doctor: 'Dr. Nidhi Malhotra', qual: 'MS Ophthalmology', fee: 26000, cashless: false, room: 'Eye Wing · 2F', avgWaitMins: 18, quota: 'GENERAL', days: [['AVL', 5, '11:30 AM'], ['AVL', 6, '09:30 AM'], ['LOW', 2, '03:00 PM'], ['AVL', 7, '09:30 AM']] },
      { procId: 'knee-tkr', doctor: 'Dr. Siddharth Verma', qual: 'MS Ortho, Fellowship UK', fee: 185000, cashless: false, room: 'Ortho Centre · 5F', avgWaitMins: 25, quota: 'GENERAL', days: [['LOW', 2, '09:00 AM'], ['AVL', 4, '09:00 AM'], ['AVL', 5, '09:00 AM'], ['AVL', 3, '10:00 AM']] },
      { procId: 'maternity', doctor: 'Dr. Radhika Shenoy', qual: 'MD OB-GYN', fee: 46000, cashless: false, room: 'Mother Care · 4F', avgWaitMins: 20, quota: 'GENERAL', days: [['AVL', 6, '10:30 AM'], ['AVL', 7, '09:30 AM'], ['AVL', 5, '10:00 AM'], ['AVL', 6, '09:30 AM']] }
    ]
  },
  {
    id: 'saifee',
    code: 'SAIF',
    name: 'Saifee Hospital',
    type: 'Trust',
    locality: 'Charni Road',
    address: '15/17 Maharshi Karve Rd, Charni Road East, Mumbai 400004',
    stationId: 'CYR',
    stationDistKm: 0.2,
    walkMins: 3,
    lat: 18.9522,
    lng: 72.8180,
    rating: 4.5,
    accreditation: 'NABH Trust',
    phone: '022-67570111',
    emergency24x7: true,
    ambulance: true,
    bloodBank: true,
    wheelchair: true,
    opdHours: '8:30 AM – 7:00 PM',
    beds: { general: 14, icu: 2, er: 5, total: 257 },
    schemes: ['CGHS', 'ABHA'],
    offerings: [
      { procId: 'gen-opd', doctor: 'Dr. Juzer Lokhandwala', qual: 'MD Medicine', fee: 500, cashless: false, room: 'OPD 204 · 2F', avgWaitMins: 16, quota: 'GENERAL', days: [['AVL', 10, '10:00 AM'], ['AVL', 14, '09:00 AM'], ['AVL', 12, '09:00 AM'], ['AVL', 11, '09:30 AM']] },
      { procId: 'ct-chest', doctor: 'Dr. Amol Desai', qual: 'MD Radiology', fee: 3200, cashless: false, room: 'Diag Centre · G', avgWaitMins: 15, quota: 'GENERAL', days: [['AVL', 8, '10:30 AM'], ['AVL', 11, '09:00 AM'], ['AVL', 9, '09:00 AM'], ['AVL', 10, '09:00 AM']] },
      { procId: 'fever-panel', doctor: 'Dr. Zeenat Patel', qual: 'MD Pathology', fee: 750, cashless: false, room: 'Lab · G', avgWaitMins: 12, quota: 'GENERAL', days: [['AVL', 30, '08:00 AM'], ['AVL', 30, '08:00 AM'], ['AVL', 30, '08:00 AM'], ['AVL', 30, '08:00 AM']] },
      { procId: 'derma', doctor: 'Dr. Pooja Sanghvi', qual: 'MD Dermatology', fee: 700, cashless: false, room: 'Skin Clinic · 3F', avgWaitMins: 15, quota: 'GENERAL', days: [['AVL', 7, '11:30 AM'], ['AVL', 9, '10:00 AM'], ['AVL', 8, '10:00 AM'], ['AVL', 6, '10:30 AM']] }
    ]
  },
  {
    id: 'jaslok',
    code: 'JASL',
    name: 'Jaslok Hospital & Research Centre',
    type: 'Trust',
    locality: 'Pedder Road / Grant Road',
    address: '15 Dr. G. Deshmukh Marg, Pedder Rd, Mumbai 400026',
    stationId: 'GTR',
    stationDistKm: 1.4,
    walkMins: 17,
    lat: 18.9716,
    lng: 72.8098,
    rating: 4.6,
    accreditation: 'NABH Trust',
    phone: '022-40173333',
    emergency24x7: true,
    ambulance: true,
    bloodBank: true,
    wheelchair: true,
    opdHours: '8:30 AM – 7:00 PM',
    beds: { general: 18, icu: 4, er: 5, total: 364 },
    schemes: ['CGHS', 'CMRF-MH', 'ABHA'],
    offerings: [
      { procId: 'cardio-eval', doctor: 'Dr. Rajeshwari Menon', qual: 'DM Cardiology', fee: 2200, cashless: false, room: 'Heart Inst · 2F', avgWaitMins: 22, quota: 'CGHS', days: [['AVL', 5, '11:30 AM'], ['AVL', 8, '09:30 AM'], ['AVL', 7, '09:30 AM'], ['AVL', 6, '10:00 AM']] },
      { procId: 'oncology', doctor: 'Dr. Hitesh Kothari', qual: 'DM Oncology', fee: 1800, cashless: false, room: 'Cancer Care · 6F', avgWaitMins: 28, quota: 'GENERAL', days: [['LOW', 2, '03:00 PM'], ['AVL', 5, '10:00 AM'], ['AVL', 6, '10:00 AM'], ['AVL', 4, '10:30 AM']] },
      { procId: 'mental-health', doctor: 'Dr. Devika Nair', qual: 'MD Psychiatry', fee: 1100, cashless: false, room: 'Suite 402 · 4F', avgWaitMins: 15, quota: 'GENERAL', days: [['AVL', 6, '12:00 PM'], ['AVL', 8, '10:00 AM'], ['AVL', 7, '10:00 AM'], ['AVL', 9, '10:00 AM']] },
      { procId: 'dialysis', doctor: 'Dr. Rohini Kulkarni', qual: 'DM Nephrology', fee: 1650, cashless: false, room: 'Renal Unit · 3F', avgWaitMins: 15, quota: 'CGHS', days: [['AVL', 6, '09:30 AM'], ['AVL', 7, '08:00 AM'], ['AVL', 5, '12:00 PM'], ['AVL', 6, '08:00 AM']] }
    ]
  },
  // Private Multi-specialty Hospitals
  {
    id: 'kokilaben',
    code: 'KDAH',
    name: 'Kokilaben Dhirubhai Ambani Hospital',
    type: 'Private',
    locality: 'Andheri West',
    address: 'Rao Saheb Achutrao Patwardhan Marg, Four Bungalows, Andheri W 400053',
    stationId: 'ADH',
    stationDistKm: 2.6,
    walkMins: 28,
    lat: 19.1310,
    lng: 72.8254,
    rating: 4.8,
    accreditation: 'JCI · NABH',
    phone: '022-42696969',
    emergency24x7: true,
    ambulance: true,
    bloodBank: true,
    wheelchair: true,
    opdHours: '8:00 AM – 8:00 PM',
    beds: { general: 32, icu: 8, er: 9, total: 750 },
    schemes: ['ABHA'],
    offerings: [
      { procId: 'cardio-eval', doctor: 'Dr. Jamshed Dalal', qual: 'DM Cardiology', fee: 4500, cashless: false, room: 'Heart Centre · 4F', avgWaitMins: 18, quota: 'GENERAL', days: [['AVL', 5, '11:30 AM'], ['AVL', 8, '09:30 AM'], ['AVL', 7, '10:00 AM'], ['AVL', 9, '09:30 AM']] },
      { procId: 'angioplasty', doctor: 'Dr. Pranav Oza', qual: 'DM Interventional Cardio', fee: 245000, cashless: false, room: 'Cath Suite · 5F', avgWaitMins: 20, quota: 'GENERAL', days: [['AVL', 3, '10:00 AM'], ['AVL', 4, '09:00 AM'], ['AVL', 3, '09:00 AM'], ['AVL', 4, '09:00 AM']] },
      { procId: 'mri-brain', doctor: 'Dr. Aditya Shah', qual: 'MD Radiodiagnosis', fee: 9200, cashless: false, room: '3T MRI · B1', avgWaitMins: 12, quota: 'GENERAL', days: [['AVL', 9, '10:00 AM'], ['AVL', 12, '08:30 AM'], ['AVL', 10, '08:30 AM'], ['AVL', 11, '08:30 AM']] },
      { procId: 'knee-tkr', doctor: 'Dr. Harshvardhan Rao', qual: 'MS Robotic Ortho', fee: 295000, cashless: false, room: 'Bone & Joint · 6F', avgWaitMins: 18, quota: 'GENERAL', days: [['AVL', 4, '10:30 AM'], ['AVL', 5, '09:00 AM'], ['AVL', 4, '09:00 AM'], ['AVL', 6, '09:00 AM']] },
      { procId: 'oncology', doctor: 'Dr. Meera Gokhale', qual: 'DM Medical Oncology', fee: 3800, cashless: false, room: 'Cancer Wing · 7F', avgWaitMins: 22, quota: 'GENERAL', days: [['LOW', 2, '02:30 PM'], ['AVL', 6, '09:30 AM'], ['AVL', 7, '09:30 AM'], ['AVL', 5, '10:00 AM']] }
    ]
  },
  {
    id: 'nanavati',
    code: 'NMAX',
    name: 'Nanavati Max Super Speciality Hospital',
    type: 'Private',
    locality: 'Vile Parle West',
    address: 'Swami Vivekananda Rd, Vile Parle West, Mumbai 400056',
    stationId: 'VLP',
    stationDistKm: 1.1,
    walkMins: 13,
    lat: 19.0958,
    lng: 72.8402,
    rating: 4.5,
    accreditation: 'NABH · NABL',
    phone: '022-26267500',
    emergency24x7: true,
    ambulance: true,
    bloodBank: true,
    wheelchair: true,
    opdHours: '8:00 AM – 8:00 PM',
    beds: { general: 21, icu: 5, er: 6, total: 350 },
    schemes: ['CGHS', 'ABHA'],
    offerings: [
      { procId: 'gen-opd', doctor: 'Dr. Sandeep Gore', qual: 'MD Internal Med', fee: 1200, cashless: false, room: 'OPD 106 · 1F', avgWaitMins: 15, quota: 'GENERAL', days: [['AVL', 12, '10:00 AM'], ['AVL', 15, '09:00 AM'], ['AVL', 14, '09:00 AM'], ['AVL', 13, '09:00 AM']] },
      { procId: 'ct-chest', doctor: 'Dr. Varsha Deshmukh', qual: 'MD Radiology', fee: 5400, cashless: false, room: 'Imaging · G', avgWaitMins: 12, quota: 'CGHS', days: [['AVL', 10, '10:30 AM'], ['AVL', 12, '08:30 AM'], ['AVL', 9, '09:00 AM'], ['AVL', 11, '08:30 AM']] },
      { procId: 'cataract', doctor: 'Dr. Kirti Deshpande', qual: 'MS Ophthalmology', fee: 42000, cashless: false, room: 'Eye Dept · 3F', avgWaitMins: 15, quota: 'GENERAL', days: [['AVL', 6, '11:00 AM'], ['AVL', 8, '09:30 AM'], ['AVL', 7, '09:30 AM'], ['AVL', 6, '09:30 AM']] },
      { procId: 'diabetes', doctor: 'Dr. Nitin Kapoor', qual: 'DM Endocrinology', fee: 2100, cashless: false, room: 'Diabetes Clinic · 2F', avgWaitMins: 14, quota: 'GENERAL', days: [['AVL', 8, '10:30 AM'], ['AVL', 10, '09:30 AM'], ['AVL', 9, '09:30 AM'], ['AVL', 11, '09:30 AM']] }
    ]
  },
  {
    id: 'wockhardt',
    code: 'WOCK',
    name: 'Wockhardt Hospitals, Mumbai Central',
    type: 'Private',
    locality: 'Mumbai Central',
    address: '1877 Dr. Anand Rao Nair Marg, Mumbai Central 400011',
    stationId: 'MMCT',
    stationDistKm: 0.4,
    walkMins: 5,
    lat: 18.9749,
    lng: 72.8256,
    rating: 4.5,
    accreditation: 'JCI · NABH',
    phone: '022-61784444',
    emergency24x7: true,
    ambulance: true,
    bloodBank: true,
    wheelchair: true,
    opdHours: '8:00 AM – 8:00 PM',
    beds: { general: 24, icu: 6, er: 7, total: 350 },
    schemes: ['CGHS', 'ABHA'],
    offerings: [
      { procId: 'cardio-eval', doctor: 'Dr. Ravi Gupta', qual: 'DM Cardiology', fee: 3600, cashless: false, room: 'Heart Wing · 3F', avgWaitMins: 16, quota: 'GENERAL', days: [['AVL', 7, '10:30 AM'], ['AVL', 9, '09:00 AM'], ['AVL', 8, '09:00 AM'], ['AVL', 10, '09:00 AM']] },
      { procId: 'dental-rct', doctor: 'Dr. Snehal Joshi', qual: 'MDS Endodontics', fee: 5800, cashless: false, room: 'Dental Studio · 2F', avgWaitMins: 10, quota: 'GENERAL', days: [['AVL', 9, '11:00 AM'], ['AVL', 11, '09:30 AM'], ['AVL', 10, '09:30 AM'], ['AVL', 8, '10:00 AM']] },
      { procId: 'ent', doctor: 'Dr. Alok Bhatia', qual: 'MS ENT', fee: 1600, cashless: false, room: 'ENT Suite · 4F', avgWaitMins: 12, quota: 'GENERAL', days: [['AVL', 10, '10:00 AM'], ['AVL', 12, '09:00 AM'], ['AVL', 9, '09:30 AM'], ['AVL', 11, '09:00 AM']] }
    ]
  },
  {
    id: 'hiranandani',
    code: 'LHHL',
    name: 'Dr. L.H. Hiranandani Hospital',
    type: 'Private',
    locality: 'Powai',
    address: 'Hill Side Avenue, Hiranandani Gardens, Powai 400076',
    stationId: 'VK',
    stationDistKm: 3.4,
    walkMins: 35,
    lat: 19.1206,
    lng: 72.9173,
    rating: 4.6,
    accreditation: 'NABH · NABL',
    phone: '022-25763300',
    emergency24x7: true,
    ambulance: true,
    bloodBank: true,
    wheelchair: true,
    opdHours: '8:00 AM – 8:00 PM',
    beds: { general: 17, icu: 4, er: 5, total: 240 },
    schemes: ['ABHA'],
    offerings: [
      { procId: 'c-section', doctor: 'Dr. Aparna Jha', qual: 'MD OB-GYN', fee: 138000, cashless: false, room: 'Birthing Wing · 3F', avgWaitMins: 15, quota: 'GENERAL', days: [['AVL', 5, '10:30 AM'], ['AVL', 7, '09:30 AM'], ['AVL', 6, '09:30 AM'], ['AVL', 8, '09:30 AM']] },
      { procId: 'fever-panel', doctor: 'Dr. Rohan Naik', qual: 'MD Pathology', fee: 1550, cashless: false, room: 'Diagnostics · G', avgWaitMins: 10, quota: 'GENERAL', days: [['AVL', 25, '08:00 AM'], ['AVL', 25, '08:00 AM'], ['AVL', 25, '08:00 AM'], ['AVL', 25, '08:00 AM']] },
      { procId: 'pediatric', doctor: 'Dr. Pallavi Rao', qual: 'MD Pediatrics', fee: 1300, cashless: false, room: 'Kids Clinic · 2F', avgWaitMins: 12, quota: 'GENERAL', days: [['AVL', 11, '10:00 AM'], ['AVL', 14, '09:00 AM'], ['AVL', 12, '09:00 AM'], ['AVL', 13, '09:00 AM']] },
      { procId: 'mental-health', doctor: 'Dr. Kabir Sharma', qual: 'MD Psychiatry', fee: 2200, cashless: false, room: 'Wellness · 5F', avgWaitMins: 10, quota: 'GENERAL', days: [['LOW', 2, '04:00 PM'], ['AVL', 6, '10:00 AM'], ['AVL', 5, '11:00 AM'], ['AVL', 7, '10:00 AM']] }
    ]
  },
  {
    id: 'fortis-mulund',
    code: 'FRTM',
    name: 'Fortis Hospital, Mulund',
    type: 'Private',
    locality: 'Mulund West',
    address: 'Mulund Goregaon Link Rd, Industrial Area, Mulund W 400078',
    stationId: 'MLND',
    stationDistKm: 1.2,
    walkMins: 14,
    lat: 19.1636,
    lng: 72.9423,
    rating: 4.5,
    accreditation: 'JCI · NABH',
    phone: '022-41114111',
    emergency24x7: true,
    ambulance: true,
    bloodBank: true,
    wheelchair: true,
    opdHours: '8:00 AM – 8:00 PM',
    beds: { general: 23, icu: 5, er: 6, total: 315 },
    schemes: ['CGHS', 'ABHA'],
    offerings: [
      { procId: 'angioplasty', doctor: 'Dr. Anvay Mulay', qual: 'DM Cardiology', fee: 215000, cashless: false, room: 'Cardiac Tower · 3F', avgWaitMins: 22, quota: 'GENERAL', days: [['AVL', 3, '10:00 AM'], ['AVL', 5, '09:00 AM'], ['AVL', 4, '09:00 AM'], ['AVL', 5, '09:00 AM']] },
      { procId: 'mri-brain', doctor: 'Dr. Prachi Joshi', qual: 'MD Radiology', fee: 7600, cashless: false, room: 'MRI Suite · B1', avgWaitMins: 14, quota: 'GENERAL', days: [['AVL', 7, '10:30 AM'], ['AVL', 10, '09:00 AM'], ['AVL', 9, '09:00 AM'], ['AVL', 8, '09:00 AM']] },
      { procId: 'knee-tkr', doctor: 'Dr. Sameer Kulkarni', qual: 'MS Orthopedics', fee: 245000, cashless: false, room: 'Ortho Wing · 4F', avgWaitMins: 18, quota: 'GENERAL', days: [['AVL', 4, '10:00 AM'], ['AVL', 6, '09:00 AM'], ['AVL', 5, '09:00 AM'], ['AVL', 4, '09:30 AM']] },
      { procId: 'gen-opd', doctor: 'Dr. Deepika Shetty', qual: 'MD Medicine', fee: 1100, cashless: false, room: 'OPD 09 · 1F', avgWaitMins: 15, quota: 'GENERAL', days: [['AVL', 14, '09:45 AM'], ['AVL', 16, '09:00 AM'], ['AVL', 15, '09:00 AM'], ['AVL', 14, '09:00 AM']] }
    ]
  },
  {
    id: 'jupiter',
    code: 'JUPT',
    name: 'Jupiter Hospital, Thane',
    type: 'Private',
    locality: 'Thane West',
    address: 'Eastern Express Hwy, Near Viviana Mall, Thane W 400601',
    stationId: 'TNA',
    stationDistKm: 1.8,
    walkMins: 20,
    lat: 19.2087,
    lng: 72.9718,
    rating: 4.6,
    accreditation: 'NABH · NABL',
    phone: '022-21725555',
    emergency24x7: true,
    ambulance: true,
    bloodBank: true,
    wheelchair: true,
    opdHours: '8:00 AM – 8:00 PM',
    beds: { general: 26, icu: 6, er: 8, total: 350 },
    schemes: ['MJPJAY', 'CGHS', 'ABHA'],
    offerings: [
      { procId: 'gen-opd', doctor: 'Dr. Rahul Phadke', qual: 'MD Medicine', fee: 950, cashless: false, room: 'OPD 102 · 1F', avgWaitMins: 16, quota: 'GENERAL', days: [['AVL', 11, '10:15 AM'], ['AVL', 15, '09:00 AM'], ['AVL', 13, '09:00 AM'], ['AVL', 14, '09:00 AM']] },
      { procId: 'dialysis', doctor: 'Dr. Atul Ingale', qual: 'DM Nephrology', fee: 2400, cashless: true, room: 'Renal Wing · 2F', avgWaitMins: 15, quota: 'MJPJAY', days: [['AVL', 5, '11:00 AM'], ['AVL', 6, '08:00 AM'], ['AVL', 5, '08:00 AM'], ['AVL', 7, '08:00 AM']] },
      { procId: 'maternity', doctor: 'Dr. Sneha Patkar', qual: 'MD OB-GYN', fee: 78000, cashless: false, room: 'Mother Care · 4F', avgWaitMins: 18, quota: 'GENERAL', days: [['AVL', 7, '10:00 AM'], ['AVL', 8, '09:30 AM'], ['AVL', 6, '09:30 AM'], ['AVL', 9, '09:30 AM']] },
      { procId: 'cataract', doctor: 'Dr. Milind Kale', qual: 'MS Ophthalmology', fee: 32000, cashless: true, room: 'Eye Wing · 2F', avgWaitMins: 14, quota: 'MJPJAY', days: [['AVL', 8, '10:30 AM'], ['AVL', 10, '09:30 AM'], ['AVL', 9, '09:30 AM'], ['AVL', 7, '09:30 AM']] }
    ]
  },
  {
    id: 'srv-chembur',
    code: 'SRVC',
    name: 'SRV Hospitals, Chembur',
    type: 'Private',
    locality: 'Chembur',
    address: 'Tilak Nagar, Shell Colony Rd, Chembur West 400089',
    stationId: 'CMBR',
    stationDistKm: 0.5,
    walkMins: 6,
    lat: 19.0642,
    lng: 72.8962,
    rating: 4.3,
    accreditation: 'NABH',
    phone: '022-61202000',
    emergency24x7: true,
    ambulance: true,
    bloodBank: false,
    wheelchair: true,
    opdHours: '8:30 AM – 8:00 PM',
    beds: { general: 15, icu: 3, er: 4, total: 110 },
    schemes: ['MJPJAY', 'ESIC', 'ABHA'],
    offerings: [
      { procId: 'gen-opd', doctor: 'Dr. Girish Nair', qual: 'MD Medicine', fee: 800, cashless: false, room: 'OPD 04 · G', avgWaitMins: 14, quota: 'GENERAL', days: [['AVL', 13, '09:45 AM'], ['AVL', 16, '09:00 AM'], ['AVL', 15, '09:00 AM'], ['AVL', 12, '09:30 AM']] },
      { procId: 'fever-panel', doctor: 'Dr. Swati More', qual: 'MD Pathology', fee: 1200, cashless: false, room: 'Lab · G', avgWaitMins: 10, quota: 'GENERAL', days: [['AVL', 22, '08:00 AM'], ['AVL', 22, '08:00 AM'], ['AVL', 22, '08:00 AM'], ['AVL', 22, '08:00 AM']] },
      { procId: 'derma', doctor: 'Dr. Komal Jain', qual: 'MD Dermatology', fee: 1000, cashless: false, room: 'OPD 11 · 1F', avgWaitMins: 12, quota: 'GENERAL', days: [['AVL', 9, '11:00 AM'], ['AVL', 11, '10:00 AM'], ['AVL', 10, '10:00 AM'], ['AVL', 8, '10:00 AM']] },
      { procId: 'dental-rct', doctor: 'Dr. Omkar Salvi', qual: 'MDS Endodontics', fee: 4500, cashless: false, room: 'Dental · 2F', avgWaitMins: 12, quota: 'GENERAL', days: [['AVL', 6, '10:30 AM'], ['AVL', 8, '09:30 AM'], ['AVL', 7, '09:30 AM'], ['AVL', 8, '09:30 AM']] }
    ]
  },
  {
    id: 'apollo-nm',
    code: 'APNM',
    name: 'Apollo Hospitals, Navi Mumbai',
    type: 'Private',
    locality: 'Belapur / Vashi',
    address: 'Plot 13, Parsik Hill Rd, Sector 23, CBD Belapur 400614',
    stationId: 'BEPR',
    stationDistKm: 1.9,
    walkMins: 22,
    lat: 19.0209,
    lng: 73.0285,
    rating: 4.7,
    accreditation: 'JCI · NABH',
    phone: '022-33503350',
    emergency24x7: true,
    ambulance: true,
    bloodBank: true,
    wheelchair: true,
    opdHours: '8:00 AM – 8:00 PM',
    beds: { general: 30, icu: 7, er: 8, total: 500 },
    schemes: ['CGHS', 'ABHA'],
    offerings: [
      { procId: 'cardio-eval', doctor: 'Dr. Sanjeev Kalkekar', qual: 'DM Cardiology', fee: 3400, cashless: false, room: 'Heart Inst · 2F', avgWaitMins: 15, quota: 'CGHS', days: [['AVL', 8, '10:30 AM'], ['AVL', 11, '09:00 AM'], ['AVL', 9, '09:00 AM'], ['AVL', 10, '09:00 AM']] },
      { procId: 'angioplasty', doctor: 'Dr. Mahesh Ghogare', qual: 'DM Interventional Cardio', fee: 195000, cashless: false, room: 'Cath Lab · 3F', avgWaitMins: 20, quota: 'CGHS', days: [['AVL', 4, '09:30 AM'], ['AVL', 5, '09:00 AM'], ['AVL', 4, '09:00 AM'], ['AVL', 5, '09:00 AM']] },
      { procId: 'diabetes', doctor: 'Dr. Shalini Verma', qual: 'DM Endocrinology', fee: 1750, cashless: false, room: 'Clinic 118 · 1F', avgWaitMins: 12, quota: 'GENERAL', days: [['AVL', 9, '10:00 AM'], ['AVL', 12, '09:30 AM'], ['AVL', 11, '09:30 AM'], ['AVL', 10, '09:30 AM']] },
      { procId: 'oncology', doctor: 'Dr. Anil Heroor', qual: 'MCh Onco-Surgery', fee: 3100, cashless: false, room: 'Cancer Block · 4F', avgWaitMins: 20, quota: 'GENERAL', days: [['AVL', 5, '11:00 AM'], ['AVL', 7, '09:30 AM'], ['AVL', 6, '09:30 AM'], ['AVL', 7, '09:30 AM']] }
    ]
  },
  {
    id: 'esic-andheri',
    code: 'ESIC',
    name: 'ESIC Model Hospital, Andheri',
    type: 'Govt',
    locality: 'Andheri East',
    address: 'Central Road, MIDC, Marol, Andheri East 400093',
    stationId: 'ADH',
    stationDistKm: 2.2,
    walkMins: 24,
    lat: 19.1208,
    lng: 72.8746,
    rating: 3.9,
    accreditation: 'Central Govt ESIC',
    phone: '022-28367204',
    emergency24x7: true,
    ambulance: true,
    bloodBank: false,
    wheelchair: true,
    opdHours: '9:00 AM – 4:00 PM',
    beds: { general: 20, icu: 2, er: 4, total: 350 },
    schemes: ['ESIC', 'AB-PMJAY', 'JSSK', 'PMNDP', 'ABHA'],
    offerings: [
      { procId: 'gen-opd', doctor: 'Dr. Vinod Mishra', qual: 'MD Medicine', fee: 0, cashless: true, room: 'ESIC OPD 02 · G', avgWaitMins: 28, quota: 'ESIC', days: [['AVL', 24, '09:30 AM'], ['AVL', 28, '09:00 AM'], ['AVL', 25, '09:00 AM'], ['AVL', 26, '09:00 AM']] },
      { procId: 'maternity', doctor: 'Dr. Asha Tripathi', qual: 'MS OB-GYN', fee: 0, cashless: true, room: 'Maternity · 2F', avgWaitMins: 22, quota: 'ESIC', days: [['AVL', 7, '10:00 AM'], ['AVL', 8, '09:30 AM'], ['AVL', 9, '09:30 AM'], ['AVL', 7, '09:30 AM']] },
      { procId: 'ent', doctor: 'Dr. Rajeshwar Rao', qual: 'MS ENT', fee: 0, cashless: true, room: 'ENT · 1F', avgWaitMins: 20, quota: 'ESIC', days: [['AVL', 10, '10:00 AM'], ['AVL', 12, '09:30 AM'], ['AVL', 9, '09:30 AM'], ['AVL', 10, '09:30 AM']] }
    ]
  },
  {
    id: 'gleneagles',
    code: 'GLEN',
    name: 'Gleneagles Hospital (Global), Parel',
    type: 'Private',
    locality: 'Parel',
    address: '35 Dr. E. Borges Road, Hospital Avenue, Parel 400012',
    stationId: 'PR',
    stationDistKm: 0.6,
    walkMins: 7,
    lat: 19.0007,
    lng: 72.8404,
    rating: 4.5,
    accreditation: 'NABH',
    phone: '022-67670101',
    emergency24x7: true,
    ambulance: true,
    bloodBank: true,
    wheelchair: true,
    opdHours: '8:00 AM – 8:00 PM',
    beds: { general: 20, icu: 5, er: 6, total: 450 },
    schemes: ['CGHS', 'ABHA'],
    offerings: [
      { procId: 'ct-chest', doctor: 'Dr. Rohan Shah', qual: 'MD Radiology', fee: 4600, cashless: false, room: 'Imaging · G', avgWaitMins: 14, quota: 'GENERAL', days: [['AVL', 9, '10:00 AM'], ['AVL', 11, '09:00 AM'], ['AVL', 10, '09:00 AM'], ['AVL', 12, '09:00 AM']] },
      { procId: 'c-section', doctor: 'Dr. Meenal Patwardhan', qual: 'MD OB-GYN', fee: 112000, cashless: false, room: 'Mother Care · 5F', avgWaitMins: 16, quota: 'GENERAL', days: [['AVL', 5, '10:30 AM'], ['AVL', 6, '09:30 AM'], ['AVL', 7, '09:30 AM'], ['AVL', 6, '09:30 AM']] },
      { procId: 'pediatric', doctor: 'Dr. Rohan Deshpande', qual: 'MD Pediatrics', fee: 1100, cashless: false, room: 'Pediatrics · 2F', avgWaitMins: 12, quota: 'GENERAL', days: [['AVL', 10, '10:00 AM'], ['AVL', 13, '09:00 AM'], ['AVL', 11, '09:00 AM'], ['AVL', 12, '09:00 AM']] }
    ]
  }
];

// Hydrate 4-day slot objects on load
function hydrateHospitals() {
  const dates = getUpcomingDates();
  return HOSPITALS.map(h => ({
    ...h,
    offerings: h.offerings.map((o, idx) => ({
      ...o,
      id: `${h.id}_${o.procId}_${idx}`,
      days: o.days.map((d, di) => ({
        dateKey: dates[di].key,
        short: dates[di].short,
        full: dates[di].full,
        status: d[0],
        count: d[1],
        nextTime: d[2],
        slots: d[0] === 'FULL' || d[0] === 'CLOSED'
          ? []
          : d[0] === 'WL'
            ? [`WL #${d[1] + 1} (Auto-Confirm Queue)`]
            : ['09:30 AM', '10:15 AM', '11:00 AM', '12:00 PM', '02:30 PM', '04:00 PM']
      }))
    }))
  }));
}

// UI i18n dictionary (EN / HI / MR)
const I18N = {
  en: {
    navSearch: 'Search & Slots',
    navPrices: 'Price Guide',
    navMap: 'Live Map',
    navSchemes: 'Govt Schemes',
    navTokens: 'My Tokens',
    heroTitle: 'Mumbai Centralized Hospital Slot & Fare Grid',
    heroSub: 'Check live doctor & procedure availability, transparent prices, nearest locality or station distance, and government scheme coverage across Mumbai in one place.',
    lblQuery: 'Procedure, Disease or Doctor',
    lblStation: 'Nearest Station / Locality',
    lblQuota: 'Scheme / Quota',
    lblType: 'Hospital Type',
    btnSearch: 'Search Slots',
    btnLogin: 'Sign In',
    btnEmergency: 'Emergency 108',
    avl: 'AVL',
    low: 'LOW',
    wl: 'WL',
    full: 'FULL',
    closed: 'CLOSED'
  },
  hi: {
    navSearch: 'खोज और स्लॉट',
    navPrices: 'शुल्क सूची',
    navMap: 'लाइव मैप',
    navSchemes: 'सरकारी योजनाएँ',
    navTokens: 'मेरे टोकन',
    heroTitle: 'मुंबई केंद्रीकृत अस्पताल स्लॉट व शुल्क पोर्टल',
    heroSub: 'एक ही जगह डॉक्टर व उपचार स्लॉट, पारदर्शी शुल्क, नजदीकी क्षेत्र या स्टेशन से दूरी और सरकारी योजनाओं की जाँच करें।',
    lblQuery: 'उपचार, बीमारी या डॉक्टर',
    lblStation: 'नजदीकी स्टेशन / क्षेत्र',
    lblQuota: 'योजना / कोटा',
    lblType: 'अस्पताल प्रकार',
    btnSearch: 'स्लॉट खोजें',
    btnLogin: 'लॉग इन',
    btnEmergency: 'आपातकाल 108',
    avl: 'उपलब्ध',
    low: 'कम',
    wl: 'प्रतीक्षा',
    full: 'भरा',
    closed: 'बंद'
  },
  mr: {
    navSearch: 'शोध व स्लॉट',
    navPrices: 'दर तक्ता',
    navMap: 'थेट नकाशा',
    navSchemes: 'सरकारी योजना',
    navTokens: 'माझे टोकन',
    heroTitle: 'मुंबई केंद्रीकृत रुग्णालय स्लॉट व दर प्रणाली',
    heroSub: 'एकाच ठिकाणी डॉक्टर व उपचार स्लॉट, पारदर्शक दर, जवळचा परिसर किंवा स्थानकापासून अंतर आणि सरकारी योजना तपासा.',
    lblQuery: 'उपचार, आजार किंवा डॉक्टर',
    lblStation: 'जवळचे स्थानक / परिसर',
    lblQuota: 'योजना / कोटा',
    lblType: 'रुग्णालय प्रकार',
    btnSearch: 'स्लॉट शोधा',
    btnLogin: 'लॉग इन',
    btnEmergency: 'आपत्कालीन 108',
    avl: 'उपलब्ध',
    low: 'कमी',
    wl: 'प्रतीक्षा',
    full: 'पूर्ण',
    closed: 'बंद'
  }
};
