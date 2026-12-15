package gw.lob.cp.forms

uses gw.testharness.v3.GUnitTestClass

class Form_CP1038_Test extends GUnitTestClass {
  function testFormAttachesForVA() {
    var period = createCommercialPropertySubmission("VA", "Water Back-Up and Sump Overflow")
    assertTrue("Expected CP 10 38 (09 26) to attach",
               period.Forms.hasMatch(\ f -> f.FormNumber == "CP 10 38"))
  }
}