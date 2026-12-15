package gw.lob.cp.forms

uses gw.testharness.v3.GUnitTestClass

class Form_CG2147_Test extends GUnitTestClass {
  function testFormAttachesForVA() {
    var period = createCommercialPropertySubmission("VA", "Employment Practices Liability Exclusion")
    assertTrue("Expected CG 21 47 (12 26) to attach",
               period.Forms.hasMatch(\ f -> f.FormNumber == "CG 21 47"))
  }
}