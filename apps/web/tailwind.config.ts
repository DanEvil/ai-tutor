import type { Config } from 'tailwindcss'
import sharedConfig from '../../tailwind.config'

const config: Config = {
  ...sharedConfig,
  content: [
    './**/*.{ts,tsx}',
    '../../packages/ui/**/*.{ts,tsx}',
    '../../packages/shared/**/*.{ts,tsx}',
  ],
  darkMode: 'class',
} as Config

export default config