import React from "react";
import { useNetwork } from "../hooks/useNetwork";
import "./NetworkGuard.css";

interface NetworkGuardProps {
  children: React.ReactNode;
}

export function NetworkGuard({ children }: NetworkGuardProps) {
  const { isCorrectNetwork, isLoading, error, switchToSepolia } = useNetwork();

  if (!isCorrectNetwork) {
    return (
      <div className="network-guard-warning">
        <div className="warning-content">
          <h3>⚠️ Wrong Network</h3>
          <p>Please switch to Sepolia Testnet to use TipPost</p>
          {error && <div className="network-error">{error}</div>}
          <button
            onClick={switchToSepolia}
            disabled={isLoading}
            className="switch-button"
          >
            {isLoading ? (
              <>
                <span className="spinner"></span>
                Switching...
              </>
            ) : (
              "🔄 Switch to Sepolia"
            )}
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
