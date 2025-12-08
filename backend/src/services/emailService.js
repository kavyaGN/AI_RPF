const nodemailer = require("nodemailer");
const Imap = require("imap");
const { simpleParser } = require("mailparser");

// SMTP (sending)
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST, // smtp.gmail.com
  port: process.env.SMTP_PORT, // 587
  secure: false,
  auth: {
    user: process.env.EMAIL_ADDRESS,
    pass: process.env.EMAIL_PASSWORD
  },
});

// SEND EMAIL
async function sendMail({ to, subject, text }) {
  if (!to || !subject || !text) {
    throw new Error("Missing fields (to, subject, text)");
  }

  return transporter.sendMail({
    from: process.env.EMAIL_ADDRESS,
    to,
    subject,
    text,
  });
}

// FETCH EMAILS (fixed)
async function fetchNewEmails() {
  return new Promise((resolve, reject) => {
    const imap = new Imap({
      user: process.env.EMAIL_ADDRESS,
      password: process.env.EMAIL_PASSWORD,
      host: process.env.IMAP_HOST,  // imap.gmail.com
      port: process.env.IMAP_PORT,  // 993
      tls: true,
      tlsOptions: { rejectUnauthorized: false },
    });

    imap.once("ready", () => {
      imap.openBox("INBOX", true, (err, box) => {
        if (err) return reject(err);

        // Search for unseen or recent emails
        imap.search(["UNSEEN", ["SINCE", new Date()]], (err, results) => {
          if (err) return reject(err);
          if (!results || results.length === 0) {
            imap.end();
            return resolve([]);
          }

          const fetcher = imap.fetch(results, { bodies: "" });
          const emails = [];

          fetcher.on("message", (msg) => {
            msg.on("body", (stream) => {
              simpleParser(stream)
                .then((parsed) => {
                  emails.push({
                    from: parsed.from?.text || "",
                    subject: parsed.subject || "",
                    text: parsed.text || "",
                    html: parsed.html || "",
                  });
                })
                .catch((err) => console.error("Parser error:", err));
            });
          });

          fetcher.once("end", () => {
            imap.end();
            resolve(emails);
          });
        });
      });
    });

    imap.once("error", (err) => {
      console.error("IMAP ERROR:", err);
      reject(err);
    });

    imap.connect();
  });
}

module.exports = { sendMail, fetchNewEmails };
