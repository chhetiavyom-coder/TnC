const mongoose = require("mongoose");
const fetchRawTnC = require("./utils/fetchRawTnC");
const Policy = require("./models/policyModel");
require("dotenv").config();

mongoose.connect("mongodb://127.0.0.1:27017/tncDB")
.then(() => console.log("✅ DB Connected"))
.catch(err => console.log("❌ DB Error:", err));

const sites = [
  { company: "Instagram", url: "https://www.instagram.com",user:"All"
   },
  { company: "Facebook", url: "https://www.facebook.com" ,user:"All"
  },
  { company: "X", url: "https://x.com", user:"All"
   },
  { company: "Reddit", url: "https://www.reddit.com" , user:"All"
  },
  { company: "Google", url: "https://www.google.com" , user:"All"
  },
  { company: "Amazon", url: "https://www.amazon.in", user:"All"
   }
];

// delay to avoid rate limits
function delay(ms) {
    return new Promise(res => setTimeout(res, ms));
}

async function seed() {
    for (let site of sites) {
        try {
            console.log(`⏳ Fetching ${site.company}...`);

            const exists = await Policy.findOne({ company: site.company });

            const {url,text} = await fetchRawTnC(site.url);

            if (!text || text.length < 200) {
                console.log(`❌ Weak/failed summary for ${site.company}`);
                continue;}


            if (exists) {
                // 🔄 update existing
                exists.rawText = text;
                exists.url = url;
                exists.user = site.user;
                await exists.save();

                console.log(`🔄 ${site.company} updated`);
            } else {
                // ✅ create new
                await Policy.create({
                    company: site.company,
                    url: site.url,
                    rawText: text,
                    user:site.user
                });

                console.log(`✅ ${site.company} stored`);
            }

            await delay(2000);

        } catch (err) {
            console.log(`🔥 Error ${site.company}:`, err.message);
        }
    }

    console.log("🎉 Seeding complete");
    process.exit();
}

seed();