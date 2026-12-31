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
    PTC: "private", PLC: "public", OPC: "one person", NPL: "Section 8 not-for-profit",
    GOI: "central government", SGC: "state government",
    FTC: "private subsidiary of a foreign company", GAP: "public, limited by guarantee",
    GAT: "private, limited by guarantee", ULL: "public, unlimited liability",
    ULT: "private, unlimited liability", FLC: "meaning unconfirmed"
  };

  function digitFieldError(label, value, startPosition, expectedLength) {
    const errors = [];
    for (let i = 0; i < value.length; i += 1) {
      if (value[i] === "O") errors.push(`Position ${startPosition + i}: letter O cannot be used where a digit is required.`);
    }
    if (!new RegExp(`^\\d{${expectedLength}}$`).test(value)) {
      errors.push(`${label}: "${value}" must contain ${expectedLength} digits.`);
    }
    return errors;
  }

  return function parseIdentifier(line) {
    const input = typeof line === "string" ? line.trim().toUpperCase() : "";
    if (!input) return { valid: false, kind: null, errors: ["Input is required."], fields: null };

    const llpMatch = input.match(/^([A-Z]{3})-(\d{4})$/);
    if (llpMatch) {
      return {
        valid: true, kind: "LLP", errors: [],
        fields: { identifier: input, prefix: llpMatch[1], registrationNumber: llpMatch[2] }
      };
    }
    const missingHyphen = input.match(/^([A-Z]{3})(\d{4})$/);
    if (missingHyphen) {
      return { valid: false, kind: "LLP", errors: [`LLPIN is missing the hyphen. Did you mean ${missingHyphen[1]}-${missingHyphen[2]}?`], fields: null };
    }

    const errors = [];
    if (input.length !== 21) {
      errors.push(`CIN length: "${input}" has ${input.length} characters; expected 21.`);
    } else {
      if (!/^[LU]$/.test(input[0])) errors.push(`Position 1: "${input[0]}" must be L or U.`);
      errors.push(...digitFieldError("Positions 2-6", input.slice(1, 6), 2, 5));
      const roc = input.slice(6, 8);
      if (!ROC_NAMES[roc]) errors.push(`Positions 7-8: "${roc}" is not a recognised ROC code.`);
      const yearText = input.slice(8, 12);
      errors.push(...digitFieldError("Positions 9-12", yearText, 9, 4));
      if (/^\d{4}$/.test(yearText) && Number(yearText) > new Date().getFullYear()) {
        errors.push(`Positions 9-12: "${yearText}" is a future year.`);
      }
      const companyType = input.slice(12, 15);
      if (!COMPANY_TYPE_NAMES[companyType]) errors.push(`Positions 13-15: "${companyType}" is not a recognised company type.`);
      errors.push(...digitFieldError("Positions 16-21", input.slice(15, 21), 16, 6));
    }

    if (errors.length) return { valid: false, kind: input.length === 21 ? "CIN" : null, errors, fields: null };
    return {
      valid: true, kind: "Company", errors: [],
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
