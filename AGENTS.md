
- The Foundation homepage and Trust homepage remain independent; all Trust content, navigation and carousel settings live in the single src/routes/trust.tsx file to allow editing in one place. /trust is intentionally absent from the Foundation header menu.
- Scope Trust-specific global styling under .trust-page, .trust-header or .trust-contact-form so mobile improvements never change Foundation pages or their shared contact form.
- Event impact reports (/impact-report) append rows to the impact Google Sheet via the Google Sheets connector; drafts stay in the browser and submissions are append-only (no edit path).
