import React from "react";
import { usePosts } from "../hooks/usePosts";
import { useEarnings } from "../hooks/useEarnings";
import { PostCard } from "./PostCard";
import "./PostFeed.css";

interface PostFeedProps {
  connectedAddress: string | null;
}

export function PostFeed({ connectedAddress }: PostFeedProps) {
  const { posts, isLoading, error } = usePosts();
  const { earningsInEth } = useEarnings(connectedAddress);

  if (isLoading && posts.length === 0) {
    return (
      <div className="feed-loading">
        <div className="spinner"></div>
        <p>Loading posts...</p>
      </div>
    );
  }

  if (error && posts.length === 0) {
    return (
      <div className="feed-error">
        <p>Error loading posts: {error}</p>
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="feed-empty">
        <div className="empty-icon">📝</div>
        <h3>No posts yet</h3>
        <p>Be the first to create a post and start earning tips!</p>
      </div>
    );
  }

  return (
    <div className="post-feed-container">
      <h2 className="feed-title">📰 Feed</h2>
      <div className="post-feed">
        {posts.length > 0 &&
          [...posts]
            .reverse()
            .map((post) => (
              <PostCard
                key={Number(post.id)}
                post={post}
                connectedAddress={connectedAddress}
                creatorEarnings={
                  post.creator.toLowerCase() === connectedAddress?.toLowerCase()
                    ? earningsInEth
                    : undefined
                }
              />
            ))}
      </div>
    </div>
  );
}

// Loading spinner component
function Spinner() {
  return <div className="spinner"></div>;
}
