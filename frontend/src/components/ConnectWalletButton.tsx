import React from "react";
import { useWallet } from "../hooks/useWallet";
import "./ConnectWalletButton.css";

export function ConnectWalletButton() {
  const { address, isConnected, isLoading, error, connect, disconnect } =
    useWallet();

  const handleClick = () => {
    if (isConnected) {
      disconnect();
    } else {
      connect();
    }
  };

  const formatAddress = (addr: string) => {
    if (!addr) return "";
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  return (
    <div className="wallet-button-container">
      <button
        onClick={handleClick}
        disabled={isLoading}
        className={`wallet-button ${isConnected ? "connected" : "disconnected"}`}
      >
        {isLoading ? (
          <>
            <span className="spinner"></span>
            Connecting...
          </>
        ) : isConnected ? (
          <>
            <span className="dot"></span>
            {formatAddress(address || "")}
          </>
        ) : (
          "🦊 Connect Wallet"
        )}
      </button>
      {error && <div className="wallet-error">{error}</div>}
    </div>
  );
}
