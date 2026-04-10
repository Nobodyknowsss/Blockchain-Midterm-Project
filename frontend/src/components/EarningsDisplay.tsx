import React from "react";
import { useEarnings } from "../hooks/useEarnings";
import "./EarningsDisplay.css";

interface EarningsDisplayProps {
  connectedAddress: string | null;
}

export function EarningsDisplay({ connectedAddress }: EarningsDisplayProps) {
  const { earningsInEth, isLoading } = useEarnings(connectedAddress);

  if (!connectedAddress) {
    return null;
  }

  return (
    <div className="earnings-display">
      <div className="earnings-card">
        <div className="earnings-icon">💰</div>
        <div className="earnings-content">
          <p className="earnings-label">Your Earnings</p>
          <p className="earnings-amount">
            {isLoading ? (
              <span className="spinner"></span>
            ) : (
              <>
                {parseFloat(earningsInEth).toFixed(4)}{" "}
                <span className="eth">Ξ</span>
              </>
            )}
          </p>
          <p className="earnings-usd">
            ~${(parseFloat(earningsInEth) * 2500).toFixed(2)} USD
          </p>
        </div>
      </div>
    </div>
  );
}
