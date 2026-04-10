import React, { useState } from "react";
import { ethers } from "ethers";
import { useContract } from "../hooks/useContract";
import { useTransaction } from "../hooks/useTransaction";
import { TransactionModal } from "./TransactionModal";
import "./CreatePostForm.css";

export function CreatePostForm() {
  const { contract } = useContract();
  const { isPending, isSuccess, isError, error, sendTransaction, reset } =
    useTransaction();
  const [imageUrl, setImageUrl] = useState("");
  const [caption, setCaption] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    // Validation
    if (!imageUrl.trim()) {
      setValidationError("Image URL is required");
      return;
    }

    if (!caption.trim()) {
      setValidationError("Caption is required");
      return;
    }

    if (!contract) {
      setValidationError("Contract not initialized");
      return;
    }

    // Try to create post
    const result = await sendTransaction(async () => {
      return await contract.createPost(imageUrl, caption);
    });

    if (result) {
      // Clear form on success
      setImageUrl("");
      setCaption("");
    }
  };

  return (
    <>
      <form className="create-post-form" onSubmit={handleSubmit}>
        <h2>📸 Create Post</h2>

        <div className="form-group">
          <label htmlFor="imageUrl">Image URL</label>
          <input
            id="imageUrl"
            type="url"
            placeholder="https://picsum.photos/600/400"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            disabled={isPending}
          />
          <small>Use direct image links (e.g., picsum.photos, imgur)</small>
        </div>

        <div className="form-group">
          <label htmlFor="caption">Caption</label>
          <textarea
            id="caption"
            placeholder="What's on your mind?"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            disabled={isPending}
            maxLength={280}
          />
          <small className="char-count">{caption.length}/280</small>
        </div>

        {validationError && <div className="form-error">{validationError}</div>}

        <button
          type="submit"
          disabled={isPending || !imageUrl.trim() || !caption.trim()}
          className="submit-button"
        >
          {isPending ? (
            <>
              <span className="spinner"></span>
              Posting...
            </>
          ) : (
            "📤 Create Post"
          )}
        </button>
      </form>

      <TransactionModal
        isOpen={isPending || isSuccess || isError}
        isPending={isPending}
        isSuccess={isSuccess}
        isError={isError}
        error={error}
        title="Create Post Transaction"
        onClose={() => {
          reset();
        }}
      />
    </>
  );
}
