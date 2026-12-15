import React, { useState } from 'react';

const API_BASE = 'http://127.0.0.1:8003';

export default function App() {
  const [formNumber, setFormNumber] = useState('CP 10 38');
  const [editionDate, setEditionDate] = useState('09 26');
  const [formTitle, setFormTitle] = useState('Discharge From Sewer, Drain Or Sump Endorsement');
  const [targetTab, setTargetTab] = useState('Additional Coverages');
  const [coverageTrigger, setCoverageTrigger] = useState('Water Back-Up and Sump Overflow');
  const [stateCode, setStateCode] = useState('VA');
  const [result, setResult] = useState<any>(null);
  const [running, setRunning] = useState(false);

  const loadPreset = (preset: 'ADDL' | 'EXCL') => {
    if (preset === 'ADDL') {
      setFormNumber('CP 10 38');
      setEditionDate('09 26');
      setFormTitle('Discharge From Sewer, Drain Or Sump Endorsement');
      setTargetTab('Additional Coverages');
      setCoverageTrigger('Water Back-Up and Sump Overflow');
    } else {
      setFormNumber('CG 21 47');
      setEditionDate('12 26');
      setFormTitle('Employment-Related Practices Exclusion');
      setTargetTab('Exclusions & Conditions');
      setCoverageTrigger('Employment Practices Liability Exclusion');
    }
  };

  const runPipeline = async () => {
    setRunning(true);
    const res = await fetch(`${API_BASE}/generate-and-validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        form_number: formNumber,
        edition_date: editionDate,
        form_title: formTitle,
        target_tab: targetTab,
        coverage_trigger: coverageTrigger,
        state_code: stateCode
      })
    });
    setResult(await res.json());
    setRunning(false);
  };

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', maxWidth: '1200px', margin: '0 auto', padding: '24px' }}>
      <header style={{ borderBottom: '2px solid #e2e8f0', paddingBottom: '14px' }}>
        <h1 style={{ margin: 0, fontSize: '23px', color: '#0f172a' }}>PolicyCenter Monthly Form Auto-Authoring &amp; Playwright Loop</h1>
        <p style={{ margin: '4px 0 0', color: '#64748b' }}>Monthly Requirement → Product Model XML + Gosu + GUnit → Lower-Env Deploy → Reverse Playwright UI Validation</p>
      </header>

      {/* Requirement Input Form */}
      <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '18px', marginTop: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <strong>1. Monthly Form Release Requirement Input</strong>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button onClick={() => loadPreset('ADDL')} style={{ fontSize: '12px', padding: '5px 10px', cursor: 'pointer' }}>Preset: Additional Coverage Form</button>
            <button onClick={() => loadPreset('EXCL')} style={{ fontSize: '12px', padding: '5px 10px', cursor: 'pointer' }}>Preset: Exclusion &amp; Condition Form</button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', fontSize: '13px' }}>
          <div><label>Form Number:<br/><input value={formNumber} onChange={e => setFormNumber(e.target.value)} style={{ width: '95%', padding: '6px' }} /></label></div>
          <div><label>Edition Date:<br/><input value={editionDate} onChange={e => setEditionDate(e.target.value)} style={{ width: '95%', padding: '6px' }} /></label></div>
          <div><label>Jurisdiction State:<br/><input value={stateCode} onChange={e => setStateCode(e.target.value)} style={{ width: '95%', padding: '6px' }} /></label></div>
          <div><label>PolicyCenter Target Tab:<br/>
            <select value={targetTab} onChange={e => setTargetTab(e.target.value)} style={{ width: '98%', padding: '6px' }}>
              <option value="Additional Coverages">Additional Coverages</option>
              <option value="Exclusions & Conditions">Exclusions &amp; Conditions</option>
            </select>
          </label></div>
          <div><label>Coverage Search / Trigger:<br/><input value={coverageTrigger} onChange={e => setCoverageTrigger(e.target.value)} style={{ width: '95%', padding: '6px' }} /></label></div>
          <div><label>Form Title:<br/><input value={formTitle} onChange={e => setFormTitle(e.target.value)} style={{ width: '95%', padding: '6px' }} /></label></div>
        </div>

        <button
          disabled={running}
          onClick={runPipeline}
          style={{ marginTop: '14px', background: '#2563eb', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '6px', fontWeight: 600, cursor: 'pointer' }}
        >
          {running ? 'Generating Gosu/XML, Running GUnit & Playwright...' : 'Run Single-Cycle Dev + GUnit + Playwright Pipeline'}
        </button>
      </div>

      {result && (
        <>
          {/* Generated Code Artifacts */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '14px', marginTop: '20px' }}>
            <div style={{ background: '#0f172a', color: '#e2e8f0', padding: '12px', borderRadius: '8px' }}>
              <div style={{ color: '#38bdf8', fontWeight: 700, fontSize: '12px', marginBottom: '6px' }}>Product Model XML</div>
              <pre style={{ fontSize: '11px', whiteSpace: 'pre-wrap', margin: 0 }}>{result.generated_files.product_model_xml}</pre>
            </div>
            <div style={{ background: '#0f172a', color: '#e2e8f0', padding: '12px', borderRadius: '8px' }}>
              <div style={{ color: '#38bdf8', fontWeight: 700, fontSize: '12px', marginBottom: '6px' }}>Gosu Inference Class (.gs)</div>
              <pre style={{ fontSize: '11px', whiteSpace: 'pre-wrap', margin: 0 }}>{result.generated_files.gosu_inference}</pre>
            </div>
            <div style={{ background: '#0f172a', color: '#e2e8f0', padding: '12px', borderRadius: '8px' }}>
              <div style={{ color: '#38bdf8', fontWeight: 700, fontSize: '12px', marginBottom: '6px' }}>Auto-Generated GUnit Test</div>
              <pre style={{ fontSize: '11px', whiteSpace: 'pre-wrap', margin: 0 }}>{result.generated_files.gunit_test}</pre>
            </div>
          </div>

          {/* GUnit + Playwright Verification Proof */}
          <div style={{ marginTop: '20px', padding: '16px', borderRadius: '8px', border: '2px solid #86efac', background: '#f0fdf4' }}>
            <div style={{ fontWeight: 700, color: '#166534', fontSize: '14px' }}>
              ✓ STAGE 2 GUNIT: {result.gunit_status}
            </div>
            <div style={{ fontWeight: 700, color: '#166534', fontSize: '14px', marginTop: '4px' }}>
              ✓ STAGE 3 PLAYWRIGHT UI: {result.playwright_validation.details}
            </div>
            <img
              src={`${API_BASE}/${result.playwright_validation.screenshot_artifact}?t=${Date.now()}`}
              alt="Playwright Verification"
              style={{ width: '100%', maxWidth: '820px', marginTop: '12px', borderRadius: '6px', border: '1px solid #94a3b8' }}
            />
          </div>
        </>
      )}
    </div>
  );
}
