# AI Tutor for Schoolchildren — PWA/iOS/Android/Web + YooKassa Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a cross-platform AI tutor for schoolchildren (PWA for iOS, APK for Android, web for desktop) with subscription payments via YooKassa, based on learnharness architecture (Next.js 16 + React 19 + Electron + TypeScript).

**Architecture:** Monorepo with Next.js standalone output for web/PWA, Capacitor for iOS/Android native builds, shared React components. Electron wrapper for desktop app. YooKassa webhook-driven subscription backend in Next.js API routes. learnharness agent/skill system adapted for tutoring pedagogy.

**Tech Stack:** Next.js 16 (App Router, standalone), React 19, TypeScript 5.6, Tailwind CSS 4, Capacitor 6 (iOS/Android), Electron 44 (desktop), YooKassa SDK, Prisma + PostgreSQL (auth/subscriptions), Zustand (state), TanStack Query (server state), next-pwa (Service Worker), lucide-react (icons).

**Spec:** This plan implements the requirements in the user request; no separate spec document exists.

## Global Constraints

- Node.js ≥ 22 (Next.js 16 requirement)
- iOS target: iOS 16+ (Capacitor 6 min), Xcode 15+ for build
- Android target: API 24+ (Android 7.0), minSdk 24, targetSdk 34
- PWA: Service Worker with offline-first for lessons, cache-first for assets
- YooKassa: test mode first, then production; webhook signature verification mandatory
- AGPL-3.0 license compliance (learnharness base)
- All user data encrypted at rest (lessons, progress, payments)
- Russian language primary, English secondary (i18n ready)
- COPPA/FERPA considerations for schoolchildren data

## Review Focus

1. **Payment webhook replay/idempotency** — duplicate YooKassa notifications must not double-charge or double-grant subscription; test with identical webhook payload sent twice
2. **Offline lesson progress sync** — PWA indexedDB writes during offline must merge correctly when online; test flight mode → complete lesson → reconnect
3. **Capacitor plugin permissions** — iOS microphone (voice answers), Android storage (lesson downloads), push notifications; test permission denial flows
4. **Subscription state race conditions** — concurrent webhook + manual refresh + app resume must converge to single source of truth; test rapid toggle
5. **Electron auto-updater + code signing** — macOS notarization / Windows EV cert pipeline must not ship broken updates; test staged rollout

---

### Task 1: Repo Scaffold & Core Config

**Files:**
- Create: `package.json` (monorepo workspaces: `apps/web`, `apps/mobile`, `apps/desktop`, `packages/shared`, `packages/db`, `packages/payments`)
- Create: `turbo.json` (Turborepo config for build/dev/test pipelines)
- Create: `tsconfig.base.json` (strict, path aliases `@shared/*`, `@db/*`, `@payments/*`)
- Create: `tailwind.config.ts` (shared theme, dark mode class)
- Create: `.env.example` (all required env vars documented)
- Create: `docker-compose.yml` (PostgreSQL, Redis for dev)
- Modify: `apps/web/next.config.ts` (standalone, PWA, Capacitor copy)
- Test: `apps/web/__tests__/config.test.ts`

**Interfaces:**
- Consumes: —
- Produces: `workspace:*` package names, shared TypeScript paths, dev Docker services

- [ ] **Step 1.1: Write failing test for workspace resolution**

```typescript
// apps/web/__tests__/config.test.ts
import { resolve } from 'path'
import { fileURLToPath } from 'url'
const __dirname = fileURLToPath(new URL('.', import.meta.url))
test('workspace packages resolve via tsconfig paths', () => {
  expect(resolve(__dirname, '../../packages/shared')).toContain('packages/shared')
})
```

- [ ] **Step 1.2: Run test to verify it fails**  
  Run: `pnpm --filter web test -- config.test.ts`  
  Expected: FAIL (packages don't exist yet)

- [ ] **Step 1.3: Create monorepo scaffold files**  
  Create `package.json` with workspaces, `turbo.json`, `tsconfig.base.json`, `tailwind.config.ts`, `.env.example`, `docker-compose.yml`  
  Use pnpm 9+ workspaces, Turborepo 2 for build orchestration

- [ ] **Step 1.4: Create web app Next.js config**  
  In `apps/web/next.config.ts`: output: 'standalone', next-pwa with runtimeCaching for lessons/assets, experimental.proxyClientMaxBodySize for YooKassa webhooks, serverExternalPackages: ['@prisma/client']

- [ ] **Step 1.5: Run test to verify it passes**  
  Run: `pnpm --filter web test -- config.test.ts`  
  Expected: PASS

- [ ] **Step 1.6: Commit**  
  `git add . && git commit -m "chore: monorepo scaffold with Turborepo, Next.js standalone, PWA config"`

---

### Task 2: Database Schema & Prisma Setup

**Files:**
- Create: `packages/db/prisma/schema.prisma` (User, Subscription, Lesson, Progress, Payment, Subject, Grade models)
- Create: `packages/db/src/client.ts` (PrismaClient singleton with extension for soft deletes)
- Create: `packages/db/src/migrations/` (initial migration)
- Create: `packages/db/__tests__/schema.test.ts`
- Modify: `docker-compose.yml` (add prisma migrate deploy to healthcheck)

**Interfaces:**
- Consumes: `workspace:packages/shared` (types)
- Produces: `PrismaClient` type, `User`, `Subscription`, `Lesson`, `Progress`, `Payment` models, `DATABASE_URL` env

- [ ] **Step 2.1: Write failing test for Prisma client**

```typescript
// packages/db/__tests__/schema.test.ts
import { PrismaClient } from '@prisma/client'
test('Prisma client instantiates with all models', () => {
  const client = new PrismaClient()
  expect(client.user).toBeDefined()
  expect(client.subscription).toBeDefined()
  expect(client.lesson).toBeDefined()
  expect(client.progress).toBeDefined()
  expect(client.payment).toBeDefined()
})
```

- [ ] **Step 2.2: Run test to verify it fails**  
  Run: `pnpm --filter db test -- schema.test.ts`  
  Expected: FAIL (schema.prisma missing)

- [ ] **Step 2.3: Define Prisma schema**  
  Models: User (id, email, passwordHash, name, grade, subjects[], role, createdAt), Subscription (id, userId, yookassaCustomerId, yookassaSubscriptionId, status, currentPeriodEnd, plan), Lesson (id, subject, grade, topic, content, difficulty, order, xpReward), Progress (id, userId, lessonId, completedAt, score, attempts), Payment (id, userId, yookassaPaymentId, amount, currency, status, metadata, createdAt)

- [ ] **Step 2.4: Generate Prisma client & run migration**  
  `pnpm --filter db exec prisma generate && pnpm --filter db exec prisma migrate dev --name init`

- [ ] **Step 2.5: Run test to verify it passes**  
  Run: `pnpm --filter db test -- schema.test.ts`  
  Expected: PASS

- [ ] **Step 2.6: Commit**  
  `git add packages/db && git commit -m "feat(db): Prisma schema for users, subscriptions, lessons, progress, payments"`

---

### Task 3: Authentication & User Management

**Files:**
- Create: `packages/shared/src/auth/password.ts` (bcrypt hash/verify, pepper from env)
- Create: `packages/shared/src/auth/jwt.ts` (jose sign/verify, 15m access / 30d refresh, rotation)
- Create: `apps/web/app/api/auth/register/route.ts` (POST: email, password, name, grade → 201 + cookies)
- Create: `apps/web/app/api/auth/login/route.ts` (POST: email, password → 201 + cookies)
- Create: `apps/web/app/api/auth/refresh/route.ts` (POST: refresh token → new access)
- Create: `apps/web/app/api/auth/me/route.ts` (GET: current user from access token)
- Create: `apps/web/middleware.ts` (protect /dashboard/*, /lessons/*, validate access token)
- Create: `apps/web/__tests__/auth.test.ts`
- Test: `apps/web/__tests__/auth.test.ts`

**Interfaces:**
- Consumes: `PrismaClient`, `JWT_SECRET`, `BCRYPT_PEPPER`, `DATABASE_URL`
- Produces: `register()`, `login()`, `refresh()`, `me()` handlers, `auth` middleware, `UserSession` type

- [ ] **Step 3.1: Write failing auth tests**

```typescript
// apps/web/__tests__/auth.test.ts
import { POST as register } from '@/app/api/auth/register/route'
test('register creates user and sets auth cookies', async () => {
  const req = new Request('http://localhost', {
    method: 'POST',
    body: JSON.stringify({ email: 'test@test.ru', password: 'pass123', name: 'Test', grade: 5 })
  })
  const res = await register(req)
  expect(res.status).toBe(201)
  expect(res.headers.get('set-cookie')).toContain('access_token=')
})
```

- [ ] **Step 3.2: Run test to verify it fails**  
  Run: `pnpm --filter web test -- auth.test.ts`  
  Expected: FAIL (routes missing)

- [ ] **Step 3.3: Implement password hashing & JWT**  
  bcrypt 12 rounds + pepper, jose ES256 keys from env, httpOnly secure sameSite=lax cookies

- [ ] **Step 3.4: Implement auth API routes**  
  Register: unique email check, hash password, create User + empty Subscription (trial), set cookies  
  Login: verify password, rotate refresh token, set cookies  
  Refresh: validate refresh token, issue new access + refresh pair  
  Me: validate access token, return user + subscription status

- [ ] **Step 3.5: Implement middleware protection**  
  Match `/dashboard/:path*`, `/lessons/:path*`, `/profile/:path*` — validate access token, redirect to `/login` on failure

- [ ] **Step 3.6: Run test to verify it passes**  
  Run: `pnpm --filter web test -- auth.test.ts`  
  Expected: PASS

- [ ] **Step 3.7: Commit**  
  `git add packages/shared/src/auth apps/web/app/api/auth apps/web/middleware.ts apps/web/__tests__/auth.test.ts && git commit -m "feat(auth): register, login, refresh, me + middleware protection"`

---

### Task 4: YooKassa Payments Integration

**Files:**
- Create: `packages/payments/src/yookassa/client.ts` (YooKassa SDK wrapper, idempotency keys)
- Create: `packages/payments/src/yookassa/webhook.ts` (signature verification, event handlers)
- Create: `apps/web/app/api/payments/create-subscription/route.ts` (POST: planId → YooKassa payment URL)
- Create: `apps/web/app/api/payments/webhook/route.ts` (POST: YooKassa notifications → update Subscription)
- Create: `apps/web/app/api/payments/cancel/route.ts` (POST: cancel current subscription)
- Create: `apps/web/app/api/payments/portal/route.ts` (POST: YooKassa customer portal URL)
- Create: `packages/payments/__tests__/yookassa.test.ts`
- Create: `apps/web/__tests__/payments.test.ts`

**Interfaces:**
- Consumes: `YOOKASSA_SHOP_ID`, `YOOKASSA_SECRET_KEY`, `YOOKASSA_WEBHOOK_SECRET`, `PrismaClient`, `UserSession`
- Produces: `createSubscription()`, `handleWebhook()`, `cancelSubscription()`, `customerPortal()` functions, `PaymentStatus` enum

- [ ] **Step 4.1: Write failing payment tests**

```typescript
// packages/payments/__tests__/yookassa.test.ts
import { verifyWebhookSignature } from '../src/yookassa/webhook'
test('verifyWebhookSignature rejects invalid signature', () => {
  const payload = JSON.stringify({ event: 'payment.succeeded' })
  expect(verifyWebhookSignature(payload, 'invalid-sig', 'secret')).toBe(false)
})
test('verifyWebhookSignature accepts valid HMAC-SHA256', () => {
  const payload = JSON.stringify({ event: 'payment.succeeded' })
  const crypto = require('crypto')
  const sig = crypto.createHmac('sha256', 'secret').update(payload).digest('base64')
  expect(verifyWebhookSignature(payload, sig, 'secret')).toBe(true)
})
```

- [ ] **Step 4.2: Run test to verify it fails**  
  Run: `pnpm --filter payments test -- yookassa.test.ts`  
  Expected: FAIL (module missing)

- [ ] **Step 4.3: Implement YooKassa client & webhook verification**  
  `@a2seven/yookassa` SDK, idempotency key = `userId:planId:timestamp`, HMAC-SHA256 webhook signature verification (base64), replay protection via processed event IDs in Redis

- [ ] **Step 4.4: Implement create-subscription endpoint**  
  Validate planId (monthly/annual), create YooKassa payment with `save_payment_method=true`, `capture=true`, return `confirmation.confirmation_url`

- [ ] **Step 4.5: Implement webhook handler**  
  Events: `payment.succeeded` → create/update Subscription (active, period_end), `payment.canceled`/`refund.succeeded` → Subscription.status=canceled, `subscription.canceled` → Subscription.status=canceled; idempotent via `event_id` dedup table

- [ ] **Step 4.6: Implement cancel & portal endpoints**  
  Cancel: call YooKassa cancel subscription, update local status  
  Portal: create YooKassa customer portal session, return URL

- [ ] **Step 4.7: Run tests to verify they pass**  
  Run: `pnpm --filter payments test && pnpm --filter web test -- payments.test.ts`  
  Expected: PASS

- [ ] **Step 4.8: Commit**  
  `git add packages/payments apps/web/app/api/payments && git commit -m "feat(payments): YooKassa subscription create, webhook, cancel, portal"`

---

### Task 5: Lesson Content System & AI Tutor Core

**Files:**
- Create: `packages/shared/src/lessons/types.ts` (Lesson, Question, Answer, Subject, Grade, Difficulty types)
- Create: `packages/shared/src/lessons/loader.ts` (load lessons from JSON/MDX files in `content/lessons/`)
- Create: `content/lessons/` (folder structure: subject/grade/topic/lesson.mdx with frontmatter)
- Create: `apps/web/app/api/lessons/route.ts` (GET: list lessons with filters)
- Create: `apps/web/app/api/lessons/[id]/route.ts` (GET: single lesson + questions)
- Create: `apps/web/app/api/lessons/[id]/submit/route.ts` (POST: answer → AI evaluation + XP)
- Create: `packages/shared/src/ai/tutor.ts` (system prompt, evaluateAnswer(), generateHint(), adaptDifficulty())
- Create: `apps/web/__tests__/lessons.test.ts`
- Create: `packages/shared/__tests__/tutor.test.ts`

**Interfaces:**
- Consumes: `PrismaClient` (Progress), `OPENAI_API_KEY` / `ANTHROPIC_API_KEY` (configurable provider), `UserSession`
- Produces: `Lesson[]`, `LessonDetail`, `evaluateAnswer(question, userAnswer) → { correct, score, feedback, xp }`, `generateHint(question, attempts) → string`

- [ ] **Step 5.1: Write failing lesson & tutor tests**

```typescript
// packages/shared/__tests__/tutor.test.ts
import { evaluateAnswer } from '../src/ai/tutor'
test('evaluateAnswer returns correct=true for exact match', async () => {
  const result = await evaluateAnswer('Столица Франции?', 'Париж')
  expect(result.correct).toBe(true)
  expect(result.score).toBeGreaterThanOrEqual(80)
})
test('evaluateAnswer returns xpReward for correct answer', async () => {
  const result = await evaluateAnswer('2+2=', '4')
  expect(result.xp).toBeGreaterThan(0)
})
```

- [ ] **Step 5.2: Run test to verify it fails**  
  Run: `pnpm --filter shared test -- tutor.test.ts`  
  Expected: FAIL (tutor.ts missing)

- [ ] **Step 5.3: Define lesson content structure & loader**  
  MDX frontmatter: `id`, `subject`, `grade`, `topic`, `difficulty` (1-5), `order`, `xpReward`, `questions[]` (type: choice/text/voice, prompt, answer, hints[])

- [ ] **Step 5.4: Implement AI tutor evaluation**  
  System prompt: "Ты — داعمный учитель для школьника {grade} класса. Оценивай мягко, давай подсказки, не ставь двоек."  
  Use structured output (zod) for `{ correct: boolean, score: 0-100, feedback: string, xp: number }`  
  Fallback: keyword matching if LLM unavailable

- [ ] **Step 5.5: Implement lesson API routes**  
  List: filter by subject, grade, difficulty; pagination  
  Detail: return lesson + questions (shuffle choices)  
  Submit: validate answer, call tutor, save Progress, return result + next lesson recommendation

- [ ] **Step 5.6: Run tests to verify they pass**  
  Run: `pnpm --filter shared test -- tutor.test.ts && pnpm --filter web test -- lessons.test.ts`  
  Expected: PASS

- [ ] **Step 5.7: Commit**  
  `git add packages/shared/src/lessons packages/shared/src/ai content/lessons apps/web/app/api/lessons && git commit -m "feat(lessons): content loader, AI tutor evaluation, lesson APIs"`

---

### Task 6: Web UI — Dashboard, Lessons, Profile, Payments

**Files:**
- Create: `apps/web/app/(dashboard)/layout.tsx` (sidebar nav, user menu)
- Create: `apps/web/app/(dashboard)/page.tsx` (dashboard: streak, XP, next lesson, subscription status)
- Create: `apps/web/app/(dashboard)/lessons/page.tsx` (lesson library with filters)
- Create: `apps/web/app/(dashboard)/lessons/[id]/page.tsx` (lesson player: question renderer, answer input, feedback, progress)
- Create: `apps/web/app/(dashboard)/profile/page.tsx` (subscription management, payment history, cancel/portal buttons)
- Create: `apps/web/components/ui/` (Button, Card, Input, Select, Badge, Progress, Skeleton — from shadcn/ui pattern)
- Create: `apps/web/components/lesson/` (QuestionCard, AnswerInput, FeedbackModal, XPToast)
- Create: `apps/web/lib/queryClient.ts` (TanStack Query provider, mutation hooks)
- Create: `apps/web/lib/store.ts` (Zustand: user, subscription, offline queue)
- Create: `apps/web/__tests__/ui.test.tsx`

**Interfaces:**
- Consumes: `/api/lessons`, `/api/auth/me`, `/api/payments/*`, `UserSession`, `Subscription`
- Produces: Dashboard, LessonLibrary, LessonPlayer, Profile pages, reusable UI components, React Query hooks

- [ ] **Step 6.1: Write failing UI component test**

```typescript
// apps/web/__tests__/ui.test.tsx
import { render, screen } from '@testing-library/react'
import { QuestionCard } from '@/components/lesson/QuestionCard'
test('QuestionCard renders question and choice inputs', () => {
  render(<QuestionCard question={{ id: '1', type: 'choice', prompt: '2+2?', choices: ['3','4','5'], correctIndex: 1 }} />)
  expect(screen.getByText('2+2?')).toBeInTheDocument()
  expect(screen.getByRole('radio', { name: '4' })).toBeInTheDocument()
})
```

- [ ] **Step 6.2: Run test to verify it fails**  
  Run: `pnpm --filter web test -- ui.test.tsx`  
  Expected: FAIL (components missing)

- [ ] **Step 6.3: Build base UI component library**  
  Button (variants, sizes, loading), Card, Input, Select, Badge, Progress, Skeleton, Toast — Tailwind + class-variance-authority, Radix primitives where needed

- [ ] **Step 6.4: Implement lesson player components**  
  QuestionCard (choice/text/voice types), AnswerInput (text, radio, voice recorder), FeedbackModal (correct/incorrect, hint, next), XPToast (animate + sound)

- [ ] **Step 6.5: Implement pages with data fetching**  
  Dashboard: `useUser()`, `useSubscription()`, `useNextLesson()`  
  LessonLibrary: `useLessons({ subject, grade })` with infinite scroll  
  LessonPlayer: `useLesson(id)`, `useSubmitAnswer()` mutation, optimistic updates  
  Profile: `useSubscription()`, `usePaymentHistory()`, mutations for cancel/portal

- [ ] **Step 6.6: Run tests to verify they pass**  
  Run: `pnpm --filter web test -- ui.test.tsx`  
  Expected: PASS

- [ ] **Step 6.7: Commit**  
  `git add apps/web/app/(dashboard) apps/web/components apps/web/lib && git commit -m "feat(web): dashboard, lesson library, player, profile + UI components"`

---

### Task 7: PWA Configuration (iOS + Android)

**Files:**
- Modify: `apps/web/next.config.ts` (add next-pwa config: registerType: 'autoUpdate', runtimeCaching strategies)
- Create: `apps/web/public/manifest.json` (name, short_name, icons 72-512, start_url, display: standalone, theme_color, background_color, categories: ['education'])
- Create: `apps/web/public/sw.js` (custom SW for lesson offline: cache-first lessons, network-first API, background sync for progress)
- Create: `apps/web/app/offline/page.tsx` (offline fallback UI)
- Create: `apps/web/__tests__/pwa.test.ts`
- Modify: `apps/web/app/layout.tsx` (link manifest, apple-mobile-web-app-* meta tags)

**Interfaces:**
- Consumes: `next-pwa`, Workbox, lesson content static assets
- Produces: installable PWA, offline lesson access, background sync for progress

- [ ] **Step 7.1: Write failing PWA test**

```typescript
// apps/web/__tests__/pwa.test.ts
test('manifest.json has required PWA fields', async () => {
  const res = await fetch('/manifest.json')
  const manifest = await res.json()
  expect(manifest.name).toBeDefined()
  expect(manifest.icons.length).toBeGreaterThanOrEqual(4)
  expect(manifest.display).toBe('standalone')
  expect(manifest.start_url).toBe('/')
})
```

- [ ] **Step 7.2: Run test to verify it fails**  
  Run: `pnpm --filter web test -- pwa.test.ts`  
  Expected: FAIL (manifest missing)

- [ ] **Step 7.3: Configure next-pwa with Workbox**  
  `runtimeCaching`: lessons (cacheFirst, maxAge 30d), API (networkFirst, maxEntries 100), images (cacheFirst), fonts (cacheFirst)  
  `navigateFallback: '/offline'` for SPA routes

- [ ] **Step 7.4: Create manifest.json & icons**  
  Generate icons 72, 96, 128, 144, 152, 192, 384, 512 from SVG source; `maskable: true` for Android adaptive icons

- [ ] **Step 7.5: Add iOS meta tags & custom SW**  
  `<link rel="apple-touch-icon">`, `apple-mobile-web-app-capable`, `apple-mobile-web-app-status-bar-style`, `apple-mobile-web-app-title`  
  Custom SW: `backgroundSync` tag for progress submissions, `indexedDB` queue for offline answers

- [ ] **Step 7.6: Run test to verify it passes**  
  Run: `pnpm --filter web test -- pwa.test.ts`  
  Expected: PASS

- [ ] **Step 7.7: Commit**  
  `git add apps/web/next.config.ts apps/web/public/manifest.json apps/web/public/sw.js apps/web/app/offline apps/web/app/layout.tsx && git commit -m "feat(pwa): manifest, Service Worker, offline lessons, iOS meta tags"`

---

### Task 8: Capacitor iOS & Android Apps

**Files:**
- Create: `apps/mobile/capacitor.config.ts` (appId: com.aitutor.app, appName: 'AI Репетитор', webDir: '../../apps/web/.next/standalone', server: { url: 'https://aitutor.ru' })
- Create: `apps/mobile/ios/` (Xcode project via `cap add ios`)
- Create: `apps/mobile/android/` (Gradle project via `cap add android`)
- Create: `apps/mobile/capacitor.plugins.ts` (Camera, Microphone, Filesystem, PushNotifications, LocalNotifications, SplashScreen, StatusBar, Keyboard, Haptics, App, Device, Network)
- Create: `apps/mobile/src/plugins/voice-recorder.ts` (Capacitor plugin wrapper for Web Speech API / native audio)
- Create: `apps/mobile/src/plugins/offline-sync.ts` (background sync via Capacitor Background Runner / WorkManager)
- Create: `apps/mobile/__tests__/capacitor.test.ts`
- Modify: `package.json` (scripts: `mobile:build`, `mobile:ios`, `mobile:android`, `mobile:sync`)

**Interfaces:**
- Consumes: `apps/web` standalone build, Capacitor 6 plugins, Xcode 15 / Android SDK 34
- Produces: `ios/App/App.xcworkspace`, `android/app/build/outputs/apk/release/app-release.apk`, `mobile:sync` copies web build to native projects

- [ ] **Step 8.1: Write failing Capacitor config test**

```typescript
// apps/mobile/__tests__/capacitor.test.ts
import { CapacitorConfig } from '@capacitor/cli'
const config: CapacitorConfig = require('../capacitor.config.ts').default
test('capacitor config has correct appId and webDir', () => {
  expect(config.appId).toBe('com.aitutor.app')
  expect(config.webDir).toContain('apps/web/.next/standalone')
})
```

- [ ] **Step 8.2: Run test to verify it fails**  
  Run: `pnpm --filter mobile test -- capacitor.test.ts`  
  Expected: FAIL (config missing)

- [ ] **Step 8.3: Initialize Capacitor projects**  
  `pnpm --filter mobile exec cap init com.aitutor.app "AI Репетитор" --web-dir=../../apps/web/.next/standalone`  
  `pnpm --filter mobile exec cap add ios`  
  `pnpm --filter mobile exec cap add android`

- [ ] **Step 8.4: Configure iOS (Xcode)**  
  `Info.plist`: NSCameraUsageDescription, NSMicrophoneUsageDescription, NSPhotoLibraryAddUsageDescription  
  Signing & Capabilities: Push Notifications, Background Modes (remote-notification, background-fetch)  
  Deployment Target: iOS 16.0

- [ ] **Step 8.5: Configure Android (Gradle)**  
  `AndroidManifest.xml`: CAMERA, RECORD_AUDIO, INTERNET, ACCESS_NETWORK_STATE, POST_NOTIFICATIONS, FOREGROUND_SERVICE  
  `build.gradle`: minSdk 24, targetSdk 34, compileSdk 34, signingConfig for release  
  `MainActivity.kt`: enable `setMixedContentMode`, `setDomStorageEnabled`

- [ ] **Step 8.6: Implement native plugins**  
  Voice recorder: Web Speech API fallback + native iOS/Android audio recording via Capacitor plugin  
  Offline sync: Background Runner (iOS) / WorkManager (Android) for progress queue flush

- [ ] **Step 8.7: Add build scripts & test**  
  `mobile:build` → `next build && cap sync`  
  `mobile:ios` → `cap open ios`  
  `mobile:android` → `cap open android`  
  Run: `pnpm --filter mobile test -- capacitor.test.ts`  
  Expected: PASS

- [ ] **Step 8.8: Commit**  
  `git add apps/mobile && git commit -m "feat(mobile): Capacitor iOS/Android projects with plugins, voice, offline sync"`

---

### Task 9: Electron Desktop App

**Files:**
- Create: `apps/desktop/electron/main.ts` (BrowserWindow, autoUpdater, menu, tray, protocol handling)
- Create: `apps/desktop/electron/preload.ts` (contextBridge: ipcRenderer, nodeAPI for fs/path)
- Create: `apps/desktop/electron/updater.ts` (electron-updater: checkForUpdates, autoDownload, onUpdateDownloaded)
- Create: `apps/desktop/forge.config.ts` (Electron Forge: makerSquirrel, makerDMG, makerDeb, makerRpm, publisher: GitHub)
- Create: `apps/desktop/package.json` (name: @aitutor/desktop, main: electron/main.cjs, scripts: dev, build, package, make)
- Create: `apps/desktop/__tests__/electron.test.ts`
- Modify: `apps/web/next.config.ts` (ensure standalone output works for Electron `file://` protocol)

**Interfaces:**
- Consumes: `apps/web` standalone build, `electron-updater`, `electron-builder` / Forge, code signing certs (macOS Developer ID, Windows EV)
- Produces: `dist/@aitutor-desktop-<version>.dmg`, `.exe`, `.AppImage`, `.deb`, `.rpm`; auto-update via GitHub Releases

- [ ] **Step 9.1: Write failing Electron main test**

```typescript
// apps/desktop/__tests__/electron.test.ts
import { app, BrowserWindow } from 'electron'
test('main.ts creates BrowserWindow with correct preload', () => {
  // Mock app.whenReady, verify BrowserWindow constructor args
  expect(BrowserWindow).toHaveBeenCalledWith(expect.objectContaining({
    webPreferences: { preload: expect.stringContaining('preload'), contextIsolation: true }
  }))
})
```

- [ ] **Step 9.2: Run test to verify it fails**  
  Run: `pnpm --filter desktop test -- electron.test.ts`  
  Expected: FAIL (main.ts missing)

- [ ] **Step 9.3: Implement Electron main process**  
  Single BrowserWindow, load `file://${join(__dirname, '../.next/standalone/index.html')}`  
  Preload: expose `ipcRenderer.invoke('fs:read')`, `ipcRenderer.invoke('path:join')` for lesson exports  
  Menu: app menu (View, Window, Help), tray icon with "Show/Hide/Quit"  
  Protocol: register `aitutor://` for deep links from email/web

- [ ] **Step 9.4: Implement auto-updater**  
  `electron-updater` with GitHub Releases provider, `autoDownload: true`, `allowPrerelease: false`  
  Check on startup + every 4h; notify via toast + tray; install on quit

- [ ] **Step 9.5: Configure Electron Forge makers**  
  macOS: DMG + notarization (APPLE_KEYCHAIN_PROFILE, APPLE_TEAM_ID)  
  Windows: Squirrel (NSIS) + EV code sign (CSC_LINK, CSC_KEY_PASSWORD)  
  Linux: AppImage + deb + rpm

- [ ] **Step 9.6: Run test to verify it passes**  
  Run: `pnpm --filter desktop test -- electron.test.ts`  
  Expected: PASS

- [ ] **Step 9.7: Commit**  
  `git add apps/desktop && git commit -m "feat(desktop): Electron app with auto-updater, tray, protocol, Forge makers"`

---

### Task 10: CI/CD Pipeline (GitHub Actions)

**Files:**
- Create: `.github/workflows/ci.yml` (lint, typecheck, test, build web)
- Create: `.github/workflows/cd-web.yml` (deploy web to Vercel/Netlify on main)
- Create: `.github/workflows/cd-mobile.yml` (build iOS .ipa / Android .aab, upload to TestFlight/Play Console)
- Create: `.github/workflows/cd-desktop.yml` (build Electron, sign, notarize, create GitHub Release)
- Create: `.github/workflows/cd-db.yml` (prisma migrate deploy on main)
- Create: `.github/dependabot.yml` (weekly dependency updates)
- Create: `.github/actions/setup-node/action.yml` (shared Node/pnpm setup)
- Create: `.github/actions/setup-mobile/action.yml` (Xcode, Android SDK, CocoaPods, Gradle)

**Interfaces:**
- Consumes: All app builds, secrets (VERCEL_TOKEN, APP_STORE_CONNECT_KEY, PLAY_SERVICE_ACCOUNT, GH_TOKEN, CSC_LINK, APPLE_*)
- Produces: Deployed web, TestFlight builds, Play Console bundles, GitHub Releases with signed artifacts

- [ ] **Step 10.1: Write failing CI test (smoke)**

```yaml
# .github/workflows/ci.yml (excerpt)
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: ./.github/actions/setup-node
      - run: pnpm install --frozen-lockfile
      - run: pnpm turbo run test
```

- [ ] **Step 10.2: Create workflows**  
  CI: `pnpm turbo run lint typecheck test build` (cache node_modules, .next, .turbo)  
  CD Web: `vercel --prod` or Netlify CLI  
  CD Mobile iOS: `xcodebuild -workspace ios/App.xcworkspace -scheme App -archivePath build.xcarchive archive && xcodebuild -exportArchive ...` → `xcrun altool --upload-app`  
  CD Mobile Android: `./gradlew bundleRelease` → `fastlane supply`  
  CD Desktop: `pnpm --filter desktop make` → `gh release create` with artifacts

- [ ] **Step 10.3: Configure secrets in GitHub repo**  
  Required: `DATABASE_URL`, `JWT_SECRET`, `BCRYPT_PEPPER`, `OPENAI_API_KEY`, `YOOKASSA_*`, `VERCEL_TOKEN`, `APP_STORE_CONNECT_API_KEY`, `PLAY_SERVICE_ACCOUNT_JSON`, `CSC_LINK`, `CSC_KEY_PASSWORD`, `APPLE_KEYCHAIN_PROFILE`, `APPLE_TEAM_ID`, `GH_TOKEN`

- [ ] **Step 10.4: Trigger first CI run & verify**  
  Push to main → check Actions tab → all jobs green

- [ ] **Step 10.5: Commit**  
  `git add .github && git commit -m "ci: GitHub Actions CI/CD for web, mobile (iOS/Android), desktop"`

---

### Task 11: E2E Tests & Accessibility

**Files:**
- Create: `apps/web/e2e/` (Playwright tests: auth.flow, lesson.flow, payment.flow, offline.flow, pwa.install)
- Create: `apps/mobile/e2e/` (Detox tests: iOS/Android lesson complete, voice answer, push notification)
- Create: `apps/desktop/e2e/` (Playwright + Electron: app launch, auto-update, tray, protocol)
- Create: `.github/workflows/e2e.yml` (run on PR, scheduled nightly)
- Create: `apps/web/__tests__/a11y.test.ts` (axe-core: color contrast, keyboard nav, ARIA labels)

**Interfaces:**
- Consumes: Built apps, test accounts (YooKassa test mode), Playwright, Detox, axe-core
- Produces: E2E test reports, accessibility audit, CI gate

- [ ] **Step 11.1: Write failing E2E auth test**

```typescript
// apps/web/e2e/auth.spec.ts
import { test, expect } from '@playwright/test'
test('register → login → dashboard', async ({ page }) => {
  await page.goto('/register')
  await page.fill('[name=email]', 'e2e@test.ru')
  await page.fill('[name=password]', 'pass123')
  await page.fill('[name=name]', 'E2E User')
  await page.selectOption('[name=grade]', '5')
  await page.click('button[type=submit]')
  await expect(page).toHaveURL('/dashboard')
  await expect(page.locator('text=E2E User')).toBeVisible()
})
```

- [ ] **Step 11.2: Run test to verify it fails**  
  Run: `pnpm --filter web exec playwright test e2e/auth.spec.ts`  
  Expected: FAIL (pages not built)

- [ ] **Step 11.3: Implement Playwright E2E suites**  
  Auth: register, login, logout, password reset  
  Lesson: start lesson, answer questions, get feedback, earn XP, next lesson  
  Payment: subscribe (test card), cancel, portal, webhook simulation  
  Offline: go offline, complete lesson, go online, verify sync  
  PWA: install prompt, standalone mode, icon splash

- [ ] **Step 11.4: Implement Detox mobile E2E**  
  iOS/Android: lesson complete with voice answer, push notification tap → deep link, background sync

- [ ] **Step 11.5: Implement Electron E2E**  
  App launch, menu/tray, auto-update check, `aitutor://` protocol

- [ ] **Step 11.6: Add accessibility tests**  
  `axe-core` on all dashboard/lesson/profile pages: contrast ≥ 4.5:1, focus visible, ARIA labels on inputs/buttons, heading hierarchy

- [ ] **Step 11.7: Run all E2E & a11y tests**  
  Run: `pnpm turbo run e2e && pnpm --filter web test -- a11y.test.ts`  
  Expected: PASS

- [ ] **Step 11.8: Commit**  
  `git add apps/web/e2e apps/mobile/e2e apps/desktop/e2e .github/workflows/e2e.yml apps/web/__tests__/a11y.test.ts && git commit -m "test: E2E (Playwright, Detox, Electron) + a11y audit"`

---

### Task 12: Production Hardening & Launch Checklist

**Files:**
- Create: `docs/LAUNCH_CHECKLIST.md` (pre-launch verification steps)
- Create: `apps/web/app/robots.txt` (disallow /api, /dashboard)
- Create: `apps/web/app/sitemap.ts` (dynamic sitemap for public pages)
- Create: `apps/web/middleware.ts` (add rate limiting: auth 10/min, payments 5/min, lessons 60/min)
- Create: `packages/shared/src/monitoring/sentry.ts` (Sentry init for web/mobile/desktop)
- Create: `packages/shared/src/monitoring/logger.ts` (pino structured logs, correlation IDs)
- Modify: `docker-compose.yml` (production: PostgreSQL, Redis, Nginx reverse proxy)
- Create: `scripts/backup-db.sh` (daily pg_dump to S3/R2)
- Create: `scripts/restore-db.sh` (point-in-time recovery test)

**Interfaces:**
- Consumes: All production secrets, Sentry DSN, S3/R2 credentials, domain TLS certs
- Produces: Hardened production deploy, monitoring, backups, rollback procedures

- [ ] **Step 12.1: Write launch checklist**

```markdown
# Launch Checklist
- [ ] YooKassa production mode (test → live keys)
- [ ] Domain DNS: aitutor.ru → Vercel/Cloudflare
- [ ] TLS certificates (Let's Encrypt / Cloudflare)
- [ ] Sentry DSN configured for all 3 platforms
- [ ] Rate limiting enabled on all API routes
- [ ] Database backups verified (restore test passed)
- [ ] iOS TestFlight build approved by Apple
- [ ] Android Play Console internal testing track live
- [ ] Electron code signing certificates valid (macOS notarization, Windows EV)
- [ ] Auto-update channels configured (stable/beta)
- [ ] Legal: Privacy Policy, Terms of Service, COPPA compliance page
- [ ] Support email / Telegram bot connected
```

- [ ] **Step 12.2: Implement production middleware & monitoring**  
  Rate limit: `@upstash/ratelimit` + Redis, different limits per route group  
  Sentry: `@sentry/nextjs`, `@sentry/react-native` (Capacitor), `@sentry/electron`  
  Logger: pino + pretty transport dev, JSON production

- [ ] **Step 12.3: Configure production Docker Compose**  
  Nginx: SSL termination, gzip, CSP headers, proxy to Next.js standalone  
  PostgreSQL: `wal_level=replica`, `max_wal_senders=10` for streaming replication  
  Redis: `maxmemory 256mb`, `maxmemory-policy allkeys-lru`

- [ ] **Step 12.4: Verify backup/restore scripts**  
  Run `./scripts/backup-db.sh` → check S3 object  
  Run `./scripts/restore-db.sh` on staging → verify data integrity

- [ ] **Step 12.5: Final commit & tag**  
  `git add . && git commit -m "chore: production hardening, monitoring, backups, launch checklist"`  
  `git tag -a v1.0.0 -m "AI Tutor v1.0.0 — PWA, iOS, Android, Desktop + YooKassa"`

---

## Execution Handoff

Plan complete and saved to `docs/superpowers/plans/2026-12-13-ai-tutor-pwa-mobile-web.md`. Please review the plan. Which execution approach would you prefer?

- **Subagent-driven** - A fresh subagent implements each task and a fresh reviewer checks it before the next one starts, then a whole-branch review at the end. Most thorough; costs a fresh context per task and per review.
- **Native** - I implement every task myself in this session, the way this harness runs work, then one fresh reviewer on the most capable model checks the whole branch. Cheapest and fastest; no independent review until the end. Runs well with a mid-tier session model, since the plan carries the design.

**For this plan I recommend Subagent-driven**, because the 12 tasks have clear but interdependent interfaces (db → auth → payments → lessons → UI → PWA → mobile → desktop), and a shipped mistake in payments or auth would be costly. Does the plan capture what you want, and which approach should we use?