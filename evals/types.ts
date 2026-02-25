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