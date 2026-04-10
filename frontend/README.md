# TipPost Frontend - React + Vite + TypeScript

This is the frontend for the TipPost dApp - a pay-to-like social platform on Sepolia testnet.

## 📁 Project Structure

```
src/
├── components/          # React components
│   ├── ConnectWalletButton.tsx
│   ├── NetworkGuard.tsx
│   ├── CreatePostForm.tsx
│   ├── PostFeed.tsx
│   ├── PostCard.tsx
│   ├── LikeButton.tsx
│   ├── EarningsDisplay.tsx
│   └── TransactionModal.tsx
├── hooks/              # Custom React hooks
│   ├── useWallet.ts
│   ├── useContract.ts
│   ├── usePosts.ts
│   ├── useEarnings.ts
│   └── useTransaction.ts
├── abi/                # Contract ABI
│   └── TipPost.json
├── types/              # TypeScript types
│   └── index.ts
├── App.tsx             # Main app component
├── main.tsx            # Entry point
└── index.css           # Global styles
```

## 🚀 Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Environment Variables

Create `.env` file:

```
VITE_CONTRACT_ADDRESS=0x... # From contracts deployment
VITE_CHAIN_ID=11155111      # Sepolia Chain ID
```

### 3. Add Contract ABI

1. Deploy the contract: `cd ../contracts && npm run deploy`
2. Copy `contracts/artifacts/contracts/TipPost.sol/TipPost.json`
3. Save it as `src/abi/TipPost.json`

### 4. Run Development Server

```bash
npm run dev
```

Visit `http://localhost:5173`

### 5. Connect MetaMask

- Open MetaMask
- Switch to Sepolia testnet
- Click "Connect Wallet" button in app
- Approve the connection request

## 📋 Components to Build

### ConnectWalletButton

- Display "Connect Wallet" or connected address
- Handle MetaMask connection
- Show network and balance

### NetworkGuard

- Check if user is on Sepolia (Chain ID: 11155111)
- Prompt to switch network if needed
- Disable app features on wrong network

### CreatePostForm

- Image URL input (with validation)
- Caption textarea
- Submit button
- Error and success messages
- Loading state

### PostFeed

- Fetch posts from contract
- Display as grid/list
- Real-time updates via event listeners
- Infinite scroll or load more

### PostCard

- Image display with error handling
- Creator address (shortened: 0x1234...5678)
- Caption text
- Like count
- Total ETH earned
- Like button

### LikeButton

- Send 0.0001 ETH transaction
- Show loading state during transaction
- Show heart icon when already liked
- Disabled for own posts
- Error handling and display

### EarningsDisplay

- Show connected user's total ETH earned
- Format as decimal (e.g., 0.0015 ETH)
- Update in real-time

### TransactionModal

- Show pending transaction
- Display transaction hash (with link)
- Show success/error messages
- Auto-dismiss on success
- Allow manual dismiss

## 🎣 Custom Hooks

### useWallet()

```typescript
const { address, isConnected, connect, disconnect } = useWallet();
```

### useContract()

```typescript
const { contract, isLoading } = useContract();
```

### usePosts()

```typescript
const { posts, loading, error, getPosts } = usePosts();
```

### useEarnings()

```typescript
const { earnings, loading } = useEarnings(address);
```

### useTransaction()

```typescript
const { state, send } = useTransaction();
```

## 🔐 Environment Variables

- `VITE_CONTRACT_ADDRESS` - Smart contract address on Sepolia
- `VITE_CHAIN_ID` - Sepolia chain ID (11155111)

Never commit these to Git!

## 💻 Key Implementation Tips

### 1. MetaMask Connection

```typescript
const connectWallet = async () => {
  const accounts = await window.ethereum.request({
    method: "eth_requestAccounts",
  });
  return accounts[0];
};
```

### 2. Contract Interaction

```typescript
const provider = new ethers.BrowserProvider(window.ethereum);
const signer = await provider.getSigner();
const contract = new ethers.Contract(address, ABI, signer);
```

### 3. Event Listeners

```typescript
contract.on("PostCreated", (...args) => {
  // Refresh post feed
});
```

### 4. Format Addresses

```typescript
const short = address.slice(0, 6) + "..." + address.slice(-4);
```

### 5. Format ETH

```typescript
const eth = ethers.formatEther(wei);
```

## 🧪 Testing Features

### Test Post Creation

1. Fill form with image URL and caption
2. Click submit
3. Approve MetaMask transaction
4. Post appears in feed

### Test Like Functionality

1. Create a post from Account A
2. Switch to Account B in MetaMask
3. Click like button on post
4. Approve 0.0001 ETH transaction
5. Heart icon appears
6. Earnings update for Account A

### Test Double-Like Prevention

1. Like a post
2. Try to like again
3. Error message should appear

### Test Self-Like Prevention

1. Create your own post
2. Like button should be disabled or show error

## 🌐 Deployment

### Vercel

```bash
npm run build
# Push to GitHub
# Connect GitHub repo to Vercel
# Set environment variables in Vercel dashboard
# Deploy
```

### Netlify

```bash
npm run build
# Drag dist/ folder to Netlify
# Or connect GitHub and set base = frontend
```

## 🐛 Common Issues

### "Contract address not found"

- Check `.env` file has correct `VITE_CONTRACT_ADDRESS`
- Verify address is deployed on Sepolia
- Check Sepolia Etherscan

### "MetaMask not detected"

- Install MetaMask browser extension
- Make sure it's enabled

### "Wrong network" error

- Switch MetaMask to Sepolia testnet
- Add Sepolia if not available (RPC: https://sepolia.infura.io/v3/YOUR_KEY)

### "Insufficient balance"

- Get Sepolia ETH from faucet
- Need ~0.01 ETH for testing

## 📚 Resources

- [ethers.js v6 Docs](https://docs.ethers.org/v6/)
- [React Docs](https://react.dev/)
- [Vite Docs](https://vitejs.dev/)
- [MetaMask Docs](https://docs.metamask.io/)
- [Sepolia Faucet](https://www.infura.io/faucet/sepolia)

## ✅ Checklist Before Deployment

- [ ] MetaMask connection works
- [ ] Network guard shows Sepolia requirement
- [ ] Can create posts
- [ ] Can like posts from other accounts
- [ ] Earnings display updates
- [ ] Real-time feed updates work
- [ ] Error messages are clear
- [ ] Mobile responsive
- [ ] .env not committed
- [ ] Build passes: `npm run build`

---

Start by implementing one component at a time. Begin with `ConnectWalletButton`, then `NetworkGuard`, then build from there!
