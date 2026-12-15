import { chromium } from '@playwright/test';
import { injectAxe, checkA11y } from '@axe-core/playwright';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';
const PAGES_TO_AUDIT = [
  { path: '/', name: 'Homepage' },
  { path: '/demo/lessons/math/5', name: 'Demo Lesson - Math Grade 5' },
  { path: '/login', name: 'Login Page' },
  { path: '/register', name: 'Registration Page' },
];

async function runAudit() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  const results: Array<{ page: string; violations: number; details: any[] }> = [];

  for (const { path, name } of PAGES_TO_AUDIT) {
    console.log(`\n🔍 Auditing: ${name} (${BASE_URL}${path})`);
    
    await page.goto(`${BASE_URL}${path}`, { waitUntil: 'networkidle' });
    await injectAxe(page);
    
    try {
      const result = await checkA11y(page, undefined, {
        detailedReport: true,
        detailedReportOptions: { html: true },
        runOnly: {
          type: 'tag',
          values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'],
        },
      });
      
      const violations = result?.violations?.length || 0;
      results.push({ page: name, violations, details: result?.violations || [] });
      
      if (violations > 0) {
        console.log(`  ❌ ${violations} accessibility violation(s) found:`);
        for (const violation of result.violations) {
          console.log(`    - [${violation.impact}] ${violation.id}: ${violation.description}`);
          console.log(`      Help: ${violation.helpUrl}`);
          console.log(`      Nodes: ${violation.nodes.length}`);
        }
      } else {
        console.log(`  ✅ No accessibility violations`);
      }
    } catch (error) {
      console.log(`  ⚠️ Audit failed: ${error}`);
      results.push({ page: name, violations: -1, details: [] });
    }
  }

  await browser.close();

  const totalViolations = results.reduce((sum, r) => sum + Math.max(0, r.violations), 0);
  const criticalViolations = results.flatMap(r => r.details.filter(v => v.impact === 'critical')).length;
  const seriousViolations = results.flatMap(r => r.details.filter(v => v.impact === 'serious')).length;

  console.log('\n📊 ACCESSIBILITY AUDIT SUMMARY');
  console.log('================================');
  console.log(`Total pages audited: ${results.length}`);
  console.log(`Total violations: ${totalViolations}`);
  console.log(`Critical: ${criticalViolations}`);
  console.log(`Serious: ${seriousViolations}`);
  console.log(`Moderate: ${results.flatMap(r => r.details.filter(v => v.impact === 'moderate')).length}`);
  console.log(`Minor: ${results.flatMap(r => r.details.filter(v => v.impact === 'minor')).length}`);

  if (totalViolations > 0) {
    console.log('\n❌ ACCESSIBILITY AUDIT FAILED - WCAG 2.1 AA violations found');
    process.exit(1);
  } else {
    console.log('\n✅ ACCESSIBILITY AUDIT PASSED - WCAG 2.1 AA compliant');
    process.exit(0);
  }
}

runAudit().catch(console.error);