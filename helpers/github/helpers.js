const hlpPW = require('../pw/helpers.js')

const { expect } = require('@playwright/test')

const OWNER = process.env.GITHUB_OWNER
const REPO = process.env.GITHUB_REPO
const TOKEN = process.env.GITHUB_TOKEN
const API_BASE_URL = 'https://api.github.com'

function getHeaders() {
  return {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${TOKEN}`,
    'X-GitHub-Api-Version': '2022-11-28',
  }
}

function getRepoPath() {
  if (!OWNER || !REPO || !TOKEN) {
    throw new Error('Missing required GitHub environment variables: GITHUB_OWNER, GITHUB_REPO, GITHUB_TOKEN')
  }

  return `/repos/${OWNER}/${REPO}`
}

async function parseJson(response) {
  const text = await response.text()
  return text ? JSON.parse(text) : {}
}

async function _getIssueCreated(request, data) {
  const response = await request.post(`${API_BASE_URL}${getRepoPath()}/issues`, {
    headers: getHeaders(),
    data,
  })

  expect(response.ok()).toBeTruthy()

  return await parseJson(response)
}

async function _getIssueData(request, issueNumber) {
  const response = await request.get(`${API_BASE_URL}${getRepoPath()}/issues/${issueNumber}`, {
    headers: getHeaders(),
  })

  expect(response.ok()).toBeTruthy()

  return await parseJson(response)
}

async function _updateIssue(request, issueNumber, data) {
  const response = await request.patch(`${API_BASE_URL}${getRepoPath()}/issues/${issueNumber}`, {
    headers: getHeaders(),
    data,
  })

  expect(response.ok()).toBeTruthy()

  return await parseJson(response)
}

async function _getIssueComments(request, issueNumber) {
  const response = await request.get(`${API_BASE_URL}${getRepoPath()}/issues/${issueNumber}/comments`, {
    headers: getHeaders(),
  })

  expect(response.ok()).toBeTruthy()

  return await parseJson(response)
}

async function _addIssueComment(request, issueNumber, body) {
  const response = await request.post(`${API_BASE_URL}${getRepoPath()}/issues/${issueNumber}/comments`, {
    headers: getHeaders(),
    data: { body },
  })

  expect(response.ok()).toBeTruthy()

  return await parseJson(response)
}

async function _closeIssue(request, issueNumber) {
  return await _updateIssue(request, issueNumber, { state: 'closed' })
}

async function _getRepoIssues(request) {
  const response = await request.get(`${API_BASE_URL}${getRepoPath()}/issues?state=all&per_page=100`, {
    headers: getHeaders(),
  })

  expect(response.ok()).toBeTruthy()

  return await parseJson(response)
}

module.exports = {
  _getIssueCreated,
  _getIssueData,
  _updateIssue,
  _getIssueComments,
  _addIssueComment,
  _closeIssue,
  _getRepoIssues,
}