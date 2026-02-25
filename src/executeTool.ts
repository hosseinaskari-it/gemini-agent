

import { tools } from "./tools/index.js";


export async function executeTool(toolName: string, args: Record<string, unknown>): Promise<string> {
  console.log(`\n⚙️ [System]: Executing tool '${toolName}' with args:`, args);

  
  const tool = (tools as any)[toolName];

 
  if (!tool) {
    return `Error: Tool '${toolName}' not found. Please check the tool name.`;
  }

  if (!tool.execute) {
    return `Error: Tool '${toolName}' is just a mock and cannot be executed here.`;
  }

  try {
   
    const result = await tool.execute(args, {} as any);
    
  
    return typeof result === "string" ? result : JSON.stringify(result);
    
  } catch (error: any) {
   
    console.error(`❌ [System]: Error in '${toolName}':`, error.message);
    return `Error executing tool: ${error.message}`;
  }
}