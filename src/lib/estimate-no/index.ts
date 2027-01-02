/** Sections used by the department's Estimate No format. */
export type EstimateSection = "E" | "H" | "O";

/** The data encoded in `NWPEng/{section}/{year}/{serial}/{institute}/{fund}/{division} {divisionSerial}`. */
export interface EstimateNoParts {
  section: EstimateSection;
  year: number;
  serial: number;
  institute: string;
  fund: string;
  division: string;
  divisionSerial: number;
}

export interface EstimateNoValidation {
  valid: boolean;
  errors: string[];
  parts?: EstimateNoParts;
}

const ESTIMATE_NO_PATTERN =
  /^NWPEng\/([EHO])\/(\d{4})\/(\d{3,})\/([A-Za-z]+)\/([A-Z0-9]+(?:-[A-Z0-9]+)*)\/([A-Z][a-z]{2}) (\d{3,})$/;

/**
 * Parse the department's canonical Estimate No format.
 * Returns null for malformed strings; semantic checks belong to validateEstimateNo.
 */
export function parseEstimateNo(value: string): EstimateNoParts | null {
  const match = ESTIMATE_NO_PATTERN.exec(value);
  if (!match) return null;

  const [, section, year, serial, institute, fund, division, divisionSerial] = match;
  const parsed: EstimateNoParts = {
    section: section as EstimateSection,
    year: Number(year),
    serial: Number(serial),
    institute,
    fund,
    division,
    divisionSerial: Number(divisionSerial),
  };

  if (
    !Number.isSafeInteger(parsed.year) ||
    !Number.isSafeInteger(parsed.serial) ||
    !Number.isSafeInteger(parsed.divisionSerial)
  ) {
    return null;
  }

  return parsed;
}

/** Validate format-level rules. The database also checks uniqueness and matching work fields. */
export function validateEstimateNo(value: string): EstimateNoValidation {
  const parts = parseEstimateNo(value);
  if (!parts) {
    return {
      valid: false,
      errors: [
        "Use NWPEng/{E|H|O}/{year}/{serial}/{institute}/{FUND}/{Div} {division serial}.",
      ],
    };
  }

  const errors: string[] = [];
  if (parts.year < 1) errors.push("Year must be greater than zero.");
  if (parts.serial < 1) errors.push("Serial must be greater than zero.");
  if (parts.divisionSerial < 1) {
    errors.push("Division serial must be greater than zero.");
  }

  return errors.length
    ? { valid: false, errors, parts }
    : { valid: true, errors, parts };
}

/** Format an Estimate No, padding both serials to at least three digits. */
export function formatEstimateNo(parts: EstimateNoParts): string {
  assertPositiveInteger(parts.year, "Year");
  assertPositiveInteger(parts.serial, "Serial");
  assertPositiveInteger(parts.divisionSerial, "Division serial");

  const value = `NWPEng/${parts.section}/${parts.year}/${pad(parts.serial)}/${parts.institute}/${parts.fund.toUpperCase()}/${parts.division} ${pad(parts.divisionSerial)}`;
  const validation = validateEstimateNo(value);
  if (!validation.valid) {
    throw new TypeError(`Invalid Estimate No parts: ${validation.errors.join(" ")}`);
  }
  return value;
}

/**
 * Build institute initials from name words. Common connecting words stay lowercase
 * after the first word, matching the department code `DoSD` for this example.
 */
export function instituteInitials(name: string): string {
  const words = name.match(/[\p{L}]+/gu) ?? [];
  const lowercaseWords = new Set(["and", "for", "of", "the"]);

  return words
    .map((word, index) => {
      const initial = [...word][0];
      if (index > 0 && lowercaseWords.has(word.toLocaleLowerCase("en"))) {
        return initial.toLocaleLowerCase("en");
      }
      return initial.toLocaleUpperCase("en");
    })
    .join("");
}

function pad(value: number): string {
  return String(value).padStart(3, "0");
}

function assertPositiveInteger(value: number, name: string): void {
  if (!Number.isSafeInteger(value) || value < 1) {
    throw new RangeError(`${name} must be a positive safe integer.`);
  }
}
