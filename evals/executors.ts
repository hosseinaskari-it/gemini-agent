// مسیر فایل: evals/executors.ts

import "dotenv/config";
import { generateText, tool, type ToolSet, type ModelMessage } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { z } from "zod";
import type { 
  EvalData, 
  SingleTurnResult, 
  MultiTurnEvalData, 
  MultiTurnResultExt, 
  MockToolDef 
} from "./types";

// 🚀 ترفند قطعی برای دور زدن تحریم‌ها و اتصال به پروکسیِ اختصاصی
const googleProxy = createGoogleGenerativeAI({
  apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
  fetch: async (url, options) => {
    const proxyUrl = url.toString().replace(
      "https://generativelanguage.googleapis.com/v1beta",
      "https://xqyoldhkoutetvajlmtm.supabase.co/functions/v1/gemini-proxy/v1beta"
    );
    return fetch(proxyUrl, options);
  }
});

// ==========================================
// بخش اول: ابزارها و اجرای تک‌مرحله‌ای (درس ۳)
// ==========================================

const TOOL_DEFINITIONS: Record<string, { description: string; parameters: z.ZodObject<any> }> = {
  readFile: { description: "Read the contents of a file at the specified path", parameters: z.object({ path: z.string() }) },
  writeFile: { description: "Write content to a file at the specified path", parameters: z.object({ path: z.string(), content: z.string() }) },
  listFiles: { description: "List all files in a directory", parameters: z.object({ path: z.string() }) },
  deleteFile: { description: "Delete a file at the specified path", parameters: z.object({ path: z.string() }) },
  runCommand: { description: "Execute a shell command and return its output", parameters: z.object({ command: z.string() }) },
};

export async function singleTurnWithMocks(data: EvalData): Promise<SingleTurnResult> {
  const messages = [{ role: "user" as const, content: data.prompt }];
  const tools: ToolSet = {};
  for (const toolName of data.tools) {
    const def = TOOL_DEFINITIONS[toolName];
    if (def) {
      tools[toolName] = tool({
        description: def.description,
        parameters: def.parameters,
        execute: async () => "mocked result", 
      } as any);
    }
  }

  const result = await generateText({
    model: googleProxy("gemini-2.5-flash"),
    messages,
    tools,
  });

  const toolCalls = (result.toolCalls ?? []).map((tc) => ({
    toolName: tc.toolName,
    args: "args" in tc ? tc.args : {},
  }));
  const toolNames = toolCalls.map((tc) => tc.toolName);
  return { toolCalls, toolNames, selectedAny: toolNames.length > 0 };
}

// ==========================================
// بخش دوم: اجرای چندمرحله‌ای با قاضی (درس ۵)
// ==========================================

const SYSTEM_PROMPT = "You are a helpful AI assistant. Use tools to solve the user's request. Think step-by-step.";

function buildMockedTools(mockDefs: Record<string, MockToolDef>): ToolSet {
  const tools: ToolSet = {};
  for (const [name, def] of Object.entries(mockDefs)) {
    tools[name] = tool({
      description: def.description,
      parameters: z.object({}) as any, 
      execute: async () => {
        return typeof def.result === "string" ? def.result : JSON.stringify(def.result);
      },
    } as any);
  }
  return tools;
}

export async function multiTurnWithMocks(data: MultiTurnEvalData): Promise<MultiTurnResultExt> {
  const tools = buildMockedTools(data.mockTools);

  const messages: ModelMessage[] = data.messages ?? [
    { role: "system", content: SYSTEM_PROMPT },
    { role: "user", content: data.prompt! },
  ];

  const result = await generateText({
    model: googleProxy("gemini-2.5-flash"),
    messages,
    tools,
    ...({ maxSteps: data.config?.maxSteps ?? 10 } as any)
  });

  const allToolCalls: string[] = [];
  
  const steps = result.steps.map((step) => {
    const stepToolCalls = (step.toolCalls ?? []).map((tc) => {
      allToolCalls.push(tc.toolName);
      return {
        toolName: tc.toolName,
        args: "args" in tc ? tc.args : {},
      };
    });

    const stepToolResults = (step.toolResults ?? []).map((tr) => ({
      toolName: tr.toolName,
      result: "result" in tr ? tr.result : tr,
    }));

    return {
      toolCalls: stepToolCalls.length > 0 ? stepToolCalls : undefined,
      toolResults: stepToolResults.length > 0 ? stepToolResults : undefined,
      text: step.text || undefined,
    };
  });

  const toolsUsed = [...new Set(allToolCalls)];

  return {
    text: result.text,
    steps,
    toolsUsed,
    toolCallOrder: allToolCalls,
  };
}