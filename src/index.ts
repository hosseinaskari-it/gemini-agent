// مسیر فایل: src/index.ts

import { runAgent } from "./run.js";

async function main() {
  console.log("🚀 Starting the Autonomous Agent Loop...\n");

  // ما از ایجنت سوالی می‌پرسیم که مجبور شود از حلقه مکالمه و ابزار استفاده کند
  await runAgent(
    "Hello! Please tell me exactly what time it is right now?", 
    [], // تاریخچه مکالمه (فعلاً خالی)
    {
      // این کالبک‌ها دقیقاً همان چیزی است که کاربر در صفحه نمایش (یا ترمینال) می‌بیند
      onToken: (text) => process.stdout.write(text), 
      onToolCallStart: (name, args) => console.log(`\n\n🤔 [Agent Thinking]: I need to use the '${name}' tool...`),
      onToolCallEnd: (name, result) => console.log(`\n✅ [Tool Finished]: '${name}' returned data. Going back to Agent... \n🤖 Agent:`),
      onComplete: () => console.log("\n\n🎉 [System]: Task Completely Finished! Agent exited the loop.")
    }
  );
}

main();