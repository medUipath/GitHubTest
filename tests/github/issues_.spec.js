const { test, expect } = require("../../fixtures/fixtures.js");
const hlpGitHub = require("../../helpers/github/helpers.js");
const hlpPW = require("../../helpers/pw/helpers.js");

const OWNER = process.env.GITHUB_OWNER;
const REPO = process.env.GITHUB_REPO;

test("after creating an issue via UI, it should be visible in the UI", async ({
  page,
  request,
  ids,
}) => {
  // Generate unique test data with random suffix
  const suffix = hlpPW.getRandomLetters(8);
  const issueTitle = `Issue_Created_Via_UI${suffix}`;
  const issueBody = `Issue_Added_Via_UI${suffix}`;

  // Navigate to the new issue creation page
  await page.goto(`/${OWNER}/${REPO}/issues/new`);

  // Fill in the issue form with title and body
  await page.getByRole("textbox", { name: /title/i }).fill(issueTitle);
  await page.getByPlaceholder("Type your description here…").fill(issueBody);

  // Submit the form and wait for the issue to be created
  await Promise.all([
    page.waitForURL(new RegExp(`/${OWNER}/${REPO}/issues/\\d+`)),
    page.getByTestId("create-issue-button").click(),
  ]);

  // Extract issue number from the URL
  const match = page.url().match(/\/issues\/(\d+)/);
  expect(match).not.toBeNull();
  const issueNumber = Number(match[1]);
  ids.set({ issue_number: issueNumber });

  // Verify the issue was created correctly via API
  const issue = await hlpGitHub.getIssueData(request, issueNumber);
  expect(issue.title).toBe(issueTitle);
  expect(issue.state).toBe("open");
});

test("after creating an issue via API, edit it and assert via API", async ({
  page,
  request,
  ids,
}) => {
  // Prepare test data
  const suffix = hlpPW.getRandomLetters(8);
  const initialTitle = `Issue_Created_Via_API-${suffix}`;
  const initialBody = `Issue_Body_Via_API-${suffix}`;
  const updatedTitle = `Issue_Updated_Via_UI-${suffix}`;
  const updatedBody = `Issue_Updated_Body_Via_UI-${suffix}`;

  // Create issue via API
  const createdIssue = await hlpGitHub.createIssue(request, {
    title: initialTitle,
    body: initialBody,
  });
  const issueNumber = createdIssue.number;
  ids.set({ issue_number: issueNumber });

  await page.goto(`/${OWNER}/${REPO}/issues/${issueNumber}`);

  // Edit the issue title via UI
  await page.getByRole("button", { name: "Edit issue title" }).click();
  await page.getByRole("textbox", { name: /title/i }).fill(updatedTitle);
  await Promise.all([
    page.getByRole("button", { name: "Save ( enter )" }).click(),
  ]);

  // Edit the issue body via UI
  const menuButton = page.getByLabel("Issue body actions");
  await menuButton.click();
  await page.getByRole("menuitem", { name: "Edit" }).click();
  await page.getByRole("textbox", { name: "Markdown value" }).fill(updatedBody);
  await Promise.all([
    page.getByRole("button", { name: "Save", exact: true }).click(),
  ]);

  await expect(async () => {
    const updatedIssue = await hlpGitHub.getIssueData(request, issueNumber);
    expect(updatedIssue.title).toBe(updatedTitle);
    expect(updatedIssue.body).toBe(updatedBody);
  }).toPass({ timeout: 10000 });
});

test("after creating an issue via API, close it and assert via API", async ({
  request,
  page,
  ids,
}) => {
  // Prepare test data
  const suffix = hlpPW.getRandomLetters(8);

  // Create issue via API
  const issue = await hlpGitHub.createIssue(request, {
    title: `Issue_Created_Via_API_tobe_closed-${suffix}`,
    body: "Issue created by API to be closed via UI.",
  });
  ids.set({ issue_number: issue.number });

  await page.goto(`/${OWNER}/${REPO}/issues/${issue.number}`);

  // Close the issue via UI
  await Promise.all([
    page.waitForURL(new RegExp(`/issues/${issue.number}`)),
    page.getByRole("button", { name: "Close issue" }).click(),
  ]);

  // Retry API check jusqu'à ce que ce soit closed
  await expect(async () => {
    const closedIssue = await hlpGitHub.getIssueData(request, issue.number);
    expect(closedIssue.state).toBe("closed");
  }).toPass({ timeout: 10000 });
});
