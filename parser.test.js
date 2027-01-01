const assert = require("node:assert/strict");
const parseIdentifier = require("./parser");

const validCin = `U12345MH2020PTC123456`;

const cases = [
  ["empty input", "", false, ["Input is required."]],
  ["unrecognised text gives both expected formats", "hello", false, ['"HELLO" isn\'t recognised. Expected a CIN (21 characters) or an LLPIN (AAA-1234).']],
  ["valid company decodes fields", validCin, true, []],
  ["lowercase input is normalized", validCin.toLowerCase(), true, []],
  ["valid LLP", "abc-1234", true, []],
  ["wrong length", "U12345MH2020PTC12345", false, ['CIN length: "U12345MH2020PTC12345" has 20 characters; expected 21.']],
  ["unknown state code", "U12345ZZ2020PTC123456", false, ['Positions 7-8: "ZZ" is not a recognised ROC code.']],
  ["future year", `U12345MH${new Date().getFullYear() + 1}PTC123456`, false, [`Positions 9-12: "${new Date().getFullYear() + 1}" must be between 1850 and ${new Date().getFullYear()}.`]],
  ["unknown company type", "U12345MH2020XYZ123456", false, ['Positions 13-15: "XYZ" is not a recognised company type.']],
  ["missing LLPIN hyphen", "AAA1234", false, ["LLPIN is missing the hyphen. Did you mean AAA-1234?"]],
  ["wrong ROC value is shown", "U12345XX2020PTC123456", false, ['Positions 7-8: "XX" is not a recognised ROC code.']],
  ["letter O in digit field gives one positional error", "U72900MH2O16PTC281055", false, ['Positions 9-12: letter O cannot be used where a digit is required at position 10 (value "2O16").']],
  ["letter A in year gives one positional error", "U72900MH19A3PTC281055", false, ['Positions 9-12: "A" is not a digit at position 11 (value "19A3").']],
  ["year zero is below minimum", "L17110MH0000PLC019786", false, [`Positions 9-12: "0000" must be between 1850 and ${new Date().getFullYear()}.`]],
  ["short hyphenated LLPIN explains digit count", "AAA-123", false, ['LLPIN needs 4 digits after the hyphen; found "123".']],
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
  companyTypeName: "Private limited company",
  registrationNumber: "123456"
});
assert.equal(parseIdentifier("abc-1234").kind, "LLP");
assert.deepEqual(parseIdentifier("abc-1234").fields, {
  identifier: "ABC-1234",
  prefix: "ABC",
  registrationNumber: "1234"
});
assert.deepEqual(parseIdentifier("L17110MH1973PTC019786").warnings, [
  "Position 1 and positions 13-15: listed status with private company type (PTC)."
]);
assert.deepEqual(parseIdentifier("U17110MH1973PTC000000").warnings, [
  "Positions 16-21: registration number is 000000."
]);
assert.equal(parseIdentifier("U62011UW2016PTC123456").valid, true);
assert.deepEqual(parseIdentifier("U62011UW2016PTC123456").warnings, []);
assert.equal(parseIdentifier("L17110MH1973PLC019786").fields.companyTypeName, "Public limited company");

console.log(`Passed ${cases.length} parser cases.`);
