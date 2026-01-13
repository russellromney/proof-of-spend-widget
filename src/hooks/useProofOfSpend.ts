import { useState, useCallback, useEffect } from "react";
import { ProofOfSpendAPI } from "../lib/api.ts";
import type {
  LLMProvider,
  WidgetState,
  AnnotationTask,
  ProofOfSpendWidgetProps,
  VerificationToken,
} from "../lib/types.ts";

export interface UseProofOfSpendReturn {
  state: WidgetState;
  task: AnnotationTask | null;
  selectedProvider: LLMProvider | null;
  error: string | null;

  // Actions
  selectProvider: (provider: LLMProvider) => void;
  fetchNewTask: () => Promise<void>;
  submitResponse: (response: string) => Promise<void>;
  reset: () => void;
}

export function useProofOfSpend(
  config: ProofOfSpendWidgetProps
): UseProofOfSpendReturn {
  const [state, setState] = useState<WidgetState>("loading");
  const [task, setTask] = useState<AnnotationTask | null>(null);
  const [selectedProvider, setSelectedProvider] = useState<LLMProvider | null>(
    config.provider || null
  );
  const [error, setError] = useState<string | null>(null);

  // Track for submission
  const [currentTaskId, setCurrentTaskId] = useState<string | null>(null);
  const [currentChallengeId, setCurrentChallengeId] = useState<string | null>(null);

  const api = new ProofOfSpendAPI(config.apiUrl, config.apiKey);

  // Fetch initial task
  useEffect(() => {
    fetchNewTask();
  }, []);

  const fetchNewTask = useCallback(async () => {
    try {
      setState("loading");
      setError(null);

      const newTask = await api.fetchTask({
        category: config.taskCategory,
        userId: config.userId,
      });

      setTask(newTask);
      setCurrentTaskId(newTask.id);
      // In real flow, challenge ID comes from backend response
      setCurrentChallengeId(newTask.challengeCode);
      setState(selectedProvider ? "task-ready" : "task-ready");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to fetch task";
      setError(message);
      setState("error");
      config.onError?.(new Error(message));
    }
  }, [api, config, selectedProvider]);

  const selectProvider = useCallback((provider: LLMProvider) => {
    setSelectedProvider(provider);
    setState("task-ready");
    setError(null);
  }, []);

  const submitResponse = useCallback(
    async (response: string) => {
      if (!selectedProvider || !currentTaskId || !currentChallengeId) {
        setError("Invalid state: missing provider or task info");
        return;
      }

      try {
        setState("submitting");
        setError(null);

        const result = await api.submitAnnotation({
          userId: config.userId || "anonymous",
          taskId: currentTaskId,
          challengeId: currentChallengeId,
          response,
          provider: selectedProvider,
        });

        if (result.verified && result.token) {
          const token: VerificationToken = {
            token: result.token,
            userId: config.userId || "anonymous",
            verifiedAt: new Date().toISOString(),
            taskId: currentTaskId,
            qualityScore: result.qualityScore,
          };

          setState("verified");
          config.onVerified(token);
        } else {
          setError("Verification failed. Please try again.");
          setState("error");
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to submit response";
        setError(message);
        setState("error");
        config.onError?.(new Error(message));
      }
    },
    [selectedProvider, currentTaskId, currentChallengeId, config, api]
  );

  const reset = useCallback(() => {
    setTask(null);
    setSelectedProvider(config.provider || null);
    setError(null);
    setState("loading");
    setCurrentTaskId(null);
    setCurrentChallengeId(null);
    fetchNewTask();
  }, [config, fetchNewTask]);

  return {
    state,
    task,
    selectedProvider,
    error,
    selectProvider,
    fetchNewTask,
    submitResponse,
    reset,
  };
}
