// مسیر فایل: evals/file-tools.eval.ts

import "dotenv/config";
import { evaluate } from "@lmnr-ai/lmnr";
import { toolsSelected, toolsAvoided, toolSelectionScore } from "./evaluators.js";
import type { EvalData, EvalTarget } from "./types.js";
import { singleTurnWithMocks } from "./executors.js";
import fs from "fs"; // ابزار فایل‌خوانِ نود جی‌اس

// خواندن فایل سوالات (جیسون) به صورت دستی برای دور زدن خطای تایپ‌اسکریپت
const fileUrl = new URL("./data/file-tools.json", import.meta.url);
const dataset = JSON.parse(fs.readFileSync(fileUrl, "utf-8"));

const executor = async (data: EvalData) => {
  return singleTurnWithMocks(data);
};

// شروع فرآیند امتحان و ارسال به داشبورد Laminar
evaluate({
  data: dataset as Array<{ data: EvalData; target: EvalTarget }>,
  executor,
  evaluators: {
    toolsSelected: (output, target) => {
      if (target?.category !== "golden") return 1; 
      return toolsSelected(output, target);
    },
    toolsAvoided: (output, target) => {
      if (target?.category !== "negative") return 1; 
      return toolsAvoided(output, target);
    },
    selectionScore: (output, target) => {
      if (target?.category !== "secondary") return 1; 
      return toolSelectionScore(output, target);
    },
  },
  config: {
    projectApiKey: process.env.LMNR_PROJECT_API_KEY,
  },
  groupName: "file-tools-selection",
});