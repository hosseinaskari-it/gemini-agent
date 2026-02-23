import "dotenv/config";
import { generateText } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";

// اتصال به جمینای از طریق لوله امن Supabase شما
const googleProxy = createGoogleGenerativeAI({
  apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
  baseURL: "https://xqyoldhkoutetvajlmtm.supabase.co/functions/v1/gemini-proxy/v1beta",
});

async function main() {
  console.log("🚀 Agent Starting...");
  console.log("🌐 Routing traffic securely through Supabase Middleware...");

  try {
    const result = await generateText({
      model: googleProxy("gemini-2.5-flash"),
      // پرامپت به انگلیسی تغییر کرد
      prompt: "Tell me a short, funny joke about frontend developers and React.",
    });

    console.log("\n🤖 Agent:", result.text);
  } catch (error) {
    console.error("\n❌ Error:", error);
  }
}

main();