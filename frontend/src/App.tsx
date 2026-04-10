import React from "react";
import "./index.css";
import {
  ConnectWalletButton,
  NetworkGuard,
  CreatePostForm,
  PostFeed,
  EarningsDisplay,
} from "./components";
import { useWallet } from "./hooks";

function App() {
  const { address: connectedAddress, isConnected } = useWallet();

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <div className="header-title">
            <h1>💎 TipPost</h1>
            <p>Pay-to-Like Social Platform</p>
          </div>
          <ConnectWalletButton />
        </div>
      </header>

      <main className="app-main">
        <NetworkGuard>
          {isConnected && (
            <>
              <EarningsDisplay connectedAddress={connectedAddress} />
              <CreatePostForm />
            </>
          )}

          <PostFeed connectedAddress={connectedAddress} />

          {!isConnected && (
            <div className="connect-prompt">
              <div className="prompt-content">
                <h2>👋 Welcome to TipPost</h2>
                <p>
                  Connect your MetaMask wallet to create posts and earn ETH from
                  tips!
                </p>
                <p className="prompt-features">
                  ✨ Create posts • ❤️ Tip creators • 💰 Earn ETH • 🔄 Real-time
                  updates
                </p>
              </div>
            </div>
          )}
        </NetworkGuard>
      </main>

      <footer className="app-footer">
        <p>Built with React + Vite + ethers.js on Sepolia Testnet</p>
      </footer>
    </div>
  );
}

export default App;
