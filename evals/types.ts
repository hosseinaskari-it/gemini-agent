// مسیر فایل: evals/types.ts

export type EvalTarget = {
  expectedTools?: string[];
  forbiddenTools?: string[];
  category: "golden" | "secondary" | "negative";
};

export type MultiTurnTarget = {
  expectedToolOrder?: string[];
} & EvalTarget;

export type SingleTurnResult = {
  toolNames: string[];
  toolCalls: any[];
  selectedAny: boolean;
};

export type MultiTurnResult = {
  toolCallOrder: string[];
  toolsUsed: string[];
};

export type EvalData = {
  prompt: string;
  tools: string[];
  config?: { model?: string; temperature?: number };
};

export type MockToolDef = {
  description: string;
  result: string | Record<string, any>;
};

export type MultiTurnEvalData = {
  prompt?: string;
  messages?: any[]; 
  mockTools: Record<string, MockToolDef>;
  config?: { model?: string; maxSteps?: number };
};


export type MultiTurnTargetExt = {
  expectedToolOrder?: string[];
  forbiddenTools?: string[];
  originalTask: string;
  mockToolResults: Record<string, any>;
  category?: "golden" | "secondary" | "negative";
};

export type MultiTurnResultExt = {
  text?: string;
  steps: any[];
  toolsUsed: string[];
  toolCallOrder: string[];
};