(function (root, factory) {
  const parseIdentifier = factory();
  if (typeof module === "object" && module.exports) module.exports = parseIdentifier;
  if (root) root.parseIdentifier = parseIdentifier;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const ROC_NAMES = {
    AN: "Andaman and Nicobar", AP: "Andhra Pradesh", AR: "Arunachal Pradesh", AS: "Assam",
    BR: "Bihar", CH: "Chandigarh", CT: "Chhattisgarh", DL: "Delhi", GA: "Goa", GJ: "Gujarat",
    HP: "Himachal Pradesh", HR: "Haryana", JH: "Jharkhand", JK: "Jammu and Kashmir",
    KA: "Karnataka", KL: "Kerala", LD: "Lakshadweep", LH: "Ladakh", MH: "Maharashtra",
    ML: "Meghalaya", MN: "Manipur", MP: "Madhya Pradesh", MZ: "Mizoram", NL: "Nagaland",
    PB: "Punjab", PY: "Puducherry", RJ: "Rajasthan", SK: "Sikkim", TN: "Tamil Nadu",
    TR: "Tripura", UP: "Uttar Pradesh", WB: "West Bengal", DN: "Dadra and Nagar Haveli",
    DD: "Daman and Diu", PN: "Maharashtra (Pune)", TZ: "Tamil Nadu (Coimbatore)",
    OR: "Odisha", OD: "Odisha", UR: "Uttarakhand", UT: "Uttarakhand",
    TG: "Telangana", TS: "Telangana", DC: "Delhi", MR: "Maharashtra (Mumbai-II)",
    ME: "Maharashtra (Nagpur)", UW: "Uttar Pradesh (Noida)", WR: "West Bengal (Kolkata-II)"
  };
  const COMPANY_TYPE_NAMES = {
    PTC: "Private limited company", PLC: "Public limited company", OPC: "One person company",
    NPL: "Section 8 not-for-profit company", GOI: "Central government company",
    SGC: "State government company", FTC: "Private subsidiary of a foreign company",
    GAP: "Public company limited by guarantee", GAT: "Private company limited by guarantee",
    ULL: "Public unlimited company", ULT: "Private unlimited company",
    FLC: "Unconfirmed company type (FLC)"
  };

  function digitFieldError(label, value, startPosition, expectedLength) {
    for (let i = 0; i < value.length; i += 1) {
      if (!/\d/.test(value[i])) {
        const reason = value[i] === "O" ? "letter O cannot be used where a digit is required" : `"${value[i]}" is not a digit`;
        return `${label}: ${reason} at position ${startPosition + i} (value "${value}").`;
      }
    }
    if (value.length !== expectedLength) return `${label}: "${value}" must contain ${expectedLength} digits.`;
    return null;
  }

  return function parseIdentifier(line) {
    const input = typeof line === "string" ? line.trim().toUpperCase() : "";
    if (!input) return { valid: false, kind: null, errors: ["Input is required."], fields: null, warnings: [] };

    const llpMatch = input.match(/^([A-Z]{3})-(\d{4})$/);
    if (llpMatch) {
      return {
        valid: true, kind: "LLP", errors: [], warnings: [],
        fields: { identifier: input, prefix: llpMatch[1], registrationNumber: llpMatch[2] }
      };
    }
    const missingHyphen = input.match(/^([A-Z]{3})(\d{4})$/);
    if (missingHyphen) {
      return { valid: false, kind: "LLP", errors: [`LLPIN is missing the hyphen. Did you mean ${missingHyphen[1]}-${missingHyphen[2]}?`], fields: null, warnings: [] };
    }
    const malformedLlpin = input.match(/^([A-Z]{3})-(.*)$/);
    if (malformedLlpin) {
      return { valid: false, kind: "LLP", errors: [`LLPIN needs 4 digits after the hyphen; found "${malformedLlpin[2]}".`], fields: null, warnings: [] };
    }

    const errors = [];
    const warnings = [];
    if (input.length !== 21) {
      if (/^[LU]/.test(input)) {
        errors.push(`CIN length: "${input}" has ${input.length} characters; expected 21.`);
      } else {
        errors.push(`"${input}" isn't recognised. Expected a CIN (21 characters) or an LLPIN (AAA-1234).`);
      }
    } else {
      if (!/^[LU]$/.test(input[0])) errors.push(`Position 1: "${input[0]}" must be L or U.`);
      const industryError = digitFieldError("Positions 2-6", input.slice(1, 6), 2, 5);
      if (industryError) errors.push(industryError);
      const roc = input.slice(6, 8);
      if (!ROC_NAMES[roc]) errors.push(`Positions 7-8: "${roc}" is not a recognised ROC code.`);
      const yearText = input.slice(8, 12);
      const yearError = digitFieldError("Positions 9-12", yearText, 9, 4);
      if (yearError) {
        errors.push(yearError);
      } else if (Number(yearText) < 1850 || Number(yearText) > new Date().getFullYear()) {
        errors.push(`Positions 9-12: "${yearText}" must be between 1850 and ${new Date().getFullYear()}.`);
      }
      const companyType = input.slice(12, 15);
      if (!COMPANY_TYPE_NAMES[companyType]) errors.push(`Positions 13-15: "${companyType}" is not a recognised company type.`);
      const registrationNumber = input.slice(15, 21);
      const registrationError = digitFieldError("Positions 16-21", registrationNumber, 16, 6);
      if (registrationError) errors.push(registrationError);
      if (registrationNumber === "000000") warnings.push("Positions 16-21: registration number is 000000.");
      if (input[0] === "L" && companyType === "PTC") warnings.push("Position 1 and positions 13-15: listed status with private company type (PTC).");
    }

    if (errors.length) return { valid: false, kind: input.length === 21 ? "CIN" : null, errors, fields: null, warnings };
    return {
      valid: true, kind: "Company", errors: [], warnings,
      fields: {
        identifier: input,
        listingStatus: input[0] === "L" ? "listed" : "unlisted",
        industryCode: input.slice(1, 6),
        rocCode: input.slice(6, 8),
        stateName: ROC_NAMES[input.slice(6, 8)],
        incorporationYear: Number(input.slice(8, 12)),
        companyType: input.slice(12, 15),
        companyTypeName: COMPANY_TYPE_NAMES[input.slice(12, 15)],
        registrationNumber: input.slice(15, 21)
      }
    };
  };
});
