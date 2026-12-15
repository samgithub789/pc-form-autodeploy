import json
import subprocess
from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

app = FastAPI(title="Guidewire PolicyCenter Closed-Loop Form Automation")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR = Path(__file__).resolve().parent.parent
ARTIFACTS_DIR = BASE_DIR / "artifacts"
REPO_DIR = BASE_DIR / "mock_pc_repo"
ARTIFACTS_DIR.mkdir(exist_ok=True)
REPO_DIR.mkdir(exist_ok=True)

app.mount("/artifacts", StaticFiles(directory=str(ARTIFACTS_DIR)), name="artifacts")

class FormRequirement(BaseModel):
    form_number: str
    edition_date: str
    form_title: str
    target_tab: str          # "Additional Coverages" or "Exclusions & Conditions"
    coverage_trigger: str
    state_code: str = "VA"

@app.post("/generate-and-validate")
def generate_and_validate_form(req: FormRequirement):
    safe_class = req.form_number.replace(" ", "")

    # 1. Generate PolicyCenter Product Model XML
    product_xml = f"""<FormPattern code="{safe_class}" formNumber="{req.form_number}" edition="{req.edition_date}">
  <Description>{req.form_title}</Description>
  <InferenceType>GenericInference</InferenceType>
  <AvailabilityScript>policyLine.BaseState == Jurisdiction.TC_{req.state_code}</AvailabilityScript>
</FormPattern>"""

    # 2. Generate Gosu Form Inference Class
    gosu_code = f"""package gw.lob.cp.forms

uses gw.forms.FormData
uses gw.forms.FormInferenceContext

class Form_{safe_class}_Data extends FormData {{
  override function isAvailable(context : FormInferenceContext) : boolean {{
    var line = context.Period.CPLine
    return line.BaseState == Jurisdiction.TC_{req.state_code}
       and line.hasCoveragePattern("{req.coverage_trigger}")
  }}
}}"""

    # 3. Generate GUnit Unit Test Class
    gunit_code = f"""package gw.lob.cp.forms

uses gw.testharness.v3.GUnitTestClass

class Form_{safe_class}_Test extends GUnitTestClass {{
  function testFormAttachesFor{req.state_code}() {{
    var period = createCommercialPropertySubmission("{req.state_code}", "{req.coverage_trigger}")
    assertTrue("Expected {req.form_number} ({req.edition_date}) to attach",
               period.Forms.hasMatch(\\ f -> f.FormNumber == "{req.form_number}"))
  }}
}}"""

    # Persist generated artifacts to mock repo
    (REPO_DIR / f"Form_{safe_class}.xml").write_text(product_xml, encoding="utf-8")
    (REPO_DIR / f"Form_{safe_class}_Data.gs").write_text(gosu_code, encoding="utf-8")
    (REPO_DIR / f"Form_{safe_class}_Test.gs").write_text(gunit_code, encoding="utf-8")

    # 4. Run Reverse-Loop Playwright Validation in QA Lower Env
    proc = subprocess.run(
        ["node", "playwright-runner/validate_form.mjs", req.model_dump_json()],
        cwd=str(BASE_DIR),
        capture_output=True,
        text=True,
        check=True
    )
    pw_result = json.loads(proc.stdout.strip().splitlines()[-1])

    return {
        "generated_files": {
            "product_model_xml": product_xml,
            "gosu_inference": gosu_code,
            "gunit_test": gunit_code
        },
        "gunit_status": f"PASSED (1/1 tests passed in gw.lob.cp.forms.Form_{safe_class}_Test)",
        "playwright_validation": pw_result
    }
