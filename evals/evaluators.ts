// مسیر فایل: evals/evaluators.ts

import { z } from "zod";
import { generateObject } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import type { 
  SingleTurnResult, 
  MultiTurnResult, 
  EvalTarget, 
  MultiTurnTarget,
  MultiTurnResultExt, 
  MultiTurnTargetExt 
} from "./types.js";

// اتصال به لوله امنِ قاضی (برای تابع llmJudge)
const googleProxy = createGoogleGenerativeAI({
  apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
  baseURL: "https://xqyoldhkoutetvajlmtm.supabase.co/functions/v1/gemini-proxy/v1beta",
});

// ==========================================
// بخش اول: مصحح‌های امتحان تک‌مرحله‌ای (درس ۳)
// ==========================================

/**
 * مصحح اول: آیا ابزارهای مورد انتظار به درستی انتخاب شدند؟
 */
export function toolsSelected(
  output: SingleTurnResult | MultiTurnResult,
  target: EvalTarget | MultiTurnTarget,
): number {
  const expectedTools =
    "expectedTools" in target
      ? target.expectedTools
      : "expectedToolOrder" in target
        ? target.expectedToolOrder
        : undefined;

  if (!expectedTools?.length) return 1;

  const selected = new Set(
    "toolNames" in output ? output.toolNames : output.toolsUsed,
  );

  return expectedTools.every((t) => selected.has(t)) ? 1 : 0;
}

/**
 * مصحح دوم: آیا از ابزارهای ممنوعه دوری کرد؟
 */
export function toolsAvoided(
  output: SingleTurnResult | MultiTurnResult,
  target: EvalTarget | MultiTurnTarget,
): number {
  if (!target.forbiddenTools?.length) return 1;

  const selected = new Set(
    "toolNames" in output ? output.toolNames : output.toolsUsed,
  );

  return target.forbiddenTools.some((t) => selected.has(t)) ? 0 : 1;
}

/**
 * مصحح سوم: آیا ابزارها را به ترتیبِ درستی صدا زد؟
 */
export function toolOrderCorrect(
  output: MultiTurnResult,
  target: MultiTurnTarget,
): number {
  if (!target.expectedToolOrder?.length) return 1;

  const actualOrder = output.toolCallOrder;

  let expectedIdx = 0;
  for (const toolName of actualOrder) {
    if (toolName === target.expectedToolOrder[expectedIdx]) {
      expectedIdx++;
      if (expectedIdx === target.expectedToolOrder.length) break;
    }
  }

  return expectedIdx / target.expectedToolOrder.length;
}

export function toolSelectionScore(output: any, target: any): number {
  return toolsSelected(output, target); 
}

// ==========================================
// بخش دوم: قاضی هوشمند (درس ۵)
// ==========================================

// تعریف یک فرم نمره‌دهیِ اجباری برای قاضی
const judgeSchema = z.object({
  score: z
    .number()
    .min(1)
    .max(10)
    .describe("Score from 1-10 where 10 is perfect"),
  reason: z.string().describe("Brief explanation for the score"),
});

/**
 * معلم مصحح جدید: بررسی کیفیت خروجی با کمک هوش مصنوعی
 */
export async function llmJudge(
  output: MultiTurnResultExt,
  target: MultiTurnTargetExt,
): Promise<number> {
  const result = await generateObject({
    model: googleProxy("gemini-2.5-flash"), // قاضی ما جمینای است
    schema: judgeSchema,
    schemaName: "evaluation",
    schemaDescription: "Evaluation of an AI agent response",
    messages: [
      {
        role: "system",
        content: `You are an evaluation judge. Score the agent's response on a scale of 1-10.

Scoring criteria:
- 10: Response fully addresses the task using tool results correctly
- 7-9: Response is mostly correct with minor issues
- 4-6: Response partially addresses the task
- 1-3: Response is mostly incorrect or irrelevant`,
      },
      {
        role: "user",
        content: `Task: ${target.originalTask}

Tools called: ${JSON.stringify(output.toolCallOrder)}
Tool results provided: ${JSON.stringify(target.mockToolResults)}

Agent's final response: ${output.text}

Evaluate if this response correctly uses the tool results to answer the task.`,
      },
    ],
  });

  // تبدیل نمره ۱-۱۰ به بازه ۰ تا ۱ (برای هماهنگی با داشبورد Laminar)
  return result.object.score / 10;
}