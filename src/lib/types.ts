export type LLMProvider = "openrouter" | "openai" | "anthropic";
export type TaskCategory = "sentiment" | "entity" | "summarization" | "toxicity" | "paraphrase";
export type WidgetState = "loading" | "task-ready" | "awaiting-response" | "submitting" | "verified" | "error";

export interface AnnotationTask {
  id: string;
  category: TaskCategory;
  prompt: string;
  exampleText: string;
  difficulty: "easy" | "medium" | "hard";
  challengeCode: string;
  expiresAt: string;
}

export interface VerificationToken {
  token: string;
  userId: string;
  verifiedAt: string;
  taskId: string;
  qualityScore: number;
}

export interface WidgetTheme {
  primaryColor?: string;
  backgroundColor?: string;
  textColor?: string;
  borderColor?: string;
  borderRadius?: string;
  fontFamily?: string;
}

export interface ProofOfSpendWidgetProps {
  // Required
  apiUrl: string;
  apiKey: string;

  // Callbacks
  onVerified: (token: VerificationToken) => void;
  onError?: (error: Error) => void;

  // Optional configuration
  userId?: string;
  taskCategory?: TaskCategory;
  provider?: LLMProvider;
  theme?: Partial<WidgetTheme>;
  language?: "en" | "es" | "fr";

  // UI options
  showHeader?: boolean;
  showInstructions?: boolean;
  compact?: boolean;
}

export interface FetchTaskOptions {
  category?: TaskCategory;
  userId?: string;
}

export interface SubmitAnnotationRequest {
  userId: string;
  taskId: string;
  challengeId: string;
  response: string;
  provider: LLMProvider;
}

export interface SubmitAnnotationResponse {
  verified: boolean;
  token: string;
  qualityScore: number;
}
