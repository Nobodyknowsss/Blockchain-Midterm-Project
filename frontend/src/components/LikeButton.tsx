import React, { useState } from "react";
import { ethers } from "ethers";
import { useContract } from "../hooks/useContract";
import { useTransaction } from "../hooks/useTransaction";
import "./LikeButton.css";

interface LikeButtonProps {
  postId: number;
  connectedAddress: string | null | undefined;
}

export function LikeButton({ postId, connectedAddress }: LikeButtonProps) {
  const { contract } = useContract();
  const { isPending, sendTransaction, reset } = useTransaction();
  const [hasLiked, setHasLiked] = useState(false);
  const [isCheckingLike, setIsCheckingLike] = useState(false);
  const [creatorAddress, setCreatorAddress] = useState<string | null>(null);

  // Check if user has liked this post
  React.useEffect(() => {
    const checkIfLiked = async () => {
      if (!contract || !connectedAddress) {
        setHasLiked(false);
        return;
      }

      try {
        setIsCheckingLike(true);
        const liked = await contract.checkLiked(postId, connectedAddress);
        setHasLiked(liked);
      } catch (error) {
        console.error("Error checking like status:", error);
      } finally {
        setIsCheckingLike(false);
      }
    };

    // Get creator address for self-like check
    const getCreator = async () => {
      if (!contract) return;

      try {
        const post = await contract.getPost(postId);
        setCreatorAddress(post.creator);
      } catch (error) {
        console.error("Error fetching post creator:", error);
      }
    };

    checkIfLiked();
    getCreator();
  }, [contract, connectedAddress, postId]);

  const handleLike = async () => {
    if (!contract || !connectedAddress) return;

    const LIKE_COST = ethers.parseEther("0.0001");

    const result = await sendTransaction(async () => {
      return await contract.likePost(postId, { value: LIKE_COST });
    });

    if (result) {
      setHasLiked(true);
      reset();
    }
  };

  const isCreator =
    creatorAddress?.toLowerCase() === connectedAddress?.toLowerCase();
  const isDisabled =
    !connectedAddress || isPending || isCheckingLike || hasLiked || isCreator;

  return (
    <button
      onClick={handleLike}
      disabled={isDisabled}
      className={`like-button ${hasLiked ? "liked" : ""} ${isCreator ? "own-post" : ""}`}
      title={
        !connectedAddress
          ? "Connect wallet to like"
          : isCreator
            ? "You cannot like your own post"
            : hasLiked
              ? "You already liked this post"
              : "Like this post (0.0001 ETH)"
      }
    >
      {isPending ? (
        <>
          <span className="spinner"></span>
          Sending...
        </>
      ) : hasLiked ? (
        <>
          <span className="heart">❤️</span>
          You Liked
        </>
      ) : isCreator ? (
        <>
          <span className="heart">🚫</span>
          Own Post
        </>
      ) : (
        <>
          <span className="heart">🤍</span>
          Like (0.0001 Ξ)
        </>
      )}
    </button>
  );
}
