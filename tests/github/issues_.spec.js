const { test, expect } = require('../../fixtures/fixtures.js')
const hlpGitHub = require('../../helpers/github/helpers.js')
const hlpPW = require('../../helpers/pw/helpers.js')

const OWNER = process.env.GITHUB_OWNER
const REPO = process.env.GITHUB_REPO

test('after creating an issue via UI, it should be visible in the UI', async ({ page, request, ids }) => {
  const suffix = await hlpPW.getRandomLetters(8)
  const issueTitle = `ui-create-${suffix}`
  const issueBody = `ui-body-${suffix}`

  await page.goto(`/${OWNER}/${REPO}/issues/new`)

  await page.getByRole('textbox', { name: /title/i }).fill(issueTitle)
  await page.getByPlaceholder('Type your description here…').fill(issueBody)

  await Promise.all([
    page.waitForURL(new RegExp(`/${OWNER}/${REPO}/issues/\\d+`)),
    page.getByTestId('create-issue-button').click(),
  ])

  const match = page.url().match(/\/issues\/(\d+)/)
  expect(match).not.toBeNull()
  const issueNumber = Number(match[1])
  ids.set({ issue_number: issueNumber })

  const issue = await hlpGitHub._getIssueData(request, issueNumber)
  expect(issue.title).toBe(issueTitle)
  expect(issue.state).toBe('open')

  await hlpGitHub._closeIssue(request, issueNumber)
})

test('after creating an issue via API, edit it and assert via API', async ({ page, request, ids }) => {
  const suffix = await hlpPW.getRandomLetters(8)
  const initialTitle = `edit-test-${suffix}`
  const initialBody = `edit-body-${suffix}`
  const updatedTitle = `edited-title-${suffix}`
  const updatedBody = `edited-body-${suffix}`

  const createdIssue = await hlpGitHub._getIssueCreated(request, {
    title: initialTitle,
    body: initialBody,
  })
  const issueNumber = createdIssue.number
  ids.set({ issue_number: issueNumber })

  await page.goto(`/${OWNER}/${REPO}/issues/${issueNumber}`)

  await page.getByRole('button', { name: 'Edit issue title' }).click()
  await page.getByRole('textbox', { name: /title/i }).fill(updatedTitle)
  await Promise.all([
    page.waitForURL(new RegExp(`/issues/${issueNumber}`)),
    page.getByRole('button', { name: 'Save ( enter )' }).click(),
  ])

  const menuButton = page.getByLabel('Issue body actions')
  await menuButton.click()
  await page.getByRole('menuitem', { name: 'Edit' }).click()
  await page.getByRole('textbox', { name: 'Markdown value' }).fill(updatedBody)
  await Promise.all([
    page.waitForURL(new RegExp(`/issues/${issueNumber}`)),
    page.getByRole('button', { name: 'Save', exact: true }).click(),
  ])
  await page.waitForTimeout(3000)

  const updatedIssue = await hlpGitHub._getIssueData(request, issueNumber)
  expect(updatedIssue.title).toBe(updatedTitle)
  expect(updatedIssue.body).toBe(updatedBody)

  await hlpGitHub._closeIssue(request, issueNumber)
})

test('after creating an issue via API, close it and assert via API', async ({ request, page, ids }) => {
  const suffix = await hlpPW.getRandomLetters(8)

  const issue = await hlpGitHub._getIssueCreated(request, {
    title: `close-test-${suffix}`,
    body: 'Issue created by API to be closed via UI.',
  })
  ids.set({ issue_number: issue.number })

  await page.goto(`/${OWNER}/${REPO}/issues/${issue.number}`)

  await Promise.all([
    page.waitForURL(new RegExp(`/issues/${issue.number}`)),
    page.getByRole('button', { name: 'Close issue' }).click(),
  ])
  await page.waitForTimeout(3000)

  const closedIssue = await hlpGitHub._getIssueData(request, issue.number)
  expect(closedIssue.state).toBe('closed')

  await hlpGitHub._closeIssue(request, issue.number)
})