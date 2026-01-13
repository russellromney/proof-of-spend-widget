import React from "react";
import { createRoot } from "react-dom/client";
import { ProofOfSpendWidget } from "../components/ProofOfSpendWidget";
import type { ProofOfSpendWidgetProps } from "../lib/types";

// Configuration passed from parent window
let config: ProofOfSpendWidgetProps | null = null;

// Listen for configuration from parent window
window.addEventListener("message", (event) => {
  if (event.data.type === "PROOF_OF_SPEND_CONFIG") {
    config = event.data.config;
    renderWidget();
  }
});

function renderWidget() {
  if (!config) return;

  const root = createRoot(document.getElementById("root")!);

  root.render(
    <React.StrictMode>
      <ProofOfSpendWidget
        {...config}
        onVerified={(token) => {
          // Send to parent window
          window.parent.postMessage(
            {
              type: "PROOF_OF_SPEND_VERIFIED",
              token,
            },
            "*"
          );

          config?.onVerified?.(token);
        }}
        onError={(error) => {
          // Send to parent window
          window.parent.postMessage(
            {
              type: "PROOF_OF_SPEND_ERROR",
              error: error.message,
            },
            "*"
          );

          config?.onError?.(error);
        }}
      />
    </React.StrictMode>
  );
}

// Auto-resize iframe based on content
const resizeObserver = new ResizeObserver(() => {
  const height = document.body.scrollHeight;
  window.parent.postMessage(
    {
      type: "PROOF_OF_SPEND_RESIZE",
      height,
    },
    "*"
  );
});

if (document.body) {
  resizeObserver.observe(document.body);
}
