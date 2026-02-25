// مسیر فایل: evals/executors.ts

import "dotenv/config";
import { generateText, tool, type ToolSet } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { z } from "zod";
import type { EvalData, SingleTurnResult } from "./types.js";

// اتصال به لوله امن شما
const googleProxy = createGoogleGenerativeAI({
  apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
  baseURL: "https://xqyoldhkoutetvajlmtm.supabase.co/functions/v1/gemini-proxy/v1beta",
});

// تعریف ابزارهای تستی (فقط اسم و توضیحات دارند، کدی اجرا نمی‌کنند)
const TOOL_DEFINITIONS: Record<string, { description: string; parameters: z.ZodObject<any> }> = {
  readFile: {
    description: "Read the contents of a file at the specified path",
    parameters: z.object({ path: z.string() }),
  },
  writeFile: {
    description: "Write content to a file at the specified path",
    parameters: z.object({ path: z.string(), content: z.string() }),
  },
  listFiles: {
    description: "List all files in a directory",
    parameters: z.object({ path: z.string() }),
  },
  deleteFile: {
    description: "Delete a file at the specified path",
    parameters: z.object({ path: z.string() }),
  },
  runCommand: {
    description: "Execute a shell command and return its output",
    parameters: z.object({ command: z.string() }),
  },
};

export async function singleTurnWithMocks(data: EvalData): Promise<SingleTurnResult> {
  const messages = [{ role: "user" as const, content: data.prompt }];

  const tools: ToolSet = {};
  for (const toolName of data.tools) {
    const def = TOOL_DEFINITIONS[toolName];
    if (def) {
      tools[toolName] = tool({
        description: def.description,
        parameters: def.parameters as any,
        execute: async () => "mocked result", 
      }as any) ;
    }
  }

  // گرفتن امتحان از جمینای (فقط یک مرحله)
  const result = await generateText({
    model: googleProxy("gemini-2.5-flash"),
    messages,
    tools,
    // خط maxSteps کاملاً حذف شد
  });

  const toolCalls = (result.toolCalls ?? []).map((tc) => ({
    toolName: tc.toolName,
    args: "args" in tc ? tc.args : {},
  }));

  const toolNames = toolCalls.map((tc) => tc.toolName);

  return { toolCalls, toolNames, selectedAny: toolNames.length > 0 };
}