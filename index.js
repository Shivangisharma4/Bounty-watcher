const { Octokit } = require("@octokit/rest");
const { Resend } = require("resend");

// Configuration
const ORGS = ["vercel", "supabase", "calcom", "tailwindlabs", "facebook", "zio"];
const BOUNTY_LABEL = "bounty";
const CHECK_INTERVAL_MS = 60 * 60 * 1000; // 1 hour
const EMAIL_TO = process.env.NOTIFICATION_EMAIL || "your-email@gmail.com";
const EMAIL_FROM = 'BountyBot <alerts@resend.dev>'; // Resend requires a verified domain or uses their default

const octokit = new Octokit({ auth: process.env.GITHUB_TOKEN || undefined });
const resend = new Resend(process.env.RESEND_API_KEY || "re_123");

async function checkBounties() {
    console.log(`Checking for new bounties in: ${ORGS.join(", ")}...`);

    const query = ORGS.map(o => `org:${o}`).join(" ") + ` label:${BOUNTY_LABEL} is:issue is:open`;

    try {
        const { data } = await octokit.search.issuesAndPullRequests({
            q: query,
            sort: "created",
            order: "desc",
            per_page: 10
        });

        const oneHourAgo = new Date(Date.now() - CHECK_INTERVAL_MS);
        const newIssues = data.items.filter(issue => {
            const createdDate = new Date(issue.created_at);
            return createdDate > oneHourAgo;
        });

        console.log(`Found ${newIssues.length} new bounties.`);

        for (const issue of newIssues) {
            console.log(`Sending email for: ${issue.title}`);

            const { data: emailData, error } = await resend.emails.send({
                from: EMAIL_FROM,
                to: EMAIL_TO,
                subject: `New Bounty: ${issue.title}`,
                html: `
          <h3>New bounty found in ${issue.repository_url.split('/').slice(-2).join('/')}</h3>
          <p><strong>Title:</strong> ${issue.title}</p>
          <p><a href="${issue.html_url}">View Issue on GitHub</a></p>
          <hr>
          <p>Sent by BountyBot</p>
        `
            });

            if (error) {
                console.error("Error sending email:", error);
            } else {
                console.log("Email sent successfully:", emailData.id);
            }
        }
    } catch (error) {
        console.error("Error checking bounties:", error);
    }
}

// Dry run support
if (process.argv.includes("--dry-run")) {
    console.log("DRY RUN MODE ENABLED - No emails will be sent.");
    checkBounties = async function () {
        const query = ORGS.map(o => `org:${o}`).join(" ") + ` label:${BOUNTY_LABEL} is:issue is:open`;
        console.log(`Query: ${query}`);
        const { data } = await octokit.search.issuesAndPullRequests({ q: query, sort: "created", order: "desc", per_page: 5 });
        console.log(`Found ${data.items.length} issues total. Items:`);
        data.items.forEach(i => console.log(`- ${i.title} (${i.html_url})`));
    };
}

checkBounties();
