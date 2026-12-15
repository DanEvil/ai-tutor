#!/usr/bin/env node
/**
 * Environment validation script
 * Ensures all required environment variables are set before starting the app
 */

const REQUIRED_VARS = [
  // Database
  'DATABASE_URL',
  
  // Auth
  'JWT_SECRET',
  'BCRYPT_PEPPER',
  
  // AI
  'OPENAI_API_KEY',
  
  // Payments (YooKassa)
  'YOOKASSA_SHOP_ID',
  'YOOKASSA_SECRET_KEY',
  'YOOKASSA_WEBHOOK_SECRET',
  
  // App
  'NEXT_PUBLIC_APP_URL',
  'NEXT_PUBLIC_WS_URL',
];

const OPTIONAL_VARS = [
  'SENTRY_DSN',
  'SENTRY_AUTH_TOKEN',
  'SENTRY_ORG',
  'SENTRY_PROJECT',
  'REDIS_URL',
  'UPSTASH_REDIS_REST_URL',
  'UPSTASH_REDIS_REST_TOKEN',
];

function validateEnv() {
  console.log('🔍 Validating environment variables...\n');
  
  const missing = [];
  const empty = [];
  const valid = [];
  
  for (const varName of REQUIRED_VARS) {
    const value = process.env[varName];
    if (value === undefined) {
      missing.push(varName);
    } else if (value.trim() === '') {
      empty.push(varName);
    } else {
      valid.push(varName);
    }
  }
  
  console.log(`✅ Valid (${valid.length}): ${valid.join(', ') || 'none'}`);
  
  if (empty.length > 0) {
    console.log(`⚠️  Empty but defined (${empty.length}): ${empty.join(', ')}`);
  }
  
  if (missing.length > 0) {
    console.log(`\n❌ Missing required variables (${missing.length}):`);
    for (const name of missing) {
      console.log(`   - ${name}`);
    }
    console.log('\n📝 See .env.example for reference');
    process.exit(1);
  }
  
  console.log('\n✅ All required environment variables are set');
  
  if (OPTIONAL_VARS.some(v => process.env[v])) {
    const setOptional = OPTIONAL_VARS.filter(v => process.env[v]);
    console.log(`\n📋 Optional variables set (${setOptional.length}): ${setOptional.join(', ')}`);
  }
  
  // Validate specific formats
  validateFormats();
}

function validateFormats() {
  const errors = [];
  const warnings = [];
  
  // DATABASE_URL format
  const dbUrl = process.env.DATABASE_URL;
  if (dbUrl && !dbUrl.startsWith('postgresql://') && !dbUrl.startsWith('postgres://')) {
    warnings.push('DATABASE_URL should start with postgresql:// or postgres://');
  }
  
  // JWT_SECRET length
  const jwtSecret = process.env.JWT_SECRET;
  if (jwtSecret && jwtSecret.length < 32) {
    errors.push('JWT_SECRET should be at least 32 characters long');
  }
  
  // YooKassa credentials
  const shopId = process.env.YOOKASSA_SHOP_ID;
  const secretKey = process.env.YOOKASSA_SECRET_KEY;
  if (shopId && !/^\d+$/.test(shopId)) {
    warnings.push('YOOKASSA_SHOP_ID should be numeric');
  }
  if (secretKey && !secretKey.startsWith('live_') && !secretKey.startsWith('test_')) {
    warnings.push('YOOKASSA_SECRET_KEY should start with live_ or test_');
  }
  
  // URLs
  const appUrl = process.env.NEXT_PUBLIC_APP_URL;
  if (appUrl && !appUrl.startsWith('https://')) {
    warnings.push('NEXT_PUBLIC_APP_URL should use HTTPS in production');
  }
  
  const wsUrl = process.env.NEXT_PUBLIC_WS_URL;
  if (wsUrl && !wsUrl.startsWith('wss://')) {
    warnings.push('NEXT_PUBLIC_WS_URL should use WSS in production');
  }
  
  if (errors.length > 0) {
    console.log('\n❌ Validation errors:');
    for (const error of errors) {
      console.log(`   - ${error}`);
    }
    process.exit(1);
  }
  
  if (warnings.length > 0) {
    console.log('\n⚠️  Warnings:');
    for (const warning of warnings) {
      console.log(`   - ${warning}`);
    }
  }
  
  console.log('\n✅ Environment validation passed');
}

validateEnv();