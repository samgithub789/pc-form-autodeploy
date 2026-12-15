package gw.lob.cp.forms

uses gw.forms.FormData
uses gw.forms.FormInferenceContext

class Form_CP1038_Data extends FormData {
  override function isAvailable(context : FormInferenceContext) : boolean {
    var line = context.Period.CPLine
    return line.BaseState == Jurisdiction.TC_VA
       and line.hasCoveragePattern("Water Back-Up and Sump Overflow")
  }
}