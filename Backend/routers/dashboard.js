const router = require("express").Router();

const Policy =
require("../models/policyModel");

const fetchRawTnC =
require("../utils/fetchRawTnC");

const authMiddleware =
require('../middleware/authMiddleware');

async function compareWithAI(oldText, newText) {
    const prompt = `
Compare these two Terms and Conditions.

OLD:
${oldText.slice(0, 3000)}

NEW:
${newText.slice(0, 3000)}

Return ONLY JSON in this format:
{
  "changes": [
    {
      "clause": "Old clause: ...\\nNew clause: ...",
      "description": "What changed and why it matters"
    }
  ],
  "summary": "Short explanation of overall changes"
}

Rules:
- Each change must describe a REAL difference
- In clause field include BOTH old and new clause
- Put old and new on separate lines
- Be concise but meaningful
- DO NOT use placeholders
- DO NOT add markdown
- DO NOT add extra text outside JSON
`;

    const response = await fetch(
        "https://openrouter.ai/api/v1/chat/completions",
        {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${process.env.OPENROUTER_AI_KEY}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model: "openai/gpt-4o-mini",
                messages: [
                    {
                        role: "user",
                        content: prompt
                    }
                ],
                response_format: { type: "json_object" }
            })
        }
    );

    const data = await response.json();

    if (data.error) {
        throw new Error(data.error.message);
    }

    return JSON.parse(data.choices[0].message.content);
}

// ─────────────────────────────────────────────
// ADD COMPANY
// ─────────────────────────────────────────────

router.post(

    "/add",

    authMiddleware,

    async (req, res) => {

        try {

            const {
                comp,
                user
            } = req.body;

            if (!comp) {

                return res.status(400).json({

                    error:
                    "Company required"

                });

            }

            const cleanUser =

                user
                    ? user
                        .trim()
                        .toLowerCase()
                    : "all";

            const cleanComp =

                comp
                    .trim()
                    .toLowerCase();

            const exists =

                await Policy.findOne({

                    company: cleanComp,

                    user: cleanUser

                });

            if (exists) {

                return res.json({

                    message:
                    "Company already exists",

                    data:
                    exists

                });

            }

            const {
                url,
                text
            } = await fetchRawTnC(cleanComp);

            await Policy.create({

                company:
                    cleanComp,

                user:
                    cleanUser,

                url:
                    url,

                rawText:
                    text

            });

            res.json({

                success: true,

                source: url

            });

        } catch (err) {

            console.log(
                "🔥 Add Error:",
                err.message
            );

            res.status(500).json({

                error:
                err.message

            });

        }

    }

);

// ─────────────────────────────────────────────
// GET COMPANIES
// ─────────────────────────────────────────────

router.get(
  "/companies/:user",
  async (req, res) => {

    try {

      const email =
        req.params.user
          .trim()
          .toLowerCase();

      let query = {};

      // GUEST

      if (email === "all") {

        query = {

          user: {

            $regex: "^all$",

            $options: "i"

          }

        };

      }

      // LOGGED USER

      else {

        query = {

          $or: [

            {

              user: {

                $regex: "^all$",

                $options: "i"

              }

            },

            {

              user: {

                $regex: `^${email}$`,

                $options: "i"

              }

            }

          ]

        };

      }

      const data =
        await Policy.find(query);

      res.json(data);

    } catch (err) {

      console.log(err);

      res.status(500).json({
        error: err.message
      });

    }

  }
);
router.get("/check/:company", async (req, res) => {
  try {
    const company = req.params.company;

    const policy = await Policy.findOne({
      company: new RegExp(`^${company}$`, "i")
    });

    if (!policy) {
      return res.status(404).json({ error: "Company not found" });
    }

    // Use stored URL if available, else re-discover
    const fetchInput = policy.url || policy.company;
    console.log(`🔍 Fetching latest T&C for: ${fetchInput}`);

    // Fetch real T&C (uses scraper defined in same file)
    const { url, text: newText } = await fetchRawTnC(fetchInput);

    // Compare old vs new
    const diff = await compareWithAI(policy.rawText, newText);

    // Save new snapshot
    policy.rawText = newText;
    policy.url = url;
    policy.updatedAt = new Date();
    await policy.save();

    res.json({ ...diff, source: url });

  } catch (err) {
    console.log("🔥 Check Error:", err.message);
    res.status(500).json({ error: err.message });
  }
});
router.post("/policy-changes", async (req, res) => {
  try {
    const { companies, lastLogin, currentLogin } = req.body;

    const results = await Promise.all(
      companies.map(async (item) => {
        const company = item.company;

        // FETCH POLICY
        const policy = await Policy.findOne({
          company: new RegExp(`^${company}$`, "i")
        });

        // SKIP IF NOT FOUND OR NOT UPDATED
        if (!policy) return null;
        if (new Date(policy.updatedAt) <= new Date(lastLogin)) return null;

        // SHORT AI SUMMARY
        const prompt = `
A user last logged in at: ${lastLogin}
This policy was updated at: ${policy.updatedAt}
Company: ${company}

Summarize ONLY the important policy changes briefly.

Rules:
- Maximum 3 bullet points
- Short and concise
- Mention risk level if important
- Plain English
`;

        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.OPENROUTER_AI_KEY}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            model: "openai/gpt-4o-mini",
            messages: [{ role: "user", content: prompt }]
          })
        });

        const data = await response.json();
        const summary = data?.choices?.[0]?.message?.content || "Policy updated.";

        return { company, summary };
      })
    );

    // Filter out nulls (not found / not updated)
    res.json(results.filter(Boolean));

  } catch (err) {
    console.log(err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;