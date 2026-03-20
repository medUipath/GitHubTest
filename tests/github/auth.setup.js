const { chromium } = require('@playwright/test')

async function saveGithubSession() {
  const browser = await chromium.launch({ headless: false })
  const context = await browser.newContext()
  const page = await context.newPage()

  await page.goto('https://github.com/login')

  console.log('Connecte-toi à GitHub dans la fenêtre ouverte.')
  console.log('Quand tu es connecté et que tu vois une page GitHub normale, le script sauvegardera la session.')

  await page.waitForURL(
    url => url.hostname === 'github.com' && !url.pathname.startsWith('/login'),
    { timeout: 0 }
  )

  await context.storageState({ path: '.auth/github-storage-state.json' })
  await browser.close()

  console.log('Session GitHub sauvegardée dans .auth/github-storage-state.json')
}

saveGithubSession()