import { useEffect, useState, useCallback } from "react";
import { ethers } from "ethers";
import { ConnectWalletState } from "../types";

export function useWallet() {
  const [state, setState] = useState<ConnectWalletState>({
    address: null,
    isConnected: false,
    isLoading: false,
    error: null,
  });

  // Check if wallet is already connected
  useEffect(() => {
    const checkWalletConnection = async () => {
      try {
        if (!window.ethereum) {
          setState((prev) => ({
            ...prev,
            error: "MetaMask not installed",
          }));
          return;
        }

        const provider = new ethers.BrowserProvider(window.ethereum);
        const accounts = await provider.listAccounts();

        if (accounts.length > 0) {
          const address = accounts[0]?.address;
          setState((prev) => ({
            ...prev,
            address,
            isConnected: true,
            error: null,
          }));
        }
      } catch (error) {
        console.error("Error checking wallet connection:", error);
      }
    };

    checkWalletConnection();

    // Listen for account changes
    if (window.ethereum) {
      window.ethereum.on("accountsChanged", (accounts: unknown) => {
        const accountList = accounts as string[];
        if (accountList.length > 0) {
          setState({
            address: accountList[0],
            isConnected: true,
            isLoading: false,
            error: null,
          });
        } else {
          setState({
            address: null,
            isConnected: false,
            isLoading: false,
            error: null,
          });
        }
      });
    }

    return () => {
      if (window.ethereum) {
        window.ethereum.removeAllListeners?.("accountsChanged");
      }
    };
  }, []);

  const connect = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));
    try {
      if (!window.ethereum) {
        throw new Error("MetaMask not installed");
      }

      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      const accountList = accounts as string[];
      const address = accountList[0];
      setState({
        address,
        isConnected: true,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to connect wallet";
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
      }));
    }
  }, []);

  const disconnect = useCallback(() => {
    setState({
      address: null,
      isConnected: false,
      isLoading: false,
      error: null,
    });
  }, []);

  return { ...state, connect, disconnect };
}

// Extend window to include ethereum
declare global {
  interface Window {
    ethereum?: {
      request: (args: {
        method: string;
        params?: unknown[];
      }) => Promise<unknown>;
      on: (event: string, callback: (...args: unknown[]) => void) => void;
      removeAllListeners?: (event?: string) => void;
    };
  }
}
