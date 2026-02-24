import "dotenv/config";
import { generateText, type ModelMessage } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { tools } from "./tools/index.js";

const googleProxy = createGoogleGenerativeAI({
  apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
  baseURL: "https://xqyoldhkoutetvajlmtm.supabase.co/functions/v1/gemini-proxy/v1beta",
});

async function main() {
  console.log("🚀 Agent Starting...");
  
  const messages: ModelMessage[] = [
    { role: "user", content: "Hello! Can you tell me exactly what time it is right now and what day it is?" }
    //{ role: "user", content: "Hello! Can you explain what an AI agent is in one simple sentence?" }
  ];

  try {
    console.log("🧠 Step 1: Agent is thinking...");
    const step1 = await generateText({
      model: googleProxy("gemini-2.5-flash"),
      tools: tools,
      messages: messages, 
    });

   
    if (step1.toolResults && step1.toolResults.length > 0) {
      console.log(`✅ Tool Executed Successfully! Result sent back to Agent.`);

     
      messages.push(...step1.response.messages);

      console.log("🧠 Step 2: Agent is analyzing the tool result...");
      
     
      const step2 = await generateText({
        model: googleProxy("gemini-2.5-flash"),
        tools: tools,
        messages: messages,
      });

  
      console.log("\n🤖 Agent:", step2.text);
    } else {
      
      console.log("\n🤖 Agent:", step1.text);
    }

  } catch (error) {
    console.error("\n❌ Error:", error);
  }
}

main();