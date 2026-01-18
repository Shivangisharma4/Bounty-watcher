# Bounty Watcher 💰

A simple automation system that monitors GitHub organizations for new issues with the `bounty` label and sends email alerts via Resend.

## Setup Instructions

### 1. Requirements
- A GitHub Personal Access Token (PAT) with `repo` scope (or use the default `GITHUB_TOKEN` provided by GitHub Actions for public repos).
- A [Resend](https://resend.com/) API Key.

### 2. Configure GitHub Secrets
Add the following secrets to your repository (`Settings > Secrets and variables > Actions`):
- `RESEND_API_KEY`: Your Resend API key.
- `NOTIFICATION_EMAIL`: The email address where you want to receive alerts.
- `GITHUB_TOKEN`: (Optional) Your GitHub PAT if you need higher rate limits or access to private orgs.

### 3. Customization
To change the list of organizations or the label being monitored, edit the `ORGS` and `BOUNTY_LABEL` constants at the top of `index.js`:

```javascript
// index.js
const ORGS = ["vercel", "supabase", "calcom"];
const BOUNTY_LABEL = "bounty";
```

### 4. Running Locally
You can run the script locally for testing:

```bash
# Install dependencies
npm install

# Run normally (will attempt to send emails)
export GITHUB_TOKEN=your_token
export RESEND_API_KEY=your_key
export NOTIFICATION_EMAIL=your_email
node index.js

# Run dry run (recommended for testing)
node index.js --dry-run
```

## How it Works
The system uses a GitHub Action defined in `.github/workflows/bounty-watcher.yml` that triggers every hour. It performs a global search across the specified organizations for open issues with the target label created within the last 60 minutes.
