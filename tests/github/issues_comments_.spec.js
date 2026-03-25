const { test, expect } = require("../../fixtures/fixtures.js");
const hlpGitHub = require("../../helpers/github/helpers.js");
const hlpPW = require("../../helpers/pw/helpers.js");

const OWNER = process.env.GITHUB_OWNER;
const REPO = process.env.GITHUB_REPO;

// Test suite for GitHub issues comments functionality
// This file contains tests for creating, editing, and deleting comments on GitHub issues

// Test: Create a comment via UI and verify it's visible via UI
test("after creating a comment via UI, it should be visible via UI", async ({
  page,
  request,
  ids,
}) => {
  const suffix = hlpPW.getRandomNumber();
  const commentBody = `comment_Created_Via_UI${suffix}`;

  console.log(`Starting test: Creating issue and comment via UI with suffix ${suffix}`);

  const issue = await hlpGitHub.createIssue(request, {
    title: `Issue_Created_Via_UI_for_comment-${suffix}`,
  });
  ids.set({ issue_number: issue.number });

  console.log(`Created issue number: ${issue.number}`);

  await page.goto(`/${OWNER}/${REPO}/issues/${issue.number}`);

  console.log(`Navigated to issue page: /${OWNER}/${REPO}/issues/${issue.number}`);

  await page.getByRole("textbox", { name: "Add a comment" }).click();
  await page.getByRole("textbox", { name: "Add a comment" }).fill(commentBody);

  console.log(`Filled comment body: ${commentBody}`);

  await Promise.all([
    page.waitForURL(new RegExp(`/${OWNER}/${REPO}/issues/\\d+`)),
    await page.getByRole("button", { name: "Comment", exact: true }).click(),
  ]);

  console.log(`Clicked comment button and waiting for URL change`);

  await expect(async () => {
    const comments = await hlpGitHub.getIssueComments(request, issue.number);
    const created = comments.find((c) => c.body.trim() === commentBody.trim());
    expect(created).toBeTruthy();
    expect(created.body.trim()).toBe(commentBody);
  }).toPass({ timeout: 20000 });

  console.log(`Verified comment is visible via API`);
});

// Test: Create a comment via API, edit it, and assert via API
test("after creating a comment via API, edit it and assert via API", async ({
  page,
  request,
  ids,
}) => {
  const suffix = hlpPW.getRandomNumber();
  const initialComment = `comment_Created_Via_API-${suffix}`;
  const updateComment = `comment_Updated_Via_API-${suffix}`;

  console.log(`Starting test: Creating issue and comment via API, then editing with suffix ${suffix}`);

  const issue = await hlpGitHub.createIssue(request, {
    title: `issue_Created_Via_api_for_comment${suffix}`,
    body: "issue crteated by API for comment edit test",
  });
  ids.set({ issue_number: issue.number });

  console.log(`Created issue number: ${issue.number}`);

  // add comment via API
  const comment = await hlpGitHub.addIssueComment(request, issue.number, initialComment);
   ids.set({ comment_id: comment.id });

  console.log(`Added comment via API with ID: ${comment.id}, body: ${initialComment}`);

const commentUpdated = await hlpGitHub.editIssueComment(request, comment.id, updateComment);

console.log(`Edited comment to: ${updateComment}`);

// Assert comment via API
await expect(async () => {
    const comments = await hlpGitHub.getIssueComments(request, issue.number);
    const updated = comments.find((c) => c.id === comment.id);
    expect(updated).toBeTruthy();
    expect(updated).toEqual(commentUpdated);
  }).toPass({ timeout: 20000 });

console.log(`Verified comment was updated via API`);
});

// Test: Create a comment via API, delete it via UI, and assert via API
test("after creating a comment via API, delete it and assert via API", async ({
  page,
  request,
  ids,
}) => {
  const suffix = hlpPW.getRandomNumber();
  const commentBody = `comment_Created_Via_API-for-delete-${suffix}`;

  console.log(`Starting test: Creating issue and comment via API, then deleting via UI with suffix ${suffix}`);

  const issue = await hlpGitHub.createIssue(request, {
    title: `Issue_Created_Via_API_for_comment_delete-${suffix}`,
    body: "Body of the issue created by API for comment delete test",
  });
  ids.set({ issue_number: issue.number });

  console.log(`Created issue number: ${issue.number}`);

  const comment = await hlpGitHub.addIssueComment(request, issue.number, commentBody);

  console.log(`Added comment via API with body: ${commentBody}`);

  await page.goto(`/${OWNER}/${REPO}/issues/${issue.number}`);

  console.log(`Navigated to issue page: /${OWNER}/${REPO}/issues/${issue.number}`);

  await page.getByTestId("comment-header-hamburger").click();
  await page.getByRole("menuitem", { name: "Delete" }).locator("div").click();
  await page.getByRole("button", { name: "Delete", exact: true }).click();

  console.log(`Clicked delete button for comment`);

  await expect(async () => {
    const comments = await hlpGitHub.getIssueComments(request, issue.number);
    const deleted = comments.find((c) => c.body.trim() === commentBody.trim());
    expect(deleted).toBeUndefined();
  }).toPass({ timeout: 20000 });

  console.log(`Verified comment was deleted via API`);

  await hlpGitHub.closeIssue(request, issue.number);

  console.log(`Closed the issue`);
});
