const router = require("express").Router();

const fetch = require("node-fetch");
const fetchRawTnC =
  require("../utils/fetchRawTnC");

// ─────────────────────────────────────────────
// AI Analyzer
// ─────────────────────────────────────────────

async function analyzeTnC(
  company,
  tncText,
  tncUrl
) {
  const prompt = `

Below is the REAL Terms and Conditions text
fetched from:

${tncUrl}

Analyze ONLY the provided text.

Return ONLY valid JSON:

{
  "summary": "...",

  "risks": [
    {
      "clause": "...",
      "reason": "...",
      "severity": "low | medium | high"
    }
  ],

  "Risk Score": {
    "high": 0,
    "medium": 0
  }
}

TERMS:

${tncText}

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
            ],

            response_format: {
              type: "json_object"
            }

          })

        }
      );

    const data =
      await response.json();

    if (
      !data ||
      !data.choices ||
      !data.choices[0]
    ) {

      throw new Error(

        data?.error?.message ||

        "Invalid AI response"

      );

    }

    const content =
      data.choices[0]
        ?.message
        ?.content;

    if (!content) {

      throw new Error(
        "Empty AI content"
      );

    }

    return JSON.parse(content);

  } catch (err) {

    console.log(
      "AI ANALYSIS FAILED:",
      err.message
    );

    return {

      summary:
        "AI analysis failed.",

      risks: [],

      "Risk Score": {

        high: 0,
        medium: 0

      }

    };

  }

}

// ─────────────────────────────────────────────
// Route
// ─────────────────────────────────────────────

router.post(
  "/checkT&Cs",

  async (req, res) => {

    try {

      const { URL } =
        req.body;

      if (!URL) {

        return res
          .status(400)
          .json({
            error:
              "URL required"
          });

      }

      // Get REAL Terms

      const {
        url,
        text
      } =
        await fetchRawTnC(URL);

      // Analyze

      const result =
        await analyzeTnC(
          URL,
          text,
          url
        );

      result.source = url;

      res.json(result);

    } catch (err) {

      console.log(err);

      res.status(500).json({

        error:
          err.message

      });

    }

  }

);
router.post("/compare", async (req, res) => {

  try {

    const {
      url1,
      url2
    } = req.body

    // FETCH BOTH T&Cs TOGETHER
    const [
      tnc1,
      tnc2
    ] = await Promise.all([

      fetchRawTnC(url1),
      fetchRawTnC(url2)

    ])

    // ANALYZE BOTH TOGETHER
    const [
      result1,
      result2
    ] = await Promise.all([

      analyzeTnC(
        url1,
        tnc1.text,
        tnc1.url
      ),

      analyzeTnC(
        url2,
        tnc2.text,
        tnc2.url
      )

    ])

    result1.source =
      tnc1.url

    result2.source =
      tnc2.url

    res.json({

      site1: result1,
      site2: result2

    })

  } catch (err) {

    console.log(err)

    res.status(500).json({

      error: err.message

    })

  }

})

module.exports = router;