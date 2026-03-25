const { chromium } = require('@playwright/test')
require('dotenv').config()

async function saveGithubSession() {
  // ⚠️ IMPORTANT: Mets à jour GITHUB_USERNAME et GITHUB_PASSWORD dans le fichier .env
  // Exemple:
  //   GITHUB_USERNAME=ton-username-ou-email
  //   GITHUB_PASSWORD=ton-password-github

  const username = process.env.GITHUB_USERNAME
  const password = process.env.GITHUB_PASSWORD

  const browser = await chromium.launch({ headless: true })
  const context = await browser.newContext()
  const page = await context.newPage()

  await page.goto('https://github.com/login')

  // Remplir le formulaire de connexion
  await page.getByRole('textbox', { name: 'Username or email address' }).fill(username)
  await page.getByRole('textbox', { name: 'Password' }).fill(password)

  // Cliquer sur Sign in (le premier bouton, pas la passkey)
  await Promise.all([
    page.waitForURL(
      url => url.hostname === 'github.com' && !url.pathname.startsWith('/login'),
      { timeout: 30000 }
    ),
    page.getByRole('button', { name: 'Sign in' }).first().click(),
  ])

  console.log('✅ Connexion réussie')

  await context.storageState({ path: '.auth/github-storage-state.json' })
  await browser.close()

  console.log('💾 Session GitHub sauvegardée dans .auth/github-storage-state.json')
}

saveGithubSession().catch(error => {
  console.error('❌ Erreur:', error.message)
  process.exit(1)
})