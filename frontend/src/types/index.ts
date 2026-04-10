/**
 * Types for the TipPost dApp
 */

export interface Post {
  id: bigint;
  creator: string;
  imageUrl: string;
  caption: string;
  likes: bigint;
  totalEarned: bigint;
  timestamp: bigint;
}

export interface ConnectWalletState {
  address: string | null;
  isConnected: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface TransactionState {
  isPending: boolean;
  isSuccess: boolean;
  isError: boolean;
  error: string | null;
  hash?: string;
}

export interface UserEarnings {
  address: string;
  totalEarned: bigint;
}

export interface CreatePostFormData {
  imageUrl: string;
  caption: string;
}
