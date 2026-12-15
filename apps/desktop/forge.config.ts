import type { ForgeConfig } from '@electron-forge/shared-types'
import { MakerSquirrel } from '@electron-forge/maker-squirrel'
import { MakerDMG } from '@electron-forge/maker-dmg'
import { MakerDeb } from '@electron-forge/maker-deb'
import { MakerRpm } from '@electron-forge/maker-rpm'
import { MakerZIP } from '@electron-forge/maker-zip'
import { FusesPlugin } from '@electron-forge/plugin-fuses'
import { FuseV1Options, FuseVersion } from '@electron/fuses'
import { PublisherGithub } from '@electron-forge/publisher-github'
import { join } from 'path'
import { copyFileSync, mkdirSync, readdirSync, statSync } from 'fs'
import log from 'electron-log'

const config: ForgeConfig = {
  packagerConfig: {
    asar: true,
    icon: './resources/icon',
    executableName: 'ai-tutor',
    appBundleId: 'com.aitutor.app',
    appCategoryType: 'public.app-category.education',
    extraResource: [
      './resources/icon.png',
      './resources/icon-tray.png',
    ],
    // macOS signing
    osxSign: {},
    osxNotarize: {},
    // Windows signing
    win32metadata: {
      CompanyName: 'AI Репетитор',
      FileDescription: 'AI Репетитор для школьников',
      OriginalFilename: 'ai-tutor.exe',
      ProductName: 'AI Репетитор',
      InternalName: 'ai-tutor',
    },
    // Linux
    linux: {
      target: ['AppImage', 'deb', 'rpm'],
      category: 'Education',
      mimeTypes: ['x-scheme-handler/aitutor'],
    },
  },
  rebuildConfig: {},
  makers: [
    // Windows - Squirrel (NSIS)
    new MakerSquirrel({
      name: 'AI Репетитор',
      setupIcon: './resources/icon.ico',
      loadingGif: './resources/installer-loading.gif',
      noMsi: true,
      setupExe: 'AI-Репетитор-Setup-${version}.exe',
      certificateFile: process.env.CSC_LINK
        ? join(__dirname, 'certificates', 'cert.p12')
        : undefined,
      certificatePassword: process.env.CSC_KEY_PASSWORD,
      signWithParams: '/fd sha256 /tr http://timestamp.digicert.com /td sha256',
    }),

    // macOS - DMG
    new MakerDMG({
      name: 'AI Репетитор',
      format: 'ULFO',
      icon: './resources/icon.icns',
      background: './resources/dmg-background.png',
      windowPosition: { x: 400, y: 220 },
      windowSize: { width: 640, height: 400 },
      iconSize: 128,
      contents: [
        { x: 180, y: 170, type: 'file', path: 'AI Репетитор.app' },
        { x: 460, y: 170, type: 'link', path: '/Applications' },
      ],
      additionalDMGOptions: {
        signingIdentity: process.env.CSC_NAME || 'Developer ID Application',
      },
    }),

    // Linux - Deb
    new MakerDeb({
      name: 'ai-tutor',
      productName: 'AI Репетитор',
      genericName: 'AI Tutor',
      comment: 'AI Репетитор для школьников',
      maintainer: 'AI Репетитор Team <support@aitutor.ru>',
      homepage: 'https://aitutor.ru',
      section: 'education',
      priority: 'optional',
      icon: './resources/icon.png',
      depends: [
        'libgtk-3-0',
        'libnotify4',
        'libnss3',
        'libxss1',
        'libxtst6',
        'xdg-utils',
        'libatspi2.0-0',
        'libuuid1',
        'libappindicator3-1',
        'libsecret-1-0',
      ],
    }),

    // Linux - RPM
    new MakerRpm({
      name: 'ai-tutor',
      productName: 'AI Репетитор',
      genericName: 'AI Tutor',
      comment: 'AI Репетитор для школьников',
      maintainer: 'AI Репетитор Team <support@aitutor.ru>',
      homepage: 'https://aitutor.ru',
      license: 'AGPL-3.0',
      icon: './resources/icon.png',
      depends: [
        'gtk3',
        'libnotify',
        'nss',
        'libXScrnSaver',
        'libXtst',
        'xdg-utils',
        'at-spi2-core',
        'libuuid',
        'libappindicator-gtk3',
        'libsecret',
      ],
    }),

    // Linux - AppImage (ZIP)
    new MakerZIP({}, ['linux']),
  ],
  plugins: [
    // Fuses for security
    new FusesPlugin({
      version: FuseVersion.V1,
      [FuseV1Options.RunAsNode]: false,
      [FuseV1Options.EnableCookieEncryption]: true,
      [FuseV1Options.EnableNodeOptionsEnvironmentVariable]: false,
      [FuseV1Options.EnableNodeCliInspectArguments]: false,
      [FuseV1Options.EnableEmbeddedAsarIntegrityValidation]: true,
      [FuseV1Options.OnlyLoadAppFromAsar]: true,
    }),
  ],
  publishers: [
    new PublisherGithub({
      repository: {
        owner: 'DanEvil',
        name: 'AI-Tutor',
      },
      prerelease: false,
      draft: true,
      authToken: process.env.GH_TOKEN,
    }),
  ],
  hooks: {
    // Post-pack: copy standalone Next.js build
    postPack: async (forgeConfig) => {
      const { packager } = forgeConfig
      const appPath = packager.appPath
      const webBuildPath = join(__dirname, '../../apps/web/.next/standalone')

      // Copy web build to app resources
      await copyDirectory(webBuildPath, join(appPath, 'resources', 'web'))
    },

    // Post-make: sign artifacts (if certificates available)
    postMake: async (forgeConfig) => {
      const { artifacts } = forgeConfig
      log.info('Built artifacts:', artifacts.map((a) => a.file))
    },
  },
}

// Helper to copy directory recursively
async function copyDirectory(src: string, dest: string): Promise<void> {
  mkdirSync(dest, { recursive: true })
  const entries = readdirSync(src, { withFileTypes: true })

  for (const entry of entries) {
    const srcPath = join(src, entry.name)
    const destPath = join(dest, entry.name)

    if (entry.isDirectory()) {
      await copyDirectory(srcPath, destPath)
    } else {
      copyFileSync(srcPath, destPath)
    }
  }
}

export default config