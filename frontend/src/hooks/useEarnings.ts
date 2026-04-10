import { useEffect, useState, useCallback } from "react";
import { ethers } from "ethers";
import { useContract } from "./useContract";

export function useEarnings(userAddress: string | null | undefined) {
  const { contract } = useContract();
  const [earnings, setEarnings] = useState<bigint>(0n);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchEarnings = useCallback(async () => {
    if (!contract || !userAddress) {
      setEarnings(0n);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      const userEarnings = await contract.getUserEarnings(userAddress);
      setEarnings(userEarnings);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to fetch earnings";
      setError(errorMessage);
      console.error("Fetch earnings error:", err);
    } finally {
      setIsLoading(false);
    }
  }, [contract, userAddress]);

  // Fetch earnings on mount and when user changes
  useEffect(() => {
    fetchEarnings();
  }, [fetchEarnings]);

  // Listen for PostLiked events to update earnings
  useEffect(() => {
    if (!contract || !userAddress) return;

    const onPostLiked = (postId: unknown, liker: unknown, creator: string) => {
      // If this user is the creator, refetch their earnings
      if (creator.toLowerCase() === userAddress.toLowerCase()) {
        fetchEarnings();
      }
    };

    contract.on("PostLiked", onPostLiked);

    return () => {
      contract.removeAllListeners("PostLiked");
    };
  }, [contract, userAddress, fetchEarnings]);

  const earningsInEth = ethers.formatEther(earnings);

  return {
    earnings,
    earningsInEth,
    isLoading,
    error,
    refetch: fetchEarnings,
  };
}
