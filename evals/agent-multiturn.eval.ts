// مسیر فایل: evals/agent-multiturn.eval.ts

import "dotenv/config";
import fs from "fs";
import { evaluate } from "@lmnr-ai/lmnr";

// @ts-ignore
import { toolOrderCorrect, toolsAvoided, llmJudge } from "./evaluators.ts";
// @ts-ignore
import { multiTurnWithMocks } from "./executors.ts";
// @ts-ignore
import type { MultiTurnEvalData, MultiTurnTargetExt, MultiTurnResultExt } from "./types.ts";

const fileUrl = new URL("./data/agent-multiturn.json", import.meta.url);
const dataset = JSON.parse(fs.readFileSync(fileUrl, "utf-8"));

const executor = async (data: MultiTurnEvalData): Promise<MultiTurnResultExt> => {
  return multiTurnWithMocks(data);
};

evaluate({
  data: dataset as Array<{ data: MultiTurnEvalData; target: MultiTurnTargetExt }>,
  executor,
  evaluators: {
    // ۱. بررسی ترتیب ابزارها
    toolOrder: (output, target) => {
      if (!target) return 1;
      // 👈 ترفند: با as any گیرِ تایپ‌اسکریپت را دور می‌زنیم
      return toolOrderCorrect(output as any, target as any);
    },
    // ۲. بررسی استفاده نکردن از ابزارهای ممنوعه
    toolsAvoided: (output, target) => {
      if (!target?.forbiddenTools?.length) return 1;
      // 👈 ترفند: با as any گیرِ تایپ‌اسکریپت را دور می‌زنیم
      return toolsAvoided(output as any, target as any);
    },
    // ۳. قاضی هوشمند (تابع جدید خودش با تایپ‌های جدید سازگار است)
    outputQuality: async (output, target) => {
      if (!target) return 1;
      return await llmJudge(output, target);
    },
  },
  config: {
    projectApiKey: process.env.LMNR_PROJECT_API_KEY,
  },
  groupName: "agent-multiturn",
});