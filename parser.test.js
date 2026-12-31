const assert = require("node:assert/strict");
const parseIdentifier = require("./parser");

const validCin = `U12345MH2020PTC123456`;

const cases = [
  ["empty input", "", false, ["Input is required."]],
  ["valid company decodes fields", validCin, true, []],
  ["lowercase input is normalized", validCin.toLowerCase(), true, []],
  ["valid LLP", "abc-1234", true, []],
  ["wrong length", "U12345MH2020PTC12345", false, ['CIN length: "U12345MH2020PTC12345" has 20 characters; expected 21.']],
  ["unknown state code", "U12345ZZ2020PTC123456", false, ['Positions 7-8: "ZZ" is not a recognised ROC code.']],
  ["future year", `U12345MH${new Date().getFullYear() + 1}PTC123456`, false, [`Positions 9-12: "${new Date().getFullYear() + 1}" is a future year.`]],
  ["unknown company type", "U12345MH2020XYZ123456", false, ['Positions 13-15: "XYZ" is not a recognised company type.']],
  ["missing LLPIN hyphen", "AAA1234", false, ["LLPIN is missing the hyphen. Did you mean AAA-1234?"]],
  ["wrong ROC value is shown", "U12345XX2020PTC123456", false, ['Positions 7-8: "XX" is not a recognised ROC code.']],
  ["letter O in digit field gives position", "U72900MH2O16PTC281055", false, ["Position 10: letter O cannot be used where a digit is required.", 'Positions 9-12: "2O16" must contain 4 digits.']],
  ["decoded names", "U12345MH2020PTC123456", true, []]
];

for (const [name, input, valid, errors] of cases) {
  const result = parseIdentifier(input);
  assert.equal(result.valid, valid, name);
  assert.deepEqual(result.errors, errors, name);
}

assert.equal(parseIdentifier(validCin).kind, "Company");
assert.deepEqual(parseIdentifier(validCin).fields, {
  identifier: validCin,
  listingStatus: "unlisted",
  industryCode: "12345",
  rocCode: "MH",
  stateName: "Maharashtra",
  incorporationYear: 2020,
  companyType: "PTC",
  companyTypeName: "private",
  registrationNumber: "123456"
});
assert.equal(parseIdentifier("abc-1234").kind, "LLP");
assert.deepEqual(parseIdentifier("abc-1234").fields, {
  identifier: "ABC-1234",
  prefix: "ABC",
  registrationNumber: "1234"
});

console.log(`Passed ${cases.length} parser cases.`);
