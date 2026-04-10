import { useState, useCallback } from "react";
import { ethers } from "ethers";
import { TransactionState } from "../types";

export function useTransaction() {
  const [state, setState] = useState<TransactionState>({
    isPending: false,
    isSuccess: false,
    isError: false,
    error: null,
  });

  const sendTransaction = useCallback(
    async (
      contractCall: () => Promise<ethers.ContractTransactionResponse | null>,
    ) => {
      setState({
        isPending: true,
        isSuccess: false,
        isError: false,
        error: null,
      });

      try {
        const tx = await contractCall();

        if (!tx) {
          throw new Error("Transaction failed");
        }

        setState((prev) => ({
          ...prev,
          hash: tx.hash,
        }));

        // Wait for transaction confirmation
        const receipt = await tx.wait();

        if (!receipt) {
          throw new Error("Transaction confirmation failed");
        }

        setState({
          isPending: false,
          isSuccess: true,
          isError: false,
          error: null,
          hash: receipt.hash,
        });

        return receipt;
      } catch (error: unknown) {
        let errorMessage = "Transaction failed";

        if (error instanceof Error) {
          errorMessage = error.message;

          // Handle specific MetaMask errors
          if ("code" in error) {
            switch ((error as { code?: string }).code) {
              case "ACTION_REJECTED":
                errorMessage = "Transaction rejected by user";
                break;
              case "INSUFFICIENT_FUNDS":
                errorMessage = "Insufficient funds for transaction";
                break;
              default:
                break;
            }
          }
        }

        setState({
          isPending: false,
          isSuccess: false,
          isError: true,
          error: errorMessage,
        });

        return null;
      }
    },
    [],
  );

  const reset = useCallback(() => {
    setState({
      isPending: false,
      isSuccess: false,
      isError: false,
      error: null,
    });
  }, []);

  return { ...state, sendTransaction, reset };
}
