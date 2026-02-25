// مسیر فایل: src/index.ts

// @ts-ignore
import { runAgent } from "./run.ts";

async function main() {
  console.log("🚀 Starting the Autonomous Agent Loop with File System Tools...\n");

  const prompt = "Create a folder named 'agent-workspace' in the current directory. Inside it, write a file named 'hello.txt' with the content 'Hello from Gemini! I can write files now!'. Then, read the file to verify, and tell me what you did.";

  await runAgent(
    prompt, 
    [], 
    {
      // 👇 نوع متغیرها را اینجا به صورت صریح (string و any) تعریف کردیم
      onToken: (text: string) => process.stdout.write(text), 
      onToolCallStart: (name: string, args: any) => console.log(`\n\n🤔 [Agent Thinking]: I need to use the '${name}' tool...`),
      onToolCallEnd: (name: string, result: any) => console.log(`\n✅ [Tool Finished]: '${name}' returned data. Going back to Agent... \n🤖 Agent:`),
      onComplete: () => console.log("\n\n🎉 [System]: Task Completely Finished! Agent exited the loop.")
    }
  );
}

main();