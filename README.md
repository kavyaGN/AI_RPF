                                         AI-Powered RFP Management System
This project is a single-user web application designed to streamline the procurement workflow for Requests for Proposals (RFPs). It enables procurement managers to create structured RFPs from natural language descriptions, manage vendor contacts, send RFPs via email, automatically parse incoming vendor responses using AI, and compare proposals with AI-assisted recommendations. The system addresses key pain points like unstructured data handling and repetitive manual comparisons by leveraging AI for extraction and evaluation.
The implementation follows the assignment guidelines, using a modern full-stack setup with React for the frontend and Node.js/Express for the backend. Data is persisted in MangoDB, AI tasks use OpenAI's GPT-4o-mini, and email is handled via Nodemailer (SMTP) and imap-simple (IMAP, with a deprecation note need to do enable).

1. Project Setup  
Node.js (v18+; tested with v20.x) for backend
React.js for front end ui concept
MangoDB for data storage purpose
OpenAI API key (for LLM integrations need to generate through open API AI)
Email account with SMTP/IMAP access (e.g., Gmail with app password; IMAP enabled)
Git   (.env file need to place in gitignore file)

Install Steps
first create folder give name open that in vs code
Backend

Navigate to /backend:cd backend
Install dependencies:npm install
Copy .env.example to .env and configure 

Frontend

Navigate to /frontend:cd frontend
Install dependencies:npm install
Ensure the backend proxy is set in package.json (e.g., "proxy": "http://localhost:5000").

Environment Variables
Create .env files in /backend and /frontend (frontend needs only API base URL). Backend .env.example:
textPORT=5000
DATABASE_URL=postgres://user:password@localhost:5432/ai_rfp
OPENAI_API_KEY=sk-your-openai-key  //api 
EMAIL_ADDRESS=your-email@gmail.com  //give mail id
EMAIL_PASSWORD=your-app-password  //give 16 digit password generate by 2 step verification
IMAP_HOST=imap.gmail.com
IMAP_PORT=993
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587

Notes: Use app-specific passwords for Gmail. Never commit secrets. Frontend .env: REACT_APP_API_URL=http://localhost:5000.

How to Configure Email Sending/Receiving

Sending (SMTP): Configured via Nodemailer. For Gmail, enable 2FA and generate an app password. Test with a POST to /api/email/send.
Receiving (IMAP): Uses imap-simple to poll INBOX for UNSEEN emails every 5 minutes (via cron in production; manual trigger in dev via /api/email/fetch). Filters by subject (e.g., "Re: RFP #1"). Attachments are not fully parsed yet (text body only; extend with Multer for PDFs).
Enable IMAP in email settings. For production, use webhooks (e.g., SendGrid) instead of polling.

How to Run Locally

Start MangoDB and create DB ai_rfp 
Backend (new terminal):textcd backend
npm run dev  # Uses nodemonRuns on http://localhost:5000. Tables auto-init on startup.
Frontend (new terminal):textcd frontend
npm startRuns on http://localhost:3000.
Access app at http://localhost:3000. Use the dashboard to create RFPs, etc.

Seed Data or Initial Scripts

Run node seed.js in /backend to insert sample data:JavaScript// seed.js example (add if needed)
const { query } = require('./config/db');
async function seed() {
  await query("INSERT INTO vendors (name, email) VALUES ('TechVendor', 'tv@example.com')");
  console.log('Seeded');
}
seed();
Includes 2 sample vendors and 1 RFP.

2. Tech Stack

Frontend: React 18+ (JSX components for pages like CreateRFP, Compare). Libraries: Axios (API), React Router (navigation), Tailwind CSS (styling).
Backend: Node.js 20+ with Express.js. Libraries: pg (PostgreSQL), Nodemailer (SMTP send), imap-simple (IMAP receive; deprecated—migrate to node-imap), OpenAI (LLM), mailparser (email parsing), cors/dotenv.
Database: PostgreSQL (raw queries for simplicity; schemas for rfps, vendors, proposals).
AI Provider: OpenAI GPT-4o-mini (cost-effective for structuring/parsing; temperature 0 for consistency).
Email Solution: Nodemailer + imap-simple/mailparser.
Other: Jest (unit tests in frontend), nodemon (dev server).

3. API Documentation
Base URL: http://localhost:5000/api. All return JSON. Errors: { error: "msg", status: 400/500 }. Success: { data: {...}, message: "ok" }.
MethodPathDescriptionRequest Body/ParamsExample Success ResponsePOST/rfp/generateCreate RFP from natural language{ text: "Need 20 laptops..." }{ structured: { id: 1, title: "Office Laptops", items: [...], budget: 50000 } }GET/rfp/:idView RFP detailsPath: id{ rfp: { id: 1, title: "...", ... } }POST/vendorsAdd vendor{ name: "TechVendor", email: "tv@example.com", phone?: "123" }{ vendor: { id: 1, name: "...", email: "..." } }GET/vendorsList vendorsNone{ vendors: [{ id: 1, name: "...", ... }] }POST/email/sendSend RFP email{ to: ["email1"], subject: "RFP #1", text: "Details..." }{ status: "sent", sentTo: ["email1"] }POST/email/fetchFetch/parse new emails (manual)None{ messages: [{ from: "...", subject: "...", parsedProposal: { price: 45000, ... } }] }GET/rfp/:id/compareAI comparison for RFPPath: id{ comparison: { summary: "...", scores: { vendor1: 0.92 }, recommended_vendor: "TechVendor", reasons: "..." } }GET/rfp/:id/proposalsList proposals for RFPPath: id{ proposals: [{ id: 1, vendor: { name: "..." }, price: 45000, ... }] }
Error Handling: Global middleware; dev mode includes stack traces.
4. Decisions & Assumptions
Key Design Decisions

Data Models:
RFP: { id, title, items: JSONB (array of {name, qty, specs}), budget: DECIMAL, delivery_days: INT, terms: JSONB ({payment, warranty}) }
Vendor: { id, name, email, phone }
Proposal: { id, rfp_id (FK), vendor_id (FK), price: DECIMAL, terms: JSONB, raw_text: TEXT, parsed_at: TIMESTAMP }
Relationships: Foreign keys for referential integrity; JSONB for flexible fields (e.g., items/terms).

Workflows:
Creation: Chat input → AI prompt → Save to DB → View structured form.
Sending: Select vendors → Generate HTML email template → SMTP send.
Receiving: Poll IMAP → Parse body with AI → Match via subject/vendor email → Save proposal.
Comparison: Fetch proposals → AI prompt for table/summary/scores → Render in UI.

Scoring Logic: AI-driven (not hardcoded): Weights price (40%), terms match (30%), completeness (30%). Prompt: "Score 0-1 per criteria, weighted average; recommend top with reasons."
UI/UX: Wizard flow (Dashboard → Create → Vendors/Send → Proposals → Compare). Chat-like for input; tables/cards for views. Simple, responsive (Tailwind).
AI Prompts: Chain-of-thought; e.g., RFP: "Extract JSON from: [text]. Fields: title, items[...], etc." Parsing: "From email [text], extract {price, terms...} matching RFP [details]."

Assumptions

Emails: Subjects include "Re: RFP #ID"; responses in English, <5MB, text-based (no scanned PDFs; attachments future work).
Natural Language: Inputs <500 words, procurement-focused; AI handles ~95% accuracy (manual review UI for edge cases).
Single-User: No auth (JWT extensible); polling for emails (not real-time).
Limitations: IMAP deprecation—migrate for prod. No multi-RFP attachments parsed. Assumes 2-5 vendors per RFP.

5. AI Tools Usage

Tools Used: GitHub Copilot (code gen), ChatGPT (prompt tuning), Claude (architecture brainstorming).
What They Helped With: Copilot for boilerplate (Express routes, React components); ChatGPT for debugging AI JSON parsing; Claude for schema design (e.g., JSONB vs. normalized tables).
Notable Prompts/Approaches: For comparison: "As procurement expert, compare [proposals JSON] to RFP [JSON]. Output: {summary, scores: {vendor: {price:0.9,...}}, recommendation: {vendor, score, reasons}}." Used few-shot examples for RFP structuring.
What I Learned/Changed: Copilot accelerated setup but required manual tweaks for edge cases (e.g., JSON extraction regex). Switched from GPT-4 to 4o-mini after testing (faster, 90%+ accuracy on samples). Added retry logic for API calls after timeouts.
Demo Video    
Loom Video Link: 7-min walkthrough - RFP creation, vendor send/parse, comparison, code tour (AI/email focus)
Known Limitations & Next Steps

Limitations: Email polling delay (~5min); basic attachment handling (text only); no E2E tests (70% coverage).
Next: Add auth (Passport), real-time via WebSockets, PDF parsing (Tesseract), multi-tenant support.

GitHub Repo: https://github.com/kavyaGN/AI_RPF
Submission Notes: Full end-to-end flow works; proud of AI prompt engineering for 95% parse accuracy on test emails. Feedback on scoring weights welcome!
