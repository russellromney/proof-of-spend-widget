import React, { useState } from "react";
import { useProofOfSpend } from "../hooks/useProofOfSpend.ts";
import type { ProofOfSpendWidgetProps, LLMProvider } from "../lib/types.ts";
import "./ProofOfSpendWidget.css";

const PROVIDERS: LLMProvider[] = ["openai", "anthropic", "openrouter"];

export function ProofOfSpendWidget(props: ProofOfSpendWidgetProps) {
  const { state, task, selectedProvider, error, selectProvider, submitResponse, reset } =
    useProofOfSpend(props);
  const [responseText, setResponseText] = useState("");
  const [copied, setCopied] = useState(false);

  const handleCopyPrompt = () => {
    if (task?.prompt) {
      const textToCopy = `${task.prompt.replace("{text}", task.exampleText)}`;
      navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (responseText.trim()) {
      await submitResponse(responseText.trim());
      setResponseText("");
    }
  };

  const getApproachText = (provider: LLMProvider): string => {
    switch (provider) {
      case "openai":
        return "Use your OpenAI API key and ChatGPT to complete this task.";
      case "anthropic":
        return "Use your Anthropic API key and Claude to complete this task.";
      case "openrouter":
        return "Use your OpenRouter API key to access various LLM providers.";
      default:
        return "";
    }
  };

  return (
    <div
      className={`pos-widget ${state} ${props.compact ? "compact" : ""}`}
      style={
        props.theme ? {
          "--pos-primary-color": props.theme.primaryColor || "#3b82f6",
          "--pos-bg-color": props.theme.backgroundColor || "#ffffff",
          "--pos-text-color": props.theme.textColor || "#000000",
          "--pos-border-color": props.theme.borderColor || "#e5e7eb",
          "--pos-border-radius": props.theme.borderRadius || "8px",
          "--pos-font-family": props.theme.fontFamily || "system-ui, -apple-system, sans-serif",
        } as React.CSSProperties
        : {}
      }
    >
      {/* Header */}
      {props.showHeader !== false && (
        <div className="pos-header">
          <h2 className="pos-title">Verify Your Identity</h2>
          <p className="pos-subtitle">Complete an annotation task using your own API credits</p>
        </div>
      )}

      {/* Main Content */}
      <div className="pos-content">
        {state === "loading" && (
          <div className="pos-loading">
            <div className="pos-spinner"></div>
            <p>Loading annotation task...</p>
          </div>
        )}

        {state === "error" && (
          <div className="pos-error">
            <p className="pos-error-icon">⚠️</p>
            <p className="pos-error-message">{error}</p>
            <button onClick={reset} className="pos-button pos-button-secondary">
              Try Again
            </button>
          </div>
        )}

        {state === "verified" && (
          <div className="pos-success">
            <p className="pos-success-icon">✓</p>
            <p className="pos-success-message">You've been verified!</p>
            <p className="pos-success-detail">You can now access protected features.</p>
            <button onClick={reset} className="pos-button pos-button-secondary">
              Verify Another Identity
            </button>
          </div>
        )}

        {(state === "task-ready" || state === "awaiting-response" || state === "submitting") &&
          task && (
            <div className="pos-task">
              {/* Provider Selection */}
              {!selectedProvider && (
                <div className="pos-provider-select">
                  <p className="pos-label">Select your LLM provider:</p>
                  <div className="pos-provider-grid">
                    {PROVIDERS.map((provider) => (
                      <button
                        key={provider}
                        onClick={() => selectProvider(provider)}
                        className={`pos-provider-button ${provider}`}
                      >
                        <span className="pos-provider-icon">
                          {provider === "openai" && "🔵"}
                          {provider === "anthropic" && "🧠"}
                          {provider === "openrouter" && "🔀"}
                        </span>
                        <span className="pos-provider-name">
                          {provider === "openai" && "OpenAI"}
                          {provider === "anthropic" && "Anthropic"}
                          {provider === "openrouter" && "OpenRouter"}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {selectedProvider && (
                <>
                  {/* Task Instructions */}
                  {props.showInstructions !== false && (
                    <div className="pos-instructions">
                      <h3>Instructions:</h3>
                      <ol>
                        <li>Copy the prompt below</li>
                        <li>{getApproachText(selectedProvider)}</li>
                        <li>Paste the response below</li>
                      </ol>
                    </div>
                  )}

                  {/* Task Prompt */}
                  <div className="pos-task-container">
                    <p className="pos-label">Task:</p>
                    <p className="pos-task-description">{task.category}</p>

                    <div className="pos-prompt-box">
                      <p className="pos-prompt-label">Prompt to run:</p>
                      <pre className="pos-prompt-code">
                        {task.prompt.replace("{text}", task.exampleText)}
                      </pre>
                      <button
                        onClick={handleCopyPrompt}
                        className={`pos-copy-button ${copied ? "copied" : ""}`}
                      >
                        {copied ? "✓ Copied!" : "Copy Prompt"}
                      </button>
                    </div>

                    {/* Response Form */}
                    <form onSubmit={handleSubmit} className="pos-form">
                      <label htmlFor="pos-response" className="pos-label">
                        Your Response:
                      </label>
                      <textarea
                        id="pos-response"
                        className="pos-textarea"
                        placeholder="Paste your API response here..."
                        value={responseText}
                        onChange={(e) => setResponseText(e.target.value)}
                        disabled={state === "submitting"}
                        rows={4}
                      />
                      <button
                        type="submit"
                        className="pos-button pos-button-primary"
                        disabled={
                          state === "submitting" || !responseText.trim()
                        }
                      >
                        {state === "submitting" ? "Verifying..." : "Submit Response"}
                      </button>
                    </form>

                    {/* Provider Switcher */}
                    <button
                      onClick={() => selectProvider(null as any)}
                      className="pos-button pos-button-tertiary"
                      disabled={state === "submitting"}
                    >
                      Change Provider
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
      </div>

      {/* Footer */}
      <div className="pos-footer">
        <p className="pos-footer-text">
          Powered by <strong>Proof of Spend</strong> • Cost: ~$0.05 in API credits
        </p>
      </div>
    </div>
  );
}
