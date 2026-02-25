
export type ToolCallInfo = {
  toolCallId: string;
  toolName: string;
  args: Record<string, unknown>;
};


export interface AgentCallbacks {

  onToken: (text: string) => void;
  

  onToolCallStart: (toolName: string, args: Record<string, unknown>) => void;
  

  onToolCallEnd: (toolName: string, result: string) => void;
  

  onComplete: (fullResponse: string) => void;
}