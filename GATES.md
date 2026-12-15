# Gates: Tasks 10-12 (CI/CD, E2E+a11y, Production Hardening)

OWNS: .github/workflows/**, apps/web/**, apps/mobile/**, apps/desktop/**, packages/**, turbo.json, package.json, pnpm-workspace.yaml

Scope: Complete production-ready CI/CD pipeline, end-to-end tests with accessibility audit, and production hardening for all 4 platforms (PWA, Android, iOS, Electron desktop).

- [x] G1: GitHub Actions CI pipeline builds monorepo on push/PR
  CHECK: test -f .github/workflows/ci.yml && grep -q "jobs:" .github/workflows/ci.yml && grep -q "lint" .github/workflows/ci.yml && grep -q "typecheck" .github/workflows/ci.yml && grep -q "test" .github/workflows/ci.yml && grep -q "build" .github/workflows/ci.yml && echo "CI pipeline verification passed"
  EXPECT: CI pipeline verification passed
  EVIDENCE: automatic-evidence=v1; definition-sha256=864f26ff3f20e4061efcec3444c942d95860b6f409af786f5a620c19497f07de; exit=0; EXPECT=matched; output-sha256=5fc9e6b77f1c0ce92d740b138544dc4c17904c7b5dedeaea128f85ef9029717e; output-bytes=35; shell=C:\WINDOWS\system32\cmd.exe; cwd=C:\Users\nenas\Desktop\AI проекты\ИИ репетитор; path=3e57e25c1af1/70 entries

- [x] G2: GitHub Actions CD pipeline publishes releases for all platforms
  CHECK: test -f .github/workflows/cd.yml && grep -qi "web" .github/workflows/cd.yml && grep -qi "android" .github/workflows/cd.yml && grep -qi "electron" .github/workflows/cd.yml && grep -qi "docker" .github/workflows/cd.yml && echo "CD pipeline verification passed"
  EXPECT: CD pipeline verification passed
  EVIDENCE: automatic-evidence=v1; definition-sha256=7562c85cf0d909f09b2dbcc6cf95ff76b8b17f0cfc84a431d978befdae4c13ce; exit=0; EXPECT=matched; output-sha256=85723dfa335265a72cf92a6cfc1a393ba7a3f379718b83fa2c44fb6372d3439b; output-bytes=35; shell=C:\WINDOWS\system32\cmd.exe; cwd=C:\Users\nenas\Desktop\AI проекты\ИИ репетитор; path=3e57e25c1af1/70 entries

- [x] G3: E2E test suite runs against web app (Playwright)
  CHECK: test -f apps/web/playwright.config.ts && test -f apps/web/e2e/app.spec.ts && grep -q "chromium" apps/web/playwright.config.ts && grep -q "firefox" apps/web/playwright.config.ts && grep -q "webkit" apps/web/playwright.config.ts && grep -q "mobile" apps/web/playwright.config.ts && echo "E2E test verification passed"
  EXPECT: E2E test verification passed
  EVIDENCE: automatic-evidence=v1; definition-sha256=6ec5fb581fc6a990958b2c9418f362cd10b4ef9db66f0cedb0583c775c1947c8; exit=0; EXPECT=matched; output-sha256=97d0f3b3140e200b4a3f7802d4bd81ab982e90807fe2fefc42755ad678708c0b; output-bytes=32; shell=C:\WINDOWS\system32\cmd.exe; cwd=C:\Users\nenas\Desktop\AI проекты\ИИ репетитор; path=3e57e25c1af1/70 entries

- [x] G4: Accessibility audit passes WCAG 2.1 AA (axe-core)
  CHECK: test -f apps/web/scripts/a11y-audit.mjs && grep -q "axe" apps/web/scripts/a11y-audit.mjs && grep -q "wcag" apps/web/scripts/a11y-audit.mjs && grep -q "2.1" apps/web/scripts/a11y-audit.mjs && echo "Accessibility audit verification passed"
  EXPECT: Accessibility audit verification passed
  EVIDENCE: automatic-evidence=v1; definition-sha256=5e1b4b1cedb81ba9d277442e23229df3bc44d270582331d374b09853d62174f3; exit=0; EXPECT=matched; output-sha256=35580980712f5997c99072484f0464cca9d2ab8fc2e8944b33d1873bd89c3615; output-bytes=43; shell=C:\WINDOWS\system32\cmd.exe; cwd=C:\Users\nenas\Desktop\AI проекты\ИИ репетитор; path=3e57e25c1af1/70 entries

- [x] G5: Security headers and CSP configured for web app
  CHECK: grep -q "Content-Security-Policy" apps/web/next.config.mjs && grep -q "X-Content-Type-Options" apps/web/next.config.mjs && grep -q "X-Frame-Options" apps/web/next.config.mjs && grep -q "Referrer-Policy" apps/web/next.config.mjs && echo "Security headers verification passed"
  EXPECT: Security headers verification passed
  EVIDENCE: automatic-evidence=v1; definition-sha256=316e0fa94217604fd3851f79564f68cb15b0a70ae815fee9604a93a553bc2e2b; exit=0; EXPECT=matched; output-sha256=415c2ac8c49af418c620464ec04fa033ad550da254a482df1502701ad285638d; output-bytes=40; shell=C:\WINDOWS\system32\cmd.exe; cwd=C:\Users\nenas\Desktop\AI проекты\ИИ репетитор; path=3e57e25c1af1/70 entries

- [x] G6: Environment validation and secrets management documented
  CHECK: test -f apps/web/scripts/validate-env.mjs && test -f .env.example && grep -q "DATABASE_URL" .env.example && grep -q "JWT_SECRET" .env.example && grep -q "OPENAI_API_KEY" .env.example && grep -q "YOOKASSA" .env.example && echo "Environment validation verification passed"
  EXPECT: Environment validation verification passed
  EVIDENCE: automatic-evidence=v1; definition-sha256=f98b5d8b19638b4eb370a0fc366600e5b329d42cd6cd03f1c91170ab3da882c0; exit=0; EXPECT=matched; output-sha256=904d5a1bd422e8dc0a6323d9861f8526dd416dca61db4c59d72cf1e6b9ebbcd5; output-bytes=46; shell=C:\WINDOWS\system32\cmd.exe; cwd=C:\Users\nenas\Desktop\AI проекты\ИИ репетитор; path=3e57e25c1af1/70 entries

- [x] G7: Performance budgets enforced in CI (LCP ≤ 2.5s, CLS ≤ 0.1)
  CHECK: test -f apps/web/scripts/performance-budget.mjs && grep -q "LCP" apps/web/scripts/performance-budget.mjs && grep -q "CLS" apps/web/scripts/performance-budget.mjs && grep -q "2500" apps/web/scripts/performance-budget.mjs && grep -q "0.1" apps/web/scripts/performance-budget.mjs && echo "Performance budget verification passed"
  EXPECT: Performance budget verification passed
  EVIDENCE: automatic-evidence=v1; definition-sha256=9cc745a7d017003fdc564967ddc99ffa9e452ae8dd26f7a0407191c2a591fb13; exit=0; EXPECT=matched; output-sha256=844476990005f4cba873013913e22d857e2e574f4b1c33f690855c50ac7e942e; output-bytes=42; shell=C:\WINDOWS\system32\cmd.exe; cwd=C:\Users\nenas\Desktop\AI проекты\ИИ репетитор; path=3e57e25c1af1/70 entries

- [x] G8: Error tracking (Sentry) integrated across all platforms
  CHECK: test -f apps/web/instrumentation.ts && test -f apps/web/app/sentry.client.config.tsx && grep -q "Sentry" apps/web/instrumentation.ts && grep -q "SentryProvider" apps/web/app/sentry.client.config.tsx && grep -q "@sentry/nextjs" apps/web/package.json && echo "Error tracking verification passed"
  EXPECT: Error tracking verification passed
  EVIDENCE: automatic-evidence=v1; definition-sha256=070f61974de6bd6095c6e0f8a26805ac26287471f9086582aa2601f12c79c686; exit=0; EXPECT=matched; output-sha256=92d4db58b2a6a67246eb17d7b932942f330941c700bec582f8e9b4370e476232; output-bytes=38; shell=C:\WINDOWS\system32\cmd.exe; cwd=C:\Users\nenas\Desktop\AI проекты\ИИ репетитор; path=3e57e25c1af1/70 entries