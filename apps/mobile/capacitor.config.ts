import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.aitutor.app',
  appName: 'AI Репетитор',
  webDir: '../../apps/web/.next/standalone',
  server: {
    url: 'https://aitutor.ru',
    cleartext: true,
  },
  bundledWebRuntime: false,
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      launchAutoHide: true,
      backgroundColor: '#FBF8F0',
      showSpinner: false,
    },
    StatusBar: {
      style: 'default',
      backgroundColor: '#1F5BFF',
    },
    Keyboard: {
      resize: 'body',
      style: 'light',
      resizeOnFullScreen: true,
    },
    PushNotifications: {
      presentationOptions: ['badge', 'sound', 'alert'],
    },
    LocalNotifications: {
      smallIcon: 'ic_stat_icon_config_sample',
      iconColor: '#1F5BFF',
      sound: 'beep.wav',
    },
    Haptics: {},
    App: {
      launchUrl: '/',
    },
    Device: {},
    Network: {},
    Filesystem: {
      iosDocumentStorage: 'public',
    },
    Camera: {},
    Microphone: {},
  },
  ios: {
    contentInset: 'always',
    scrollEnabled: true,
    limitsNavigationsToAppBoundDomains: true,
    scheme: 'aitutor',
  },
  android: {
    allowMixedContent: true,
    captureInput: true,
    webContentsDebuggingEnabled: false,
    overrideUserAgent: 'Mozilla/5.0 (Linux; Android 10; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36 AITutor/1.0',
    loggingBehavior: 'debug',
    backgroundColor: '#FBF8F0',
    webViewFallback: 'https://aitutor.ru',
  },
  linux: {},
}

export default config