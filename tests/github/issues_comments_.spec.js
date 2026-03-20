const { test, expect } = require('../../fixtures/fixtures.js')
const hlpGitHub = require('../../helpers/github/helpers.js')
const hlpPW = require('../../helpers/pw/helpers.js')

const OWNER = process.env.GITHUB_OWNER
const REPO = process.env.GITHUB_REPO

test('after creating a comment via UI, it should be visible via API', async ({ page, request, ids }) => {
  const suffix = await hlpPW.getRandomNumber()
  const commentBody = `ui-comment-${suffix}`

  const issue = await hlpGitHub._getIssueCreated(request, {
    title: `comment-parent-${suffix}`,
    body: 'Parent issue for comment UI test.',
  })
  ids.set({ issue_number: issue.number })

  await page.goto(`/${OWNER}/${REPO}/issues/${issue.number}`)

  await page.getByRole('textbox', { name: 'Add a comment' }).click()
  await page.getByRole('textbox', { name: 'Add a comment' }).fill(commentBody)
  await page.getByRole('button', { name: 'Comment', exact: true }).click()

  await page.waitForTimeout(3000)

  const comments = await hlpGitHub._getIssueComments(request, issue.number)
  const created = comments.find(c => c.body.trim() === commentBody.trim())
  expect(created).toBeTruthy()
  expect(created.body.trim()).toBe(commentBody)

  await hlpGitHub._closeIssue(request, issue.number)
})

test('after creating a comment via API, edit it and assert via API', async ({ page, request, ids }) => {
  const suffix = await hlpPW.getRandomNumber()
  const initialBody = `api-comment-${suffix}`
  const updatedBody = `edited-comment-${suffix}`

  const issue = await hlpGitHub._getIssueCreated(request, {
    title: `comment-edit-parent-${suffix}`,
    body: 'Parent issue for comment edit test.',
  })
  ids.set({ issue_number: issue.number })

  await hlpGitHub._addIssueComment(request, issue.number, initialBody)

  await page.goto(`/${OWNER}/${REPO}/issues/${issue.number}`)

  await page.getByTestId('comment-header-hamburger').click()
  await page.getByRole('menuitem', { name: 'Edit' }).locator('div').click()
  await page.getByRole('textbox', { name: 'Markdown value' }).fill(updatedBody)
  await page.getByRole('button', { name: 'Update comment' }).click()

  await page.waitForTimeout(3000)

  const comments = await hlpGitHub._getIssueComments(request, issue.number)
  const updated = comments.find(c => c.body.trim() === updatedBody.trim())
  expect(updated).toBeTruthy()
  expect(updated.body.trim()).toBe(updatedBody)

  await hlpGitHub._closeIssue(request, issue.number)
})

test('after creating a comment via API, delete it and assert via API', async ({ page, request, ids }) => {
  const suffix = await hlpPW.getRandomNumber()
  const commentBody = `delete-comment-${suffix}`

  const issue = await hlpGitHub._getIssueCreated(request, {
    title: `comment-delete-parent-${suffix}`,
    body: 'Parent issue for comment delete test.',
  })
  ids.set({ issue_number: issue.number })

  await hlpGitHub._addIssueComment(request, issue.number, commentBody)

  await page.goto(`/${OWNER}/${REPO}/issues/${issue.number}`)

  await page.getByTestId('comment-header-hamburger').click()
  await page.getByRole('menuitem', { name: 'Delete' }).locator('div').click()
  await page.getByRole('button', { name: 'Delete', exact: true }).click()

  await page.waitForTimeout(3000)

  const comments = await hlpGitHub._getIssueComments(request, issue.number)
  const deleted = comments.find(c => c.body.trim() === commentBody.trim())
  expect(deleted).toBeUndefined()

  await hlpGitHub._closeIssue(request, issue.number)
})