const router = require('express').Router();
const authMiddleware = require('../middleware/authMiddleware');
const puppeteer = require('puppeteer-core');

// ─── Normalize URL ────────────────────────────────────────────────────────

function normalizeURL(input) {
  input = input.trim().toLowerCase();
  if (input.startsWith("http://") || input.startsWith("https://")) {
    return input;
  }
  if (input.includes(".")) {
    return `https://${input}`;
  }
  return `https://www.${input}.com`;
}

// ─── Scrape 3rd party domains via Puppeteer ───────────────────────────────

async function scrapeThirdPartyDomains(targetURL) {
  let browser;
  try {
    const normalized = normalizeURL(targetURL);
    const target = new URL(normalized);
    const targetDomain = target.hostname.replace(/^www\./, "");

    browser = await puppeteer.launch({
      headless: "new",
      executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });

    const page = await browser.newPage();
    await page.setUserAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36");

    // Intercept all network requests
    await page.setRequestInterception(true);
    const thirdPartyDomains = new Set();

    page.on("request", (req) => {
      try {
        const reqHost = new URL(req.url()).hostname.replace(/^www\./, "");
        if (
          reqHost &&
          reqHost !== targetDomain &&
          !reqHost.endsWith(`.${targetDomain}`)
        ) {
          thirdPartyDomains.add(reqHost);
        }
      } catch (_) {}
      req.continue();
    });

    await page.goto(target.href, { waitUntil: "networkidle2", timeout: 30000 });

    // Also grab cookies
    const cookies = await page.cookies();
    const cookieDomains = cookies
      .map(c => c.domain.replace(/^\./, ""))
      .filter(d => !d.includes(targetDomain));

    cookieDomains.forEach(d => thirdPartyDomains.add(d));

    return [...thirdPartyDomains];

  } catch (err) {
    console.log("⚠️ Puppeteer error:", err.message);
    return [];
  } finally {
    if (browser) await browser.close();
  }
}

// ─── AI Analysis ─────────────────────────────────────────────────────────

async function track(URL, detectedDomains) {
  const domainList = detectedDomains.length > 0
    ? `The following third-party domains were ACTUALLY DETECTED contacting the site via network requests and cookies:\n${detectedDomains.map(d => `- ${d}`).join("\n")}`
    : `No third-party domains were detected automatically (site may have blocked the scanner).`;

  const prompt = `
You are an advanced privacy investigator and OSINT analyst.

Target site: ${URL}

DETECTED THIRD-PARTY DOMAINS (from live network scan):
${domainList}

YOUR TASK:
1. For each detected domain above, identify what company it belongs to and explain what data likely flows there and why.
2. Additionally, use your knowledge to identify OTHER places where this platform likely shares or sells data that were NOT detected in the scan above (e.g. data brokers, legal disclosures, acquisitions, backend integrations, advertising ecosystems, AI training, government requests, etc.)
3. Clearly separate detected vs inferred connections using the "detected" field.

Your analysis should draw from:
- Known business relationships and acquisitions
- Advertising and analytics ecosystems
- Data broker relationships
- Developer SDK usage
- Historical privacy reports and controversies
- Legal disclosures and investigations
- Cloud infrastructure and backend services
- Monetization and tracking systems

IMPORTANT:
- Be site-specific, not generic
- Explain WHY data flows and WHAT kind of data
- Include both direct and indirect data flows
- No filler or vague "third parties"

ALSO generate a realistic safety score based on:
- Amount of tracking and third-party sharing
- Advertising intensity and data monetization
- Surveillance capabilities and cross-platform profiling
- AI/data training usage
- History of controversies
- Transparency level and sensitivity of collected data

SCORING RULES:
- The 3 scores (safe + medium + high) must total exactly 100
- Be realistic and platform-specific

Return ONLY valid JSON in this exact format:

{
  "site": "xyz",
  "safetyScore": {
    "safe": 0,
    "medium": 0,
    "high": 0
  },
  "connections": [
    {
      "name": "Short 2-3 word name (e.g. Google Ads, AWS, Meta Pixel — NO domain names, NO URLs, NO parentheses like (inferred))",
      "reason": "Why and what data flows here",
      "detected": true
    }
  ]
}

Rules:
- "detected": true for domains found in the live scan, false for AI-inferred ones
- Include third-party domains detected in the scan as individual connections
- Cast a wide net — include analytics, CDN, advertising, cloud, SDKs, data brokers, government, AI training, affiliates
- No extra text outside JSON
- No markdown
- "name" must be short, clean, human-readable (2-3 words max)
- "name" must NEVER be a domain name or URL (not "google.com", not "fonts.gstatic.com")
- "name" must NEVER include "(inferred)" or "(detected)" — use the "detected" boolean field instead
- Good examples: "Google Ads", "AWS Cloud", "Meta Pixel", "Apple SSO", "Reddit CDN"
`;

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${process.env.OPENROUTER_AI_KEY}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "http://localhost:8989",
      "X-Title": "TnC Analyzer App"
    },
    body: JSON.stringify({
      model: "openai/gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" }
    })
  });

  const data = await response.json();
  console.log(data.choices[0].message.content)
  if (data.error) throw new Error(data.error.message);
  return data.choices[0].message.content;
}

// ─── Route ────────────────────────────────────────────────────────────────

router.post('/search', authMiddleware, async (req, res) => {
  try {
    const { URL } = req.body;
    if (!URL) return res.status(400).json({ error: "URL required" });

    const normalized = normalizeURL(URL);
    console.log(`🔍 Scanning third-party domains for: ${normalized}`);

    const detectedDomains = await scrapeThirdPartyDomains(normalized);
    console.log(`✅ Detected ${detectedDomains.length} third-party domains`);

    console.log("🤖 Running AI analysis...");
    const response = await track(normalized, detectedDomains);
    const parsed = JSON.parse(response);

    res.json({
      ...parsed,
      scannedDomains: detectedDomains
    });

  } catch (err) {
    console.error("🔥 Tracker Error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;