import { CapacitorConfig } from '@capacitor/cli'
const config: CapacitorConfig = require('../capacitor.config.ts').default

describe('Capacitor Config', () => {
  test('has correct appId', () => {
    expect(config.appId).toBe('com.aitutor.app')
  })

  test('has correct appName', () => {
    expect(config.appName).toBe('AI Репетитор')
  })

  test('has correct webDir pointing to web standalone build', () => {
    expect(config.webDir).toContain('apps/web/.next/standalone')
  })

  test('has server URL configured', () => {
    expect(config.server?.url).toBe('https://aitutor.ru')
  })

  test('has required plugins configured', () => {
    expect(config.plugins).toBeDefined()
    expect(config.plugins?.SplashScreen).toBeDefined()
    expect(config.plugins?.StatusBar).toBeDefined()
    expect(config.plugins?.Keyboard).toBeDefined()
    expect(config.plugins?.PushNotifications).toBeDefined()
    expect(config.plugins?.LocalNotifications).toBeDefined()
    expect(config.plugins?.Haptics).toBeDefined()
    expect(config.plugins?.App).toBeDefined()
    expect(config.plugins?.Device).toBeDefined()
    expect(config.plugins?.Network).toBeDefined()
    expect(config.plugins?.Filesystem).toBeDefined()
    expect(config.plugins?.Camera).toBeDefined()
    expect(config.plugins?.Microphone).toBeDefined()
  })

  test('iOS config has correct settings', () => {
    expect(config.ios).toBeDefined()
    expect(config.ios?.contentInset).toBe('always')
    expect(config.ios?.scheme).toBe('aitutor')
  })

  test('Android config has correct settings', () => {
    expect(config.android).toBeDefined()
    expect(config.android?.allowMixedContent).toBe(true)
    expect(config.android?.backgroundColor).toBe('#FBF8F0')
  })
})