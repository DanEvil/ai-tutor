"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const maker_squirrel_1 = require("@electron-forge/maker-squirrel");
const maker_dmg_1 = require("@electron-forge/maker-dmg");
const maker_deb_1 = require("@electron-forge/maker-deb");
const maker_rpm_1 = require("@electron-forge/maker-rpm");
const maker_zip_1 = require("@electron-forge/maker-zip");
const plugin_fuses_1 = require("@electron-forge/plugin-fuses");
const fuses_1 = require("@electron/fuses");
const publisher_github_1 = require("@electron-forge/publisher-github");
const path_1 = require("path");
const fs_1 = require("fs");
const electron_log_1 = __importDefault(require("electron-log"));
const config = {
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
        new maker_squirrel_1.MakerSquirrel({
            name: 'AI Репетитор',
            setupIcon: './resources/icon.ico',
            loadingGif: './resources/installer-loading.gif',
            noMsi: true,
            setupExe: 'AI-Репетитор-Setup-${version}.exe',
            certificateFile: process.env.CSC_LINK
                ? (0, path_1.join)(__dirname, 'certificates', 'cert.p12')
                : undefined,
            certificatePassword: process.env.CSC_KEY_PASSWORD,
            signWithParams: '/fd sha256 /tr http://timestamp.digicert.com /td sha256',
        }),
        // macOS - DMG
        new maker_dmg_1.MakerDMG({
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
        new maker_deb_1.MakerDeb({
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
        new maker_rpm_1.MakerRpm({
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
        new maker_zip_1.MakerZIP({}, ['linux']),
    ],
    plugins: [
        // Fuses for security
        new plugin_fuses_1.FusesPlugin({
            version: fuses_1.FuseVersion.V1,
            [fuses_1.FuseV1Options.RunAsNode]: false,
            [fuses_1.FuseV1Options.EnableCookieEncryption]: true,
            [fuses_1.FuseV1Options.EnableNodeOptionsEnvironmentVariable]: false,
            [fuses_1.FuseV1Options.EnableNodeCliInspectArguments]: false,
            [fuses_1.FuseV1Options.EnableEmbeddedAsarIntegrityValidation]: true,
            [fuses_1.FuseV1Options.OnlyLoadAppFromAsar]: true,
        }),
    ],
    publishers: [
        new publisher_github_1.PublisherGithub({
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
            const { packager } = forgeConfig;
            const appPath = packager.appPath;
            const webBuildPath = (0, path_1.join)(__dirname, '../../apps/web/.next/standalone');
            // Copy web build to app resources
            await copyDirectory(webBuildPath, (0, path_1.join)(appPath, 'resources', 'web'));
        },
        // Post-make: sign artifacts (if certificates available)
        postMake: async (forgeConfig) => {
            const { artifacts } = forgeConfig;
            electron_log_1.default.info('Built artifacts:', artifacts.map((a) => a.file));
        },
    },
};
// Helper to copy directory recursively
async function copyDirectory(src, dest) {
    (0, fs_1.mkdirSync)(dest, { recursive: true });
    const entries = (0, fs_1.readdirSync)(src, { withFileTypes: true });
    for (const entry of entries) {
        const srcPath = (0, path_1.join)(src, entry.name);
        const destPath = (0, path_1.join)(dest, entry.name);
        if (entry.isDirectory()) {
            await copyDirectory(srcPath, destPath);
        }
        else {
            (0, fs_1.copyFileSync)(srcPath, destPath);
        }
    }
}
exports.default = config;
