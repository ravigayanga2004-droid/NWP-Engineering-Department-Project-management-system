// Fictional examples for the read-only layouts. No routing decision is made
// here. A recorded submission means the DE has already sent it to HO.
export type Work = {
  id: string;
  estimateNo: string;
  site: string;
  description: string;
  division: string;
  fund: string;
  type: "new" | "repair";
  budget: number;
  status: "REG" | "EUP" | "EP";
  registered: string;
  forwarded?: string;
  expected?: string;
  prepared?: string;
  total?: number;
  submitted?: string;
  approved?: string;
  sent?: string;
  tasks?: { discipline: "structural" | "electrical"; completed?: string }[];
};

export const mockWorks: Work[] = [
  {
    id: "mock-1", estimateNo: "NWPEng/E/2025/600/CM/PSDG/Kul 001",
    site: "Nelumpura M.V.", description: "Construction of 80x25 classroom building",
    division: "Kul", fund: "PSDG", type: "new", budget: 1000000,
    status: "REG", registered: "2025-12-29",
  },
  {
    id: "mock-2", estimateNo: "NWPEng/E/2026/599/CM/REC/Kur 001",
    site: "Nelumpura M.V.", description: "Construction of 80x25 classroom building",
    division: "Kur", fund: "REC", type: "new", budget: 8000000,
    status: "EUP", registered: "2026-12-04", forwarded: "2026-12-08", expected: "2027-01-08",
    tasks: [{ discipline: "structural", completed: "2026-12-07" }, { discipline: "electrical" }],
  },
  {
    id: "mock-3", estimateNo: "NWPEng/H/2026/598/CM/CBG/Mah 001",
    site: "Nelumpura Divisional Hospital", description: "Construction of outpatient building",
    division: "Mah", fund: "CBG", type: "new", budget: 15000000,
    status: "EUP", registered: "2026-12-01", forwarded: "2026-12-04", expected: "2026-12-29",
    total: 15250000, prepared: "2026-12-20", submitted: "2026-12-22",
    tasks: [{ discipline: "structural", completed: "2026-12-03" }],
  },
  {
    id: "mock-4", estimateNo: "NWPEng/O/2026/597/CM/DON/Rid 001",
    site: "Mahagama Sports Complex", description: "Construction of pavilion",
    division: "Rid", fund: "DON", type: "new", budget: 22000000,
    status: "EP", registered: "2026-11-16", forwarded: "2026-11-18", expected: "2026-12-18",
    total: 20900000, prepared: "2026-12-09", submitted: "2026-12-11",
    approved: "2026-12-16", sent: "2026-12-17",
  },
  {
    id: "mock-9", estimateNo: "NWPEng/E/2026/592/MOE/DON/Kur 002",
    site: "Wewagama K.V.", description: "Construction of toilet unit",
    division: "Kur", fund: "DON", type: "new", budget: 12000000,
    status: "EUP", registered: "2026-12-02", forwarded: "2026-12-03", expected: "2026-12-24",
  },
  {
    id: "mock-10", estimateNo: "NWPEng/E/2026/591/MOE/OTHER/Mah 002",
    site: "Wewagama K.V.", description: "Construction of toilet unit",
    division: "Mah", fund: "OTHER", type: "new", budget: 19000000,
    status: "EUP", registered: "2026-12-03", forwarded: "2026-12-08", expected: "2027-01-04",
    total: 19250000, prepared: "2026-12-27", submitted: "2026-12-29",
  },
  {
    id: "mock-16", estimateNo: "NWPEng/O/2025/585/DoSD/PSDG/Kur 003",
    site: "Mahagama Sports Complex", description: "Repair of electricity supply",
    division: "Kur", fund: "PSDG", type: "repair", budget: 16000000,
    status: "EUP", registered: "2025-12-31", forwarded: "2026-12-16", expected: "2027-01-12",
  },
];
