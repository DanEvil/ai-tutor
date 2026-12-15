export * from './voice-recorder'
export * from './offline-sync'

import { Capacitor } from '@capacitor/core'

export function isNativePlatform(): boolean {
  return Capacitor.isNativePlatform()
}

export function getPlatform(): 'ios' | 'android' | 'web' {
  return Capacitor.getPlatform() as 'ios' | 'android' | 'web'
}

export async function requestAllPermissions(): Promise<{
  microphone: boolean
  camera: boolean
  notifications: boolean
}> {
  if (!Capacitor.isNativePlatform()) {
    // Web fallback
    const mic = await navigator.permissions.query({ name: 'microphone' as PermissionName }).catch(() => ({ state: 'denied' }))
    const cam = await navigator.permissions.query({ name: 'camera' as PermissionName }).catch(() => ({ state: 'denied' }))
    const notif = await navigator.permissions.query({ name: 'notifications' as PermissionName }).catch(() => ({ state: 'denied' }))
    return {
      microphone: mic.state === 'granted',
      camera: cam.state === 'granted',
      notifications: notif.state === 'granted',
    }
  }

  // Native permissions via Capacitor plugins
  const { Microphone } = await import('@capacitor/microphone')
  const { Camera } = await import('@capacitor/camera')
  const { PushNotifications } = await import('@capacitor/push-notifications')

  const [micPerm, camPerm, notifPerm] = await Promise.all([
    Microphone.requestPermissions(),
    Camera.requestPermissions(),
    PushNotifications.requestPermissions(),
  ])

  return {
    microphone: micPerm.microphone === 'granted',
    camera: camPerm.camera === 'granted',
    notifications: notifPerm.receive === 'granted',
  }
}

export function addAppStateListener(callback: (isActive: boolean) => void): (() => void) {
  const { App } = require('@capacitor/app')
  App.addListener('appStateChange', ({ isActive }) => callback(isActive))
  return () => App.removeAllListeners()
}

export function addNetworkListener(callback: (connected: boolean) => void): (() => void) {
  const { Network } = require('@capacitor/network')
  Network.addListener('networkStatusChange', (status) => callback(status.connected))
  return () => Network.removeAllListeners()
}