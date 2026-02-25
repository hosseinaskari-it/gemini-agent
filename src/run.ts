// مسیر فایل: src/run.ts

import "dotenv/config";
import { streamText, type ModelMessage } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { Laminar, getTracer } from "@lmnr-ai/lmnr";
import { tools } from "./tools/index.js";
import { executeTool } from "./executeTool.js";
import type { AgentCallbacks, ToolCallInfo } from "./types.js";

Laminar.initialize({
  projectApiKey: process.env.LMNR_PROJECT_API_KEY,
});

const googleProxy = createGoogleGenerativeAI({
  apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
  baseURL: "https://xqyoldhkoutetvajlmtm.supabase.co/functions/v1/gemini-proxy/v1beta",
});

const SYSTEM_PROMPT = "You are a helpful and highly intelligent AI assistant. Use your tools whenever necessary to fulfill the user's request. Think step-by-step.";

export async function runAgent(
  userMessage: string,
  conversationHistory: ModelMessage[],
  callbacks: AgentCallbacks
): Promise<ModelMessage[]> {
  
  const messages: ModelMessage[] = [
    { role: "system", content: SYSTEM_PROMPT },
    ...conversationHistory,
    { role: "user", content: userMessage },
  ];

  let fullResponse = "";
  let iterations = 0;
  const MAX_ITERATIONS = 10; 

  while (iterations < MAX_ITERATIONS) {
    iterations++;

    const result = streamText({
      model: googleProxy("gemini-2.5-flash"),
      messages,
      tools,
      experimental_telemetry: {
        isEnabled: true,
        tracer: getTracer(),
      },
    });

    const toolCalls: ToolCallInfo[] = [];
    let currentText = "";
    let streamError: Error | null = null;

    try {
      for await (const chunk of result.fullStream) {
        if (chunk.type === "text-delta") {
          currentText += chunk.text;
          callbacks.onToken(chunk.text); 
        }

        if (chunk.type === "tool-call") {
          const input = "args" in chunk ? chunk.args : ("input" in chunk ? chunk.input : {});
          toolCalls.push({
            toolCallId: chunk.toolCallId,
            toolName: chunk.toolName,
            args: input as Record<string, unknown>,
          });
          callbacks.onToolCallStart(chunk.toolName, input as Record<string, unknown>);
        }
      }
    } catch (error) {
      streamError = error as Error;
      if (!currentText && !streamError.message.includes("No output generated")) {
        throw streamError;
      }
    }

    fullResponse += currentText;

    if (streamError && !currentText) {
      fullResponse = "I apologize, but I encountered an error. Please try again.";
      callbacks.onToken(fullResponse);
      break;
    }

    const finishReason = await result.finishReason;

    if (finishReason !== "tool-calls" || toolCalls.length === 0) {
      const responseMessages = await result.response;
      messages.push(...responseMessages.messages);
      break;
    }

    const responseMessages = await result.response;
    messages.push(...responseMessages.messages);

    for (const tc of toolCalls) {
      const toolResultStr = await executeTool(tc.toolName, tc.args);
      callbacks.onToolCallEnd(tc.toolName, toolResultStr);

      messages.push({
        role: "tool",
        content: [
          {
            type: "tool-result",
            toolCallId: tc.toolCallId,
            toolName: tc.toolName,
            output: { type: "text", value: toolResultStr },
          },
        ],
      } as ModelMessage); 
    }
  } // پایان حلقه while

  callbacks.onComplete(fullResponse);

  // 👈 این همان خطی است که پاک شده بود و تایپ‌اسکریپت دنبالش می‌گشت!
  return messages; 
}