# CIN and LLPIN format spec
Drafted with Claude, 1 Jan 2027. Sources are mostly private sites,
not MCA. This checks format only, not whether an entity exists.

## CIN (21 characters)
| Position | Rule |
|---|---|
| 1 | L = listed, U = unlisted |
| 2-6 | 5 digits, industry (NIC) code |
| 7-8 | State / registrar (ROC) code |
| 9-12 | Year of incorporation |
| 13-15 | Company type |
| 16-21 | 6 digits, registration number |

## State / ROC codes
AN AP AR AS BR CH CT DL GA GJ HP HR JH JK KA KL LD LH MH ML MN MP
MZ NL PB PY RJ SK TN TR UP WB DN DD
Other ROCs: PN (Pune), TZ (Coimbatore)
Older/newer pairs, accept both: OR/OD, UR/UT, TG/TS
New from 16 Feb 2026 (UNCONFIRMED on MCA): DC, MR, ME, UW, WR

### Full ROC names
AN Andaman and Nicobar, AP Andhra Pradesh, AR Arunachal Pradesh, AS Assam,
BR Bihar, CH Chandigarh, CT Chhattisgarh, DL Delhi, GA Goa, GJ Gujarat,
HP Himachal Pradesh, HR Haryana, JH Jharkhand, JK Jammu and Kashmir,
KA Karnataka, KL Kerala, LD Lakshadweep, LH Ladakh, MH Maharashtra,
ML Meghalaya, MN Manipur, MP Madhya Pradesh, MZ Mizoram, NL Nagaland,
PB Punjab, PY Puducherry, RJ Rajasthan, SK Sikkim, TN Tamil Nadu,
TR Tripura, UP Uttar Pradesh, WB West Bengal, DN Dadra and Nagar Haveli,
DD Daman and Diu, PN Maharashtra (Pune), TZ Tamil Nadu (Coimbatore),
OR/OD Odisha, UR/UT Uttarakhand, TG/TS Telangana, DC Delhi,
MR Maharashtra (Mumbai-II), ME Maharashtra (Nagpur),
UW Uttar Pradesh (Noida), WR West Bengal (Kolkata-II).

## Company types
PTC private; PLC public; OPC one person; NPL Section 8 not-for-profit;
GOI central government; SGC state government;
FTC private subsidiary of a foreign company;
GAP public, limited by guarantee; GAT private, limited by guarantee;
ULL public, unlimited liability; ULT private, unlimited liability;
FLC (meaning UNCONFIRMED: sources disagree)

### Full company type names
PTC private; PLC public; OPC one person; NPL Section 8 not-for-profit;
GOI central government; SGC state government;
FTC private subsidiary of a foreign company;
GAP public, limited by guarantee; GAT private, limited by guarantee;
ULL public, unlimited liability; ULT private, unlimited liability;
FLC meaning unconfirmed.

## LLPIN
3 letters, hyphen, 4 digits (AAA-1234). No state or year encoded.

## App decisions (mine, not official rules)
- Trim spaces and uppercase before checking.
- Accept incorporation years from 1850 through the current year.
- Do not validate the industry code against a NIC list.
- Treat L with PTC and registration number 000000 as warnings, not errors.
- Do not compare the ROC code with the incorporation year; an office move keeps the old year.
- Report at most one error per malformed field, including the offending position.

## Sources
- https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html
- https://www.pib.gov.in/PressReleasePage.aspx?PRID=2210213&reg=3&lang=1
- https://www.incorpx.io/blog/llpin-llp-identification-number
