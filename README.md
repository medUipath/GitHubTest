# GithubTest_auto - GitHub Issues E2E Test Suite

## Overview

This project implements an end-to-end (E2E) test suite for GitHub Issues and Comments functionality using Playwright. The suite validates the complete lifecycle of GitHub issues and their associated comments, ensuring reliable interactions between the UI and API surfaces.

## Test Coverage

### Issues Tests (`tests/github/issues_.spec.js`)

1. **Create Issue via UI and Verify via API**
   - Creates a unique issue through GitHub's web interface
   - Verifies the issue appears correctly via REST API
   - Tests UI form submission and API data persistence

2. **Create Issue via API, Edit via UI, and Assert via API**
   - Creates an issue programmatically using GitHub's REST API
   - Edits the issue title and body through the web interface
   - Validates changes are reflected in API responses

3. **Create Issue via API, Close via UI, and Assert via API**
   - Creates an issue via API
   - Closes the issue through the web interface
   - Confirms the issue state changes to "closed" via API

### Comments Tests (`tests/github/issues_comments_.spec.js`)

1. **Create Comment via UI and Verify via API**
   - Adds a comment to an issue through the web interface
   - Verifies the comment is visible via REST API
   - Tests comment submission and persistence

2. **Create Comment via API, Edit via API, and Assert via API**
   - Creates a comment programmatically
   - Updates the comment content via API
   - Validates the edited comment via API

3. **Create Comment via API, Delete via UI, and Assert via API**
   - Creates a comment via API
   - Deletes the comment through the web interface
   - Confirms the comment is removed via API

## Technologies Used

- **Playwright**: E2E testing framework for web applications
- **Node.js**: Runtime environment
- **GitHub REST API**: For programmatic interactions
- **dotenv**: Environment variable management

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- A GitHub account with repository access
- Fine-grained personal access token with Issues read/write permissions

## Setup Instructions

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd GithubTest_auto
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Install Playwright browsers**
   ```bash
   npm run install:browsers
   ```

4. **Configure environment variables**
   - Copy `.envFile` to `.env`
   - Fill in your GitHub credentials:
     ```
     GITHUB_OWNER=your-github-username
     GITHUB_REPO=your-test-repository-name
     GITHUB_TOKEN=your-fine-grained-pat
     ```

5. **Validate setup**
   ```bash
   npm run github:preflight
   ```

## Running Tests

### Run all tests
```bash
npm run
```

### Run tests in headed mode (visible browser)
```bash
npm run run:headed
```

### Run specific test file
```bash
npx playwright test tests/github/issues_.spec.js
npx playwright test tests/github/issues_comments_.spec.js
```

### Run with specific configuration
```bash
npx playwright test --config=playwright.config.js
```

## Project Structure

```
GithubTest_auto/
├── docs/
│   └── candidate-brief.md          # Original exercise requirements
├── fixtures/
│   └── fixtures.js                 # Playwright test fixtures
├── helpers/
│   ├── github/
│   │   └── helpers.js              # GitHub API helper functions
│   └── pw/
│       └── helpers.js              # Playwright utility helpers
├── plugins/
│   └── index.js                    # Custom plugins
├── tests/
│   └── github/
│       ├── auth.setup.js           # Authentication setup
│       ├── issues_.spec.js         # Issues test suite
│       └── issues_comments_.spec.js # Comments test suite
├── tools/
│   └── github/
│       ├── discover.js             # Repository discovery tool
│       ├── preflight.js            # Setup validation tool
│       └── shared.js               # Shared utilities
├── test-results/                   # Test execution results
├── package.json                    # Dependencies and scripts
├── playwright.config.js            # Playwright configuration
└── README.md                       # This file
```


