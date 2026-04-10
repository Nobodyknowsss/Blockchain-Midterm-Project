import { useEffect, useState, useCallback } from "react";
import { ethers } from "ethers";

const SEPOLIA_CHAIN_ID = 11155111;
const SEPOLIA_CHAIN_ID_HEX = "0xaa36a7";

export function useNetwork() {
  const [chainId, setChainId] = useState<number | null>(null);
  const [isCorrectNetwork, setIsCorrectNetwork] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Check current network
  useEffect(() => {
    const checkNetwork = async () => {
      try {
        if (!window.ethereum) return;

        const provider = new ethers.BrowserProvider(window.ethereum);
        const network = await provider.getNetwork();
        const currentChainId = Number(network.chainId);

        setChainId(currentChainId);
        setIsCorrectNetwork(currentChainId === SEPOLIA_CHAIN_ID);
        setError(null);
      } catch (err) {
        console.error("Error checking network:", err);
        setError("Failed to check network");
      }
    };

    checkNetwork();

    // Listen for chain changes
    if (window.ethereum) {
      window.ethereum.on("chainChanged", (chainIdHex: unknown) => {
        const newChainId = parseInt(chainIdHex as string, 16);
        setChainId(newChainId);
        setIsCorrectNetwork(newChainId === SEPOLIA_CHAIN_ID);
      });
    }

    return () => {
      if (window.ethereum) {
        window.ethereum.removeAllListeners?.("chainChanged");
      }
    };
  }, []);

  const switchToSepolia = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      if (!window.ethereum) {
        throw new Error("MetaMask not installed");
      }

      try {
        // Try to switch to Sepolia
        await window.ethereum.request({
          method: "wallet_switchEthereumChain",
          params: [{ chainId: SEPOLIA_CHAIN_ID_HEX }],
        });

        setIsCorrectNetwork(true);
        setChainId(SEPOLIA_CHAIN_ID);
      } catch (switchError: unknown) {
        // If chain not found, add it
        if ((switchError as { code?: number }).code === 4902) {
          await window.ethereum.request({
            method: "wallet_addEthereumChain",
            params: [
              {
                chainId: SEPOLIA_CHAIN_ID_HEX,
                chainName: "Sepolia",
                rpcUrls: ["https://sepolia.infura.io/v3/YOUR_INFURA_KEY"],
                nativeCurrency: {
                  name: "Sepolia ETH",
                  symbol: "ETH",
                  decimals: 18,
                },
                blockExplorerUrls: ["https://sepolia.etherscan.io"],
              },
            ],
          });

          setIsCorrectNetwork(true);
          setChainId(SEPOLIA_CHAIN_ID);
        } else {
          throw switchError;
        }
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to switch network";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    chainId,
    isCorrectNetwork,
    isLoading,
    error,
    switchToSepolia,
  };
}
