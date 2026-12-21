import { readFileSync } from 'node:fs';
const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const quiz = readFileSync(new URL('./quiz.html', import.meta.url), 'utf8');
const readme = readFileSync(new URL('./README.md', import.meta.url), 'utf8');
let fails = 0;
const check = (name, ok) => { console.log((ok ? 'PASS' : 'FAIL') + ' ' + name); if (!ok) fails++; };

// Parse every inline script block in both pages.
for (const [name, doc] of [['index', html], ['quiz', quiz]]) {
  const blocks = [...doc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  check(name + ' has inline scripts', blocks.length > 0);
  blocks.forEach((b, i) => { try { new Function(b); check(name + ' script ' + i + ' parses', true); }
    catch (e) { check(name + ' script ' + i + ' parses: ' + e.message, false); } });
}
// Wording sweep: representative statements, zero negation constructions.
check('zero not-a constructions', !/\bnot (a|an|the)\b/i.test(html + quiz + readme));
// Sources tabulated with DOI links.
const srcBlock = html.split('const SOURCES=')[1].split('];')[0];
check('24 sources tabulated', (srcBlock.match(/^\['/gm) || []).length === 24);
check('DOI links rendered', html.includes("https://doi.org/"));
check('FLUXNET cited', html.includes('Pastorello et al. (2020)'));
check('quiz gateway client', quiz.includes('quiz-gateway.neil-hm-beckwith.workers.dev') && quiz.includes('challenges.cloudflare.com/turnstile'));
check('quiz bank server-side', !quiz.includes('const Q=') && !quiz.includes('Pastorello et al. (2020)'));
check('quiz score form consent', quiz.includes('id="scoreForm"') && quiz.includes('id="consent"'));
check('quiz build marker', quiz.includes('Flux Tower Quiz build 2026-12-20.1'));
check('README live site line', readme.includes('**Live site:** [neilbeckwith.github.io/flux-tower]'));
check('build marker present', html.includes('Build 2026-12-18.2'));
check('error banner present', html.includes('id="error"'));
check('legend unit and range', html.includes('range −30 to 15') && html.includes('µmol CO₂ m⁻² s⁻¹'));

// Model behaviour from the shipped code itself.
const model = html.split('/*MODEL-START*/')[1].split('/*MODEL-END*/')[0];
const api = new Function(model + ';return {PRESETS,CONTROLS,simulate,lt};')();
const p = { ...api.PRESETS.temperate.p };
const r = api.simulate(p);
check('48 half hours', r.rows.length === 48);
check('GPP truth positive', r.gpp > 3 && r.gpp < 15);
check('NEE identity', Math.abs(r.nee - (r.reco - r.gpp)) < 1e-9);
check('Kok biases nighttime GPP high at defaults', r.biasNT > 0);
check('daytime fit recovers GPP closer than nighttime', Math.abs(r.biasDT) < Math.abs(r.biasNT));
const noKok = api.simulate({ ...p, kok: 0, calm: 0 });
check('zero Kok and zero calm loss: nighttime near truth', Math.abs(noKok.biasNT) < 3);
const hiU = api.simulate({ ...p, ustar: 0.6 });
check('higher u* threshold retains fewer nights', hiU.kept < r.kept);
check('Lloyd-Taylor rises with temperature', api.lt(25, 280) > api.lt(10, 280));
check('12 controls with ranges', api.CONTROLS.length === 12 && api.CONTROLS.every(c => c[3] > c[2]));
check('5 presets', Object.keys(api.PRESETS).length === 5);
console.log('defaults gpp=' + r.gpp.toFixed(2) + ' gppNT=' + r.gppNT.toFixed(2) +
  ' gppDT=' + r.gppDT.toFixed(2) + ' biasNT=' + r.biasNT.toFixed(1) + '% biasDT=' + r.biasDT.toFixed(1) +
  '% kept=' + r.kept + '/' + r.night);
if (fails) { console.error(fails + ' FAILURES'); process.exit(1); }
console.log('ALL TESTS PASS');
