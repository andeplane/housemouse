import { existsSync, readdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright'

export async function launch() {
  const args = ['--enable-unsafe-swiftshader', '--use-angle=swiftshader']
  try {
    return await chromium.launch({ args })
  } catch (error) {
    if (!error.message.includes("Executable doesn't exist")) throw error
    // A home worker can have a shared Playwright shell from another revision.
    const cache = process.env.PLAYWRIGHT_BROWSERS_PATH || join(homedir(), 'Library/Caches/ms-playwright')
    if (!existsSync(cache)) throw error
    const revisions = readdirSync(cache)
      .filter((n) => /^chromium_headless_shell-\d+$/.test(n))
      .sort((a, b) => b.localeCompare(a, 'en', { numeric: true }))
    for (const revision of revisions) {
      for (const binary of [
        'chrome-headless-shell-mac-arm64/chrome-headless-shell',
        'chrome-mac/headless_shell',
      ]) {
        const executablePath = join(cache, revision, binary)
        if (existsSync(executablePath)) {
          console.log('Using cached shell', executablePath)
          return chromium.launch({ args, executablePath })
        }
      }
    }
    throw error
  }
}
