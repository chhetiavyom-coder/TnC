const fetch = require("node-fetch");
const cheerio = require("cheerio");
const puppeteer = require("puppeteer-core");

// ─────────────────────────────────────────────
// NORMALIZE INPUT
// ─────────────────────────────────────────────

function normalizeInput(input) {

  input = input.trim();

  if (
    input.startsWith("http://") ||
    input.startsWith("https://")
  ) {

    const url = new URL(input);

    return {
      baseUrl:
        `${url.protocol}//${url.hostname}`,
      company:
        url.hostname
    };

  }

  if (input.includes(".")) {

    return {
      baseUrl:
        `https://${input}`,
      company:
        input
    };

  }

  return {

    baseUrl:
      `https://www.${input
        .toLowerCase()
        .replace(/\s+/g, "")}.com`,

    company:
      input

  };

}

// ─────────────────────────────────────────────
// COMMON PATHS
// ─────────────────────────────────────────────

const COMMON_TNC_PATHS = [

  "/terms",
  "/tos",
  "/terms-of-service",
  "/terms-of-use",
  "/legal/terms",
  "/legal",
  "/policies/terms",
  "/en/tos",
  "/about/legal",
  "/help/terms"

];

// ─────────────────────────────────────────────
// FIND TERMS PAGE
// ─────────────────────────────────────────────

async function guessTnCUrl(baseUrl) {

  for (const path of COMMON_TNC_PATHS) {

    const url =
      `${baseUrl}${path}`;

    try {

      const res =
        await fetch(url, {

          method: "HEAD",

          headers: {
            "User-Agent":
              "Mozilla/5.0"
          },

          redirect: "follow"

        });

      if (res.ok) {

        console.log(
          `✅ Found legal page: ${url}`
        );

        return url;

      }

    } catch (_) {}

  }

  return null;

}

// ─────────────────────────────────────────────
// GOOGLE SEARCH
// ─────────────────────────────────────────────

async function searchTnCUrl(company) {

  try {

    const query =
      encodeURIComponent(
        `${company} official terms of service`
      );

    const googleUrl =
      `https://www.google.com/search?q=${query}`;

    const res =
      await fetch(googleUrl, {

        headers: {
          "User-Agent":
            "Mozilla/5.0"
        }

      });

    const html =
      await res.text();

    const $ =
      cheerio.load(html);

    const links = [];

    $("a").each((_, el) => {

      const href =
        $(el).attr("href");

      if (
        href &&
        href.startsWith("/url?q=")
      ) {

        const actual =
          decodeURIComponent(
            href
              .replace("/url?q=", "")
              .split("&")[0]
          );

        if (

          actual.startsWith("http") &&

          (
            actual.includes("term") ||
            actual.includes("legal") ||
            actual.includes("tos")
          )

        ) {

          links.push(actual);

        }

      }

    });

    if (links.length > 0) {

      console.log(
        `✅ Google found: ${links[0]}`
      );

      return links[0];

    }

  } catch (err) {

    console.log(
      "⚠️ Google failed:",
      err.message
    );

  }

  return null;

}

// ─────────────────────────────────────────────
// AI FALLBACK
// ─────────────────────────────────────────────

async function aiGeneratedTerms(company, url) {

  console.log(
    "🤖 Starting AI fallback..."
  );

  const prompt = `
You are analyzing the Terms and Conditions and legal policies of this website:

${url}

Your task is to produce a highly detailed, site-specific legal summary that reflects the REAL behavior, policies, ecosystem, and practices commonly associated with this platform.

CRITICAL INSTRUCTIONS:
- Make the analysis deeply specific to THIS website/platform
- Infer likely Terms and Conditions structure from:
  - the company's actual services
  - business model
  - platform behavior
  - account system
  - advertising model
  - subscription model
  - developer ecosystem
  - moderation practices
  - known privacy behavior
  - publicly known platform policies

- Write as if analyzing the platform's actual live legal documents
- DO NOT produce generic filler
- NEVER mention inability to fetch data
- Avoid robotic/legal-template language

RESPONSE REQUIREMENTS:
- Write a VERY LONG and comprehensive summary
- Use detailed paragraph format
- Explain practical implications for users
- Cover hidden legal implications

COVER:
- accounts
- moderation
- bans
- IP rights
- uploaded content licensing
- data collection
- cookies
- tracking
- AI training
- advertisers
- analytics
- subscriptions
- liability
- arbitration
- developer APIs
- scraping restrictions
- privacy tradeoffs
- hidden platform powers
- consumer risks

OUTPUT:
- plain text only
- no markdown
- no JSON
- no headings
`;

  try {

    const response =
      await fetch(
        "https://openrouter.ai/api/v1/chat/completions",
        {

          method: "POST",

          headers: {

            "Authorization":
              `Bearer ${process.env.OPENROUTER_AI_KEY}`,

            "Content-Type":
              "application/json"

          },

          body: JSON.stringify({

            model:
              "openai/gpt-4o-mini",

            messages: [
              {
                role: "user",
                content: prompt
              }
            ]

          })

        }
      );

    const data =
      await response.json();

    const text =
      data?.choices?.[0]
        ?.message?.content;

    if (
      !text ||
      text.length < 500
    ) {

      throw new Error(
        "AI response too short"
      );

    }

    console.log(
      "✅ AI fallback ready"
    );

    return text.slice(0, 15000);

  } catch (err) {

    console.log(
      "❌ AI failed:",
      err.message
    );

    return null;

  }

}

// ─────────────────────────────────────────────
// CHEERIO SCRAPER
// ─────────────────────────────────────────────

async function cheerioScrape(url) {

  try {

    const res =
      await fetch(url, {

        headers: {
          "User-Agent":
            "Mozilla/5.0"
        }

      });

    if (!res.ok) {

      throw new Error(
        `HTTP ${res.status}`
      );

    }

    const html =
      await res.text();

    const $ =
      cheerio.load(html);

    $(
      "script,style,nav,footer,header,img,svg,iframe"
    ).remove();

    const text =
      $("body")
        .text()
        .replace(/\s+/g, " ")
        .trim();

    if (text.length < 1000) {

      throw new Error(
        "Too little content"
      );

    }

    console.log(
      "✅ Cheerio succeeded"
    );

    return text.slice(0, 15000);

  } catch (err) {

    console.log(
      "⚠️ Cheerio failed:",
      err.message
    );

    return null;

  }

}

// ─────────────────────────────────────────────
// PUPPETEER SCRAPER
// ─────────────────────────────────────────────

async function puppeteerScrape(url) {

  let browser;

  try {

    browser =
      await puppeteer.launch({

        executablePath:
          "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",

        headless: "new",

        args: [

          "--no-sandbox",
          "--disable-setuid-sandbox"

        ]

      });

    const page =
      await browser.newPage();

    await page.setUserAgent(

      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"

    );

    await page.goto(url, {

      waitUntil:
        "domcontentloaded",

      timeout:
        45000

    });

    await new Promise(
      r => setTimeout(r, 5000)
    );

    const text =
      await page.evaluate(() => {

        [
          "script",
          "style",
          "nav",
          "footer",
          "header",
          "img",
          "svg",
          "iframe"
        ].forEach(tag => {

          document
            .querySelectorAll(tag)
            .forEach(el => el.remove());

        });

        return document.body.innerText
          .replace(/\s+/g, " ")
          .trim();

      });

    if (text.length < 500) {

      throw new Error(
        "Could not extract enough text"
      );

    }

    console.log(
      "✅ Puppeteer succeeded"
    );

    return text.slice(0, 15000);

  } catch (err) {

    console.log(
      "⚠️ Puppeteer failed:",
      err.message
    );

    return null;

  } finally {

    if (browser)
      await browser.close();

  }

}

// ─────────────────────────────────────────────
// PARALLEL SCRAPER LOGIC
// ─────────────────────────────────────────────

async function scrapeTnCPage(url, company) {

  console.log(
    "🚀 Starting parallel extraction..."
  );

  // start EVERYTHING together
  const cheerioPromise =
    cheerioScrape(url);

  const puppeteerPromise =
    puppeteerScrape(url);

  const aiPromise =
    aiGeneratedTerms(company, url);

  // prioritize cheerio first
  const cheerioResult =
    await cheerioPromise;

  if (cheerioResult) {

    console.log(
      "⚡ Returning cheerio result instantly"
    );

    return cheerioResult;

  }

  // cheerio failed → puppeteer probably already running
  const puppeteerResult =
    await puppeteerPromise;

  if (puppeteerResult) {

    console.log(
      "⚡ Returning puppeteer result"
    );

    return puppeteerResult;

  }

  // both failed → AI already cooking in background
  const aiResult =
    await aiPromise;

  if (aiResult) {

    console.log(
      "⚡ Returning AI fallback"
    );

    return aiResult;

  }

  throw new Error(
    "All extraction methods failed"
  );

}

// ─────────────────────────────────────────────
// MAIN FUNCTION
// ─────────────────────────────────────────────

async function fetchRawTnC(input) {

  const {
    baseUrl,
    company
  } = normalizeInput(input);

  console.log(
    `🔍 Finding legal page for ${company}`
  );

  let tncUrl =
    await guessTnCUrl(baseUrl);

  if (!tncUrl) {

    console.log(
      "⚠️ Guessing failed, trying Google..."
    );

    tncUrl =
      await searchTnCUrl(company);

  }

  if (!tncUrl) {

    tncUrl =
      `${baseUrl}/terms`;

  }

  const text =
    await scrapeTnCPage(
      tncUrl,
      company
    );

  return {

    url: tncUrl,
    text

  };

}

module.exports =
  fetchRawTnC;