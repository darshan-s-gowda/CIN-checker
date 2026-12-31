const assert = require("node:assert/strict");
const {validate,checkBatch} = require("./dist/checker");
for(const id of ["U01403TG2008PTC056956","U99000BR2008ULL013353","U92400GJ2008GAT052557",
  "U18101DL2008ULT172186","U72200TZ2008PTC014173","U17200PN2008PTC131318","AAA-1234"]) {
  assert.equal(validate(id).status,"Valid",id);
}
assert.equal(validate("U72200TZ2008PTC014173").state,"Tamil Nadu");
assert.equal(validate("U17200PN2008PTC131318").state,"Maharashtra");
assert.equal(validate("X17A10MH2099PLC019786",2026).errors.length,3);
assert.equal(validate("U12345ZZ2020XYZ123456").warnings.length,2);
assert.equal(validate("L17110MH1800PLC019786").status,"Needs review");
assert.equal(validate("L17110MH").entity,"Company");
assert.equal(validate("L17110MH").status,"Invalid");
for(const id of ["AAA1234","AA-1234","AAA-123","A1A-1234","AAA-12B4","AAA/1234","L17110MH1973PLC01978","A".repeat(50000)]) {
  assert.equal(validate(id).status,"Invalid");
}
assert.equal(checkBatch(" aaa-1234\r\n\nAAA-1234")[1].duplicate,1);
assert.equal(checkBatch(" \n ").length,0);
assert.equal(checkBatch("L17110MH1973PLC019786\n".repeat(10000)).length,10000);
console.log("Checks passed");
