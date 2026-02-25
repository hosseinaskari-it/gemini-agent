// مسیر فایل: evals/evaluators.ts

import type { SingleTurnResult, MultiTurnResult, EvalTarget, MultiTurnTarget } from "./types.ts";

/**
 * مصحح اول: آیا ابزارهای مورد انتظار به درستی انتخاب شدند؟
 * (برای سوالات طلایی)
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
 * (برای سوالات منفی) - اگر از ابزار ممنوعه استفاده کند نمره ۰ می‌گیرد.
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

// یک تابع کمکی ساده برای محاسبه نمره (مربوط به بخش secondary که در درس بود)
export function toolSelectionScore(output: any, target: any): number {
  return toolsSelected(output, target); // فعلاً همان منطق طلایی را برایش در نظر می‌گیریم
}