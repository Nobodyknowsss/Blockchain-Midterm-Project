import React from "react";
import { Post } from "../types";
import { LikeButton } from "./LikeButton";
import "./PostCard.css";

interface PostCardProps {
  post: Post;
  connectedAddress: string | null;
  creatorEarnings?: string;
}

export function PostCard({
  post,
  connectedAddress,
  creatorEarnings,
}: PostCardProps) {
  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  const isCreator =
    connectedAddress?.toLowerCase() === post.creator.toLowerCase();

  return (
    <div className="post-card">
      <div className="post-image-container">
        <img
          src={post.imageUrl}
          alt={post.caption}
          className="post-image"
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"%3E%3Crect fill="%23252d37" width="400" height="300"/%3E%3Ctext x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%237a8a99" font-size="20" font-family="Arial"%3EImage not found%3C/text%3E%3C/svg%3E';
          }}
        />
        {isCreator && <div className="creator-badge">👑 Your Post</div>}
      </div>

      <div className="post-content">
        <p className="post-caption">{post.caption}</p>

        <div className="post-meta">
          <div className="creator-info">
            <span className="label">Creator:</span>
            <span className="address">{formatAddress(post.creator)}</span>
          </div>
          {isCreator && creatorEarnings && (
            <div className="creator-earnings">
              <span className="label">Your earnings:</span>
              <span className="amount">{creatorEarnings} Ξ</span>
            </div>
          )}
        </div>

        <div className="post-stats">
          <div className="stat">
            <span className="stat-label">💰 Total Earned</span>
            <span className="stat-value">
              {(Number(post.totalEarned) / 10 ** 18).toFixed(5)} Ξ
            </span>
          </div>
          <div className="stat">
            <span className="stat-label">❤️ Likes</span>
            <span className="stat-value">{Number(post.likes)}</span>
          </div>
        </div>

        <div className="post-timestamp">
          {new Date(Number(post.timestamp) * 1000).toLocaleDateString()} at{" "}
          {new Date(Number(post.timestamp) * 1000).toLocaleTimeString()}
        </div>

        <LikeButton
          postId={Number(post.id)}
          connectedAddress={connectedAddress}
        />
      </div>
    </div>
  );
}
