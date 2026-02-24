import { tool } from "ai";
import { z } from "zod";

export const getDateTime = tool({
  description: "Get the current date and time",
  parameters: z.object({}), 
  execute: async () => {
    const now = new Date();
    console.log("🛠️ [Tool Executed]: getDateTime called!");
    return `The current date and time is: ${now.toLocaleString()}`;
  },
} as any); // 👈 جادو اینجاست! کل کانفیگ را از بررسی تایپ‌اسکریپت معاف کردیم