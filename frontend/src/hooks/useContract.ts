import { useEffect, useState, useCallback } from "react";
import { ethers } from "ethers";
import { useWallet } from "./useWallet";

// You'll need to provide the ABI from the contract artifacts
import TipPostABI from "../abi/TipPost.json";

const CONTRACT_ADDRESS =
  import.meta.env.VITE_CONTRACT_ADDRESS ||
  "0x9f35ffc5f8f806c90C2b78C3eb10Bbb542731540";

console.log(
  "CONTRACT_ADDRESS from .env:",
  import.meta.env.VITE_CONTRACT_ADDRESS,
);
console.log("Using CONTRACT_ADDRESS:", CONTRACT_ADDRESS);

interface ContractInstance {
  contract: ethers.Contract | null;
  signer: ethers.Signer | null;
  provider: ethers.BrowserProvider | null;
}

export function useContract() {
  const { isConnected } = useWallet();
  const [contractState, setContractState] = useState<ContractInstance>({
    contract: null,
    signer: null,
    provider: null,
  });
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const initializeContract = async () => {
      try {
        if (!isConnected || !window.ethereum) {
          setContractState({
            contract: null,
            signer: null,
            provider: null,
          });
          return;
        }

        if (!CONTRACT_ADDRESS) {
          throw new Error("Contract address not configured in .env");
        }

        setIsLoading(true);

        const provider = new ethers.BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();

        // Create contract instance with signer for write operations
        const contract = new ethers.Contract(
          CONTRACT_ADDRESS,
          TipPostABI as ethers.InterfaceAbi,
          signer,
        );

        setContractState({
          contract,
          signer,
          provider,
        });
        setError(null);
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to initialize contract";
        setError(errorMessage);
        console.error("Contract initialization error:", err);
      } finally {
        setIsLoading(false);
      }
    };

    initializeContract();
  }, [isConnected]);

  // Helper function to get contract for read-only operations
  const getReadOnlyContract = useCallback(() => {
    if (!window.ethereum) return null;

    try {
      const provider = new ethers.JsonRpcProvider(
        import.meta.env.VITE_RPC_URL || "https://sepolia.infura.io/v3/YOUR_KEY",
      );

      return new ethers.Contract(
        CONTRACT_ADDRESS,
        TipPostABI as ethers.InterfaceAbi,
        provider,
      );
    } catch (err) {
      console.error("Failed to create read-only contract:", err);
      return null;
    }
  }, []);

  return {
    ...contractState,
    error,
    isLoading,
    CONTRACT_ADDRESS,
    getReadOnlyContract,
  };
}
