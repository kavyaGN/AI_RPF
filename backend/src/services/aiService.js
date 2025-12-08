const OpenAI = require('openai');
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

/**
 * generateRFPStructure(text)
 */
async function generateRFPStructure(text) {
  const prompt = `
You are an assistant that converts natural language procurement requests into clean, valid JSON.

CRITICAL RULES:
- Return ONLY valid JSON.
- NO markdown.
- NO backticks.
- NO explanation text.
- The JSON must be directly parseable.

JSON Structure:
{
  "title": "",
  "items": [
    { "name": "", "qty": 1, "specs": { } }
  ],
  "budget": "",
  "delivery_days": "",
  "maintenance": "",
  "notes": ""
}

Convert this request into JSON:
"${text}"
`;

  const resp = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    temperature: 0
  });

  const raw = resp.choices[0].message.content.trim();

  // CLEAN OUTPUT (Remove backticks, "json", spaces)
  const cleaned = raw
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

  // PARSE JSON SAFELY
  try {
    return JSON.parse(cleaned);
  } catch (e) {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) return JSON.parse(match[0]);
    throw new Error("AI failed to return valid JSON → " + cleaned);
  }
}

/**
 * compareProposals
 */
async function compareProposals(proposals) {
  const prompt = `
Compare the following proposals and return ONLY JSON.
NO markdown. NO backticks.

Input:
${JSON.stringify(proposals, null, 2)}

Output JSON format:
{
  "summary": "",
  "scores": [],
  "recommended_vendor": "",
  "reasons": ""
}
`;

  const resp = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    temperature: 0.2
  });

  const out = resp.choices[0].message.content.trim();
  const cleaned = out.replace(/```json/gi, "").replace(/```/g, "").trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    return { raw_text: cleaned };
  }
}

module.exports = { generateRFPStructure, compareProposals };