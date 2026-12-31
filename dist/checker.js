const states = {
  AN:"Andaman and Nicobar Islands", AP:"Andhra Pradesh", AR:"Arunachal Pradesh",
  AS:"Assam", BR:"Bihar", CH:"Chandigarh", CT:"Chhattisgarh", DD:"Daman and Diu",
  DL:"Delhi", DN:"Dadra and Nagar Haveli", GA:"Goa", GJ:"Gujarat", HP:"Himachal Pradesh",
  HR:"Haryana", JH:"Jharkhand", JK:"Jammu and Kashmir", KA:"Karnataka", KL:"Kerala",
  LD:"Lakshadweep", MH:"Maharashtra", PN:"Maharashtra", ML:"Meghalaya", MP:"Madhya Pradesh",
  MZ:"Mizoram", OR:"Odisha", PB:"Punjab", PY:"Puducherry", RJ:"Rajasthan",
  TG:"Telangana", TN:"Tamil Nadu", TZ:"Tamil Nadu", UP:"Uttar Pradesh", UR:"Uttarakhand",
  WB:"West Bengal", MN:"Manipur", NL:"Nagaland", SK:"Sikkim", TR:"Tripura"
};
const provisional = new Set(["MN","NL","SK","TR"]);
const types = {
  PLC:"Public limited", PTC:"Private limited", OPC:"One person company",
  GOI:"Central government company", SGC:"State government company",
  FTC:"Foreign private company incorporated in India",
  FLC:"Foreign public company incorporated in India", NPL:"Non-profit company",
  ULL:"Public unlimited", ULT:"Private unlimited",
  GAP:"Public guarantee and association", GAT:"Private guarantee and association"
};

function validate(input, currentYear = new Date().getFullYear()) {
  const id = input.trim().replace(/[a-z]/g, c => c.toUpperCase());
  const errors = [], warnings = [];
  const row = {id, entity:"Unknown", errors, warnings};
  if (/[^A-Z0-9-]/.test(id)) errors.push("Remove spaces or special characters inside the identifier.");
  if (id.length === 21) {
    row.entity = "Company";
    const state = id.slice(6,8), year = id.slice(8,12), type = id.slice(12,15);
    row.listing = {L:"Listed", U:"Unlisted"}[id[0]];
    if (!row.listing) errors.push("Position 1 must be L (listed) or U (unlisted).");
    if (!/^\d{5}$/.test(id.slice(1,6))) errors.push("Industry code must have five digits at positions 2–6.");
    if (!/^[A-Z]{2}$/.test(state)) errors.push("State code must have two letters at positions 7–8.");
    else {
      row.state = states[state];
      if (!row.state) warnings.push("Unknown state code " + state + " at positions 7–8. Check MCA records.");
      if (provisional.has(state)) warnings.push("Confirm the provisional state mapping for " + state + " with MCA.");
    }
    if (!/^\d{4}$/.test(year)) errors.push("Year must have four digits at positions 9–12.");
    else if (+year > currentYear) errors.push("Year " + year + " is in the future.");
    else if (+year < 1000) errors.push("Expected a four-digit incorporation year without leading zeros.");
    else if (+year < 1850) {
      row.year = year;
      warnings.push("Incorporation year " + year + " is before 1850; verify with MCA records.");
    }
    else row.year = year;
    if (!/^[A-Z]{3}$/.test(type)) errors.push("Company type must have three letters at positions 13–15.");
    else {
      row.type = types[type];
      if (!row.type) warnings.push("Unknown company type " + type + " at positions 13–15. Check MCA records.");
    }
    if (!/^\d{6}$/.test(id.slice(15))) errors.push("Registration number must end in six digits (positions 16–21).");
  } else if (id.length <= 12 && !/^[LU]\d{5}/.test(id) && (id.includes("-") || /^[A-Z]{2,4}\d/.test(id) || id.length === 8)) {
    row.entity = "LLP";
    row.type = "Limited liability partnership";
    row.listing = "Not applicable";
    row.state = row.year = "Not encoded";
    const parts = id.split("-");
    if (parts.length !== 2) errors.push("Use one hyphen after the first three letters, as in AAA-1234.");
    if (!/^[A-Z]{3}$/.test(parts.length === 1 ? id.slice(0,3) : parts[0])) errors.push("LLPIN must start with three letters.");
    if (!/^\d{4}$/.test(parts.length === 1 ? id.slice(3) : parts[1])) errors.push("LLPIN must end with four digits.");
  } else {
    if (/^[LU]\d{5}/.test(id)) row.entity = "Company";
    errors.push("Received " + id.length + " characters. Expected a 21-character CIN or an LLPIN like AAA-1234.");
  }
  row.status = errors.length ? "Invalid" : warnings.length ? "Needs review" : "Valid";
  return row;
}

function checkBatch(text) {
  const seen = new Map(), rows = [];
  text.split(/\r\n?|\n/).forEach((line,index) => {
    if (!line.trim()) return;
    const row = validate(line);
    row.line = index + 1;
    row.duplicate = seen.get(row.id);
    if (!row.duplicate) seen.set(row.id,row.line);
    rows.push(row);
  });
  return rows;
}

if (typeof module !== "undefined") module.exports = {validate,checkBatch};
