import { useEffect, useState, useCallback } from "react";
import { useContract } from "./useContract";
import { Post } from "../types";

export function usePosts() {
  const { contract, provider } = useContract();
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch all posts from contract
  const fetchPosts = useCallback(async () => {
    if (!contract) return;

    try {
      setIsLoading(true);
      setError(null);

      const allPosts = await contract.getAllPosts();
      setPosts(allPosts);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to fetch posts";
      setError(errorMessage);
      console.error("Fetch posts error:", err);
    } finally {
      setIsLoading(false);
    }
  }, [contract]);

  // Initial fetch and listen for events
  useEffect(() => {
    fetchPosts();

    if (!contract) return;

    // Listen for new posts
    const onPostCreated = (...args: unknown[]) => {
      console.log("PostCreated event:", args);
      // Refetch posts when new post is created
      fetchPosts();
    };

    // Listen for new likes
    const onPostLiked = (...args: unknown[]) => {
      console.log("PostLiked event:", args);
      // Refetch posts to update like count
      fetchPosts();
    };

    contract.on("PostCreated", onPostCreated);
    contract.on("PostLiked", onPostLiked);

    return () => {
      contract.removeAllListeners("PostCreated");
      contract.removeAllListeners("PostLiked");
    };
  }, [contract, fetchPosts]);

  return {
    posts,
    isLoading,
    error,
    refetch: fetchPosts,
  };
}
