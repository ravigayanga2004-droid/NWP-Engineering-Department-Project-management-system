// MADE-UP data for building the page before the real tables exist.
// Never put real department data here.
import type { Option, WorkRow, WorkStatus, WorkType } from "./types";

const DIVISIONS = [
  { code: "Kul", name: "Kuliyapitiya" },
  { code: "Kur", name: "Kurunegala" },
  { code: "Mah", name: "Maho" },
  { code: "Rid", name: "Ridigama" },
  { code: "War", name: "Wariyapola" },
  { code: "Put", name: "Puttalam" },
  { code: "Wen", name: "Wennappuwa" },
];

const FUNDS = ["PSDG", "REC", "CBG", "DON", "OTHER"];

const INSTITUTES = ["CM", "PED", "MOE"];

const SCHOOLS = [
  "Nelumpura M.V.", "Mahagama Central College", "Wewagama K.V.",
  "Udagama P.V.", "Kithulgama C.C.", "Pansalgama K.V.",
  "Siriwardana K.V.", "Ranpokuna M.M.V.", "Dambagolla K.V.",
];

const WORKS: [WorkType, string][] = [
  ["new", "Construction of 80x25 classroom building"],
  ["repair", "Repair of 100x20 classroom roof"],
  ["new", "Construction of toilet unit"],
  ["repair", "Repair of electricity supply"],
  ["new", "Sanitary and water facilities"],
  ["repair", "Slab repair of 70x20 classroom"],
];

// [status, waiting for HO check?] – repeats down the list
const STATUS_CYCLE: [WorkStatus, boolean][] = [
  ["REG", false],
  ["EUP", false],
  ["EUP", true],
  ["EP", false],
  ["EUP", false],
  ["EP", false],
  ["CAN", false],
];

function makeWork(i: number): WorkRow {
  const division = DIVISIONS[i % DIVISIONS.length];
  const fund = FUNDS[i % FUNDS.length];
  const institute = INSTITUTES[i % INSTITUTES.length];
  const school = SCHOOLS[i % SCHOOLS.length];
  const [workType, description] = WORKS[i % WORKS.length];
  const [status, waitingHoCheck] = STATUS_CYCLE[i % STATUS_CYCLE.length];

  const year = i % 5 === 0 ? 2025 : 2026;
  const serial = 600 - i;
  const divisionSerial = String(1 + Math.floor(i / DIVISIONS.length)).padStart(3, "0");
  const budget = 1_000_000 + ((i * 7) % 45) * 1_000_000;

  // Only works the DE office has estimated have an estimate total.
  let estimateTotal: number | null = null;
  if (waitingHoCheck) estimateTotal = Math.max(budget, 5_000_000) + 250_000;
  else if (status === "EP") estimateTotal = Math.round(budget * 0.95);

  return {
    id: `mock-${i + 1}`,
    estimate_no: `NWPEng/E/${year}/${serial}/${institute}/${fund}/${division.code} ${divisionSerial}`,
    estimate_year: year,
    school_name: school,
    description,
    division_code: division.code,
    division_name: division.name,
    fund_code: fund,
    work_type: workType,
    budget,
    estimate_total: estimateTotal,
    status,
    waiting_ho_check: waitingHoCheck,
  };
}

export const MOCK_WORKS: WorkRow[] = Array.from({ length: 64 }, (_, i) => makeWork(i));

export const MOCK_DIVISION_OPTIONS: Option[] = DIVISIONS.map((d) => ({
  value: d.code,
  label: d.name,
}));

export const MOCK_FUND_OPTIONS: Option[] = FUNDS.map((f) => ({ value: f, label: f }));

export const MOCK_YEAR_OPTIONS: Option[] = [
  { value: "2026", label: "2026" },
  { value: "2025", label: "2025" },
];
