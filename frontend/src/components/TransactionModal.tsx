import React, { useEffect } from "react";
import "./TransactionModal.css";

interface TransactionModalProps {
  isOpen: boolean;
  isPending: boolean;
  isSuccess: boolean;
  isError: boolean;
  error?: string | null;
  title: string;
  onClose: () => void;
}

export function TransactionModal({
  isOpen,
  isPending,
  isSuccess,
  isError,
  error,
  title,
  onClose,
}: TransactionModalProps) {
  // Auto-dismiss success after 3 seconds
  useEffect(() => {
    if (isSuccess) {
      const timer = setTimeout(onClose, 3000);
      return () => clearTimeout(timer);
    }
  }, [isSuccess, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <button className="modal-close" onClick={onClose}>
          ✕
        </button>

        <h2 className="modal-title">{title}</h2>

        {isPending && (
          <div className="modal-body pending">
            <div className="spinner"></div>
            <p className="status-text">Waiting for confirmation...</p>
            <p className="status-subtext">
              Please approve the transaction in MetaMask
            </p>
          </div>
        )}

        {isSuccess && (
          <div className="modal-body success">
            <div className="success-icon">✓</div>
            <p className="status-text">Transaction Successful!</p>
            <p className="status-subtext">
              Your transaction has been confirmed on the blockchain
            </p>
          </div>
        )}

        {isError && (
          <div className="modal-body error">
            <div className="error-icon">✕</div>
            <p className="status-text">Transaction Failed</p>
            {error && <p className="error-message">{error}</p>}
            <button onClick={onClose} className="error-button">
              Try Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
