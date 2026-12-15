#!/usr/bin/env node
/**
 * Performance budget checker
 * Uses Lighthouse CI to enforce performance budgets
 */

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const BUDGETS = {
  // Core Web Vitals
  LCP: 2500, // ms (2.5s)
  CLS: 0.1,
  FID: 100, // ms
  TTFB: 600, // ms
  INP: 200, // ms
  
  // Resource budgets
  totalByteWeight: 500 * 1024, // 500 KB
  scriptByteWeight: 170 * 1024, // 170 KB
  cssByteWeight: 50 * 1024, // 50 KB
  fontByteWeight: 50 * 1024, // 50 KB
  imageByteWeight: 300 * 1024, // 300 KB
  thirdPartyByteWeight: 100 * 1024, // 100 KB
  
  // Counts
  totalRequests: 50,
  thirdPartyRequests: 10,
};

const PAGES_TO_TEST = [
  { url: '/', name: 'Homepage' },
  { url: '/demo/lessons/math/5', name: 'Demo Lesson' },
];

async function runLighthouse(url: string) {
  const outputPath = path.join(process.cwd(), 'lighthouse-report.json');
  
  try {
    execSync(
      `npx lighthouse ${url} --output=json --output-path=${outputPath} --chrome-flags="--headless --no-sandbox --disable-gpu" --quiet`,
      { stdio: 'pipe', timeout: 120000 }
    );
    
    const report = JSON.parse(fs.readFileSync(outputPath, 'utf-8'));
    return report;
  } catch (error) {
    console.error(`❌ Lighthouse failed for ${url}:`, error);
    return null;
  }
}

function checkBudget(report: any, pageName: string): { passed: boolean; violations: string[] } {
  const violations: string[] = [];
  const audits = report.audits;
  const categories = report.categories;
  
  // Core Web Vitals
  if (audits['largest-contentful-paint']?.numericValue > BUDGETS.LCP) {
    violations.push(`LCP: ${Math.round(audits['largest-contentful-paint'].numericValue)}ms > ${BUDGETS.LCP}ms`);
  }
  
  if (audits['cumulative-layout-shift']?.numericValue > BUDGETS.CLS) {
    violations.push(`CLS: ${audits['cumulative-layout-shift'].numericValue.toFixed(3)} > ${BUDGETS.CLS}`);
  }
  
  if (audits['first-input-delay']?.numericValue > BUDGETS.FID) {
    violations.push(`FID: ${Math.round(audits['first-input-delay'].numericValue)}ms > ${BUDGETS.FID}ms`);
  }
  
  if (audits['time-to-first-byte']?.numericValue > BUDGETS.TTFB) {
    violations.push(`TTFB: ${Math.round(audits['time-to-first-byte'].numericValue)}ms > ${BUDGETS.TTFB}ms`);
  }
  
  if (audits['interaction-to-next-paint']?.numericValue > BUDGETS.INP) {
    violations.push(`INP: ${Math.round(audits['interaction-to-next-paint'].numericValue)}ms > ${BUDGETS.INP}ms`);
  }
  
  // Resource budgets
  const bytes = audits['total-byte-weight']?.numericValue || 0;
  if (bytes > BUDGETS.totalByteWeight) {
    violations.push(`Total size: ${Math.round(bytes / 1024)}KB > ${BUDGETS.totalByteWeight / 1024}KB`);
  }
  
  const scriptBytes = audits['script-byte-weight']?.numericValue || 0;
  if (scriptBytes > BUDGETS.scriptByteWeight) {
    violations.push(`Script size: ${Math.round(scriptBytes / 1024)}KB > ${BUDGETS.scriptByteWeight / 1024}KB`);
  }
  
  const cssBytes = audits['css-byte-weight']?.numericValue || 0;
  if (cssBytes > BUDGETS.cssByteWeight) {
    violations.push(`CSS size: ${Math.round(cssBytes / 1024)}KB > ${BUDGETS.cssByteWeight / 1024}KB`);
  }
  
  const requests = audits['resource-summary']?.details?.items?.filter((r: any) => r.resourceType === 'Script').length || 0;
  if (requests > BUDGETS.totalRequests) {
    violations.push(`Total requests: ${requests} > ${BUDGETS.totalRequests}`);
  }
  
  return { passed: violations.length === 0, violations };
}

async function main() {
  const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
  
  console.log('🏁 PERFORMANCE BUDGET CHECK');
  console.log('============================\n');
  console.log(`Testing against: ${baseUrl}\n`);
  
  let allPassed = true;
  const allViolations: Array<{ page: string; violations: string[] }> = [];
  
  for (const page of PAGES_TO_TEST) {
    console.log(`🔍 Testing: ${page.name} (${baseUrl}${page.url})`);
    
    const report = await runLighthouse(`${baseUrl}${page.url}`);
    if (!report) {
      allPassed = false;
      allViolations.push({ page: page.name, violations: ['Lighthouse failed to run'] });
      continue;
    }
    
    const { passed, violations } = checkBudget(report, page.name);
    
    if (passed) {
      console.log(`  ✅ ${page.name} - All budgets met`);
    } else {
      allPassed = false;
      allViolations.push({ page, violations });
      console.log(`  ❌ ${page.name} - Budget violations:`);
      for (const v of violations) {
        console.log(`    - ${v}`);
      }
    }
  }
  
  console.log('\n📊 PERFORMANCE BUDGET SUMMARY');
  console.log('==============================');
  
  if (allPassed) {
    console.log('✅ ALL PERFORMANCE BUDGETS MET');
    process.exit(0);
  } else {
    console.log('❌ PERFORMANCE BUDGETS EXCEEDED');
    for (const { page, violations } of allViolations) {
      console.log(`\n${page}:`);
      for (const v of violations) {
        console.log(`  - ${v}`);
      }
    }
    process.exit(1);
  }
}

main().catch(console.error);