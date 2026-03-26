import React, { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { defineChain } from "viem";
import { addRpcUrlOverrideToChain } from "@privy-io/chains";
import "./index.css";
import App from "./App.tsx";

import { PrivyProvider } from "@privy-io/react-auth";

const payyTestnet = addRpcUrlOverrideToChain(
  defineChain({
    id: 7298,
    name: "Payy Network Testnet",
    network: "payy-testnet",
    nativeCurrency: {
      decimals: 18,
      name: "Payy USD",
      symbol: "PUSD",
    },
    rpcUrls: {
      default: {
        http: ["https://rpc.testnet.payy.network"],
      },
    },
    blockExplorers: {
      default: {
        name: "Payy Blockscout",
        url: "https://blockscout.testnet.payy.network",
      },
    },
    testnet: true,
  }),
  "https://rpc.testnet.payy.network"
);

type ErrorBoundaryProps = {
  children: React.ReactNode;
};

type ErrorBoundaryState = {
  error: Error | null;
};

class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("App crashed:", error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: 24, fontFamily: "sans-serif", color: "#111" }}>
          <h1 style={{ fontSize: 24, marginBottom: 12 }}>App failed to load</h1>
          <p style={{ marginBottom: 12 }}>
            Open the browser console and send me the error.
          </p>
          <pre
            style={{
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
              background: "#f5f5f5",
              padding: 12,
              borderRadius: 8,
            }}
          >
            {String(
              this.state.error?.stack ||
                this.state.error?.message ||
                this.state.error
            )}
          </pre>
        </div>
      );
    }

    return this.props.children;
  }
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ErrorBoundary>
      <PrivyProvider
        appId={import.meta.env.VITE_PRIVY_APP_ID!}
        config={{
          defaultChain: payyTestnet,
          supportedChains: [payyTestnet],
        }}
      >
        <App />
      </PrivyProvider>
    </ErrorBoundary>
  </StrictMode>,
);
