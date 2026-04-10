# TipPost - Pay-to-Like Social Platform

A decentralized social platform where users post images with captions and others can tip the creator with ETH. Smart contract deployed on Sepolia testnet at `0x9f35ffc5f8f806c90C2b78C3eb10Bbb542731540`

## 🚀 Setup

### 1. Clone Repository

```bash
git clone <your-repo-url>
cd tippost-midterm
```

### 2. Setup Environment Variables

**For Smart Contract** (`contracts/`):

```bash
cd contracts
cp .env.example .env
```

Edit `contracts/.env` and add:

- `SEPOLIA_RPC_URL` - Alchemy or Infura Sepolia endpoint
- `PRIVATE_KEY` - Your wallet private key (get from MetaMask)
- `ETHERSCAN_API_KEY` - Optional, for contract verification

**For Frontend** (`frontend/`):

```bash
cd ../frontend
cp .env.example .env
```

Edit `frontend/.env` and add:

- `VITE_CONTRACT_ADDRESS=0x9f35ffc5f8f806c90C2b78C3eb10Bbb542731540`
- `VITE_CHAIN_ID=11155111`

### 3. Install & Run

**Smart Contract (Optional - already deployed):**

```bash
cd contracts
npm install
npm test          # Run tests
npm run deploy    # Deploy new contract to Sepolia
```

**Frontend:**

```bash
cd frontend
npm install
npm run dev       # Local: http://localhost:5173
```

### 4. Get Sepolia ETH

Get free Sepolia ETH from:

- [Google Cloud Faucet](https://cloud.google.com/application/web3/faucet/ethereum/sepolia)
- [Sepoliafaucet.com](https://sepoliafaucet.com)
- [Infura Faucet](https://www.infura.io/faucet/sepolia)

### 5. Test

In browser at `http://localhost:5173`:

1. Connect MetaMask (switch to Sepolia network)
2. Create a post with image URL
3. Switch account and like the post (pays 0.0001 ETH)
4. Verify earnings update

### Option 2: Deploy Your Own Contract

#### Step 1: Get Sepolia ETH

Choose one of these faucets:

- [Google Cloud Faucet](https://cloud.google.com/application/web3/faucet/ethereum/sepolia) - 1 ETH daily
- [Sepoliafaucet.com](https://sepoliafaucet.com) - 0.5 ETH
- [Infura Faucet](https://www.infura.io/faucet/sepolia) - 0.1 ETH

Get at least 0.1 ETH for deploying + testing.

#### Step 2: Setup Smart Contract

```bash
cd contracts

# Install dependencies
npm install

# Create .env file with your Sepolia RPC URL and private key
cat > .env << EOF
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_ALCHEMY_KEY_HERE
PRIVATE_KEY=your_private_key_here
ETHERSCAN_API_KEY=your_etherscan_api_key_optional
EOF
```

**To get your private key from MetaMask:**

1. Click account → Account Details
2. Export Private Key
3. Paste into .env (keep `0x` prefix)

#### Step 3: Test Contract

```bash
npm test
```

✅ All 20+ tests should pass with output showing:

- Post creation tests
- Like functionality tests
- Event emission tests
- Earnings tracking tests

#### Step 4: Deploy Contract

```bash
npm run deploy
```

**Save the contract address** from the output. You'll need it next.

#### Step 5: Setup Frontend

```bash
cd ../frontend

# Create .env with your deployed contract address
cat > .env << EOF
VITE_CONTRACT_ADDRESS=0x... # Paste your deployed contract address here
VITE_CHAIN_ID=11155111
EOF

npm install
npm run dev
```

#### Step 6: Test the Frontend

1. Open `http://localhost:5173` in browser
2. Connect MetaMask wallet → select Sepolia network
3. Create a post with image URL and caption
4. Switch to different account in MetaMask
5. Like the post (costs 0.0001 ETH tip + gas)
6. Verify earnings update on original account

### How to Create Test Posts

Use these image URLs that work great:

```
https://picsum.photos/400/300?random
https://images.unsplash.com/photo-1682080915666-7c43e2ee6b2a?w=400&h=300&fit=crop
https://source.unsplash.com/400x300/?technology
```

Or generate random images:

- https://picsum.photos/400/300 - Fresh random image each load
- Replace `400/300` with any dimensions

## 📝 Smart Contract Details

### TipPost.sol

**State Variables**

```solidity
uint256 public postCount;              // Total posts
uint256 public constant LIKE_COST = 0.0001 ether;  // Tip amount
```

**Key Functions**

1. **createPost(imageUrl, caption)** - Create a new post
   - Validates non-empty inputs
   - Emits `PostCreated` event
   - Returns post ID

2. **likePost(postId)** payable - Like a post and tip creator
   - Requires: exactly 0.0001 ETH
   - Prevents: double-likes, self-likes
   - Transfers: ETH to creator via `.call{value}`
   - Emits: `PostLiked` event

3. **getAllPosts()** - Get all posts as array
   - Returns: `Post[]` for feed display

4. **checkLiked(postId, userAddress)** - Check if user liked post
   - Returns: boolean

5. **getUserEarnings(userAddress)** - Get user's total ETH earned
   - Returns: uint256 in wei

### Events

**PostCreated**

```solidity
event PostCreated(
    uint256 indexed id,
    address indexed creator,
    string imageUrl,
    string caption,
    uint256 timestamp
);
```

**PostLiked**

```solidity
event PostLiked(
    uint256 indexed postId,
    address indexed liker,
    address indexed creator,
    uint256 amount,
    uint256 timestamp
);
```

## 🧪 Running Tests

```bash
cd contracts
npm test
```

Test coverage includes:

- ✅ Post creation with validation
- ✅ Event emission on create/like
- ✅ ETH transfer to creator
- ✅ Double-like prevention
- ✅ Self-like prevention
- ✅ getAllPosts functionality
- ✅ checkLiked accuracy
- ✅ Earnings tracking
- ✅ Multiple posts/users
- ✅ Edge cases

## 🔐 Security Considerations

1. **Reentrancy**: `.call{value}` is used for ETH transfer (secure for non-contract recipients)
2. **Double-Spend**: `hasLiked` mapping prevents multiple tips per user per post
3. **Self-Tipping**: Explicit check prevents creators from liking own posts
4. **Input Validation**: All inputs validated before processing
5. **Private Keys**: Never commit `.env` files

## 🌐 Frontend Features

### MetaMask Integration

- Connect/disconnect wallet
- Display connected address
- Network switching to Sepolia

### Post Creation

- Image URL input with validation
- Caption input
- Loading states
- Error handling

### Post Feed

- Display all posts with images
- Creator address (shortened)
- Like count
- Total ETH earned per post
- Like button with heart icon

### Like Functionality

- Send 0.0001 ETH per like
- Show heart when already liked
- Disable for own posts
- Loading and transaction states
- Error messages

### Earnings Display

- Show total ETH earned
- Real-time updates on new tips

### Real-Time Updates

- Event listeners for PostCreated
- Event listeners for PostLiked
- Automatic feed refresh

## 📱 Testing the dApp (Step-by-Step)

### Multi-Account Testing (Recommended for Full Experience)

This is what we tested locally and verified works:

```bash
# Terminal 1: Start frontend dev server
cd frontend
npm run dev
# Opens http://localhost:5173
```

**In Browser:**

1. **Import Account 1 (Creator)** into MetaMask
   - Click MetaMask → Account Icon → Import Account
   - Paste private key of creator account
   - Name it "Creator"

2. **Import Account 2 (Tipper)** into MetaMask
   - Repeat above with tipper account private key
   - Name it "Tipper"

3. **Get Sepolia ETH for both accounts**
   - Switch to Account 1 in MetaMask
   - Use faucet to get ETH
   - Do same for Account 2

4. **Create a post**
   - Connected as Account 1
   - Open http://localhost:5173
   - Click "Create Post"
   - Paste image URL (use suggestions above)
   - Add caption
   - Click "Create"
   - Confirm transaction in MetaMask

5. **Like from different account**
   - Switch to Account 2 in MetaMask
   - Refresh page or posts will auto-update
   - Click ❤️ Like button on Account 1's post
   - Confirm 0.0001 ETH transaction in MetaMask
   - Watch heart fill in red ❤️

6. **Verify earnings**
   - Switch back to Account 1
   - Check "Earnings" display at top
   - Should show 0.0001 ETH ✅

7. **Test double-like protection**
   - Still as Account 2
   - Try clicking like again
   - Should show error: "Already liked this post"

### Verification Checklist

Use this to ensure everything works:

- [ ] **Connection**: MetaMask connects, shows address
- [ ] **Sepolia Network**: Correctly enforces Sepolia (Chain ID 11155111)
- [ ] **Create Post**: Image loads, caption displays
- [ ] **Post Feed**: Posts appear in grid format
- [ ] **Real-time Updates**: New posts appear without refresh
- [ ] **Like Button**: Heart icon appears after liking
- [ ] **Earnings Update**: Creator's earnings increase immediately
- [ ] **Double-Like Block**: Cannot like same post twice from same account
- [ ] **Self-Like Block**: Cannot like own posts (button disabled)
- [ ] **Multi-Account**: Can switch accounts and see different views
- [ ] **Transaction Modal**: Shows pending/success/error states
- [ ] **Error Messages**: Wrong network shows "Please switch to Sepolia"

### Visual Testing Commands

```bash
# Watch the contract events in real-time (requires ethers.js CLI or similar)
# Or use Sepolia Explorer to view transactions:
# https://sepolia.etherscan.io/address/0x9f35ffc5f8f806c90C2b78C3eb10Bbb542731540

# Check contract state:
# - Visit explorer with contract address above
# - View all transactions, events, state changes
```

## � Deploy Frontend to Production

### Option 1: Deploy to Vercel (Recommended)

**Via Vercel Dashboard (Easiest):**

1. Push your repo to GitHub
2. Go to [vercel.com](https://vercel.com) and sign in
3. Click "New Project"
4. Select your GitHub repository
5. Configure:
   - **Framework Preset**: Vite
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
6. Add Environment Variables:
   - `VITE_CONTRACT_ADDRESS` = `0x9f35ffc5f8f806c90C2b78C3eb10Bbb542731540`
   - `VITE_CHAIN_ID` = `11155111`
7. Click "Deploy"
8. Get your live URL like `https://tippost-abc123.vercel.app`

**Via Vercel CLI:**

```bash
npm install -g vercel
cd frontend
vercel
# Follow prompts, enter same env variables
```

### Option 2: Deploy to Netlify

**Via Netlify Dashboard:**

1. Push repo to GitHub
2. Go to [netlify.com](https://netlify.com) and sign in
3. Click "Add new site" → "Import an existing project"
4. Connect GitHub
5. Configure:
   - **Base directory**: `frontend`
   - **Build command**: `npm run build`
   - **Publish directory**: `frontend/dist`
6. Add Environment Variables (in Site Settings → Build & deploy):
   - `VITE_CONTRACT_ADDRESS` = `0x9f35ffc5f8f806c90C2b78C3eb10Bbb542731540`
   - `VITE_CHAIN_ID` = `11155111`
7. Deploy
8. Get your live URL

**Via Netlify CLI:**

```bash
npm install -g netlify-cli
cd frontend
npm run build
netlify deploy --prod --dir=dist
```

### Verify Production Deployment

After deployment:

1. Open live URL in browser
2. Connect MetaMask
3. Create a post
4. Test like functionality
5. Verify real-time updates work
6. Share the live URL!

**Update README with live URL once deployed:**

```bash
# Edit README.md and update:
- **Frontend URL**: https://your-app.vercel.app
```

## 💰 Cost Breakdown (Sepolia Testnet)

All costs are in Sepolia test ETH (worthless, from faucets):

- **Deploy contract**: ~0.003 ETH gas
- **Create post**: ~0.001 ETH gas
- **Like post**: 0.0001 ETH tip + ~0.0005 ETH gas
- **Total for testing**: ~0.01 ETH is plenty (faucets give 0.5+ ETH)

## 🐛 Troubleshooting

### Frontend Issues

#### "Contract address not found" / "Invalid contract"

**Problem**: Contract initialization fails
**Solutions:**

1. Verify `.env` has correct contract address: `0x9f35ffc5f8f806c90C2b78C3eb10Bbb542731540`
2. Check network is Sepolia (Chain ID 11155111)
3. Ensure `VITE_CONTRACT_ADDRESS` doesn't have typos
4. Restart dev server: `npm run dev`

#### "Cannot read property 'call' of undefined"

**Problem**: Contract isn't initializing properly
**Solutions:**

1. Check browser console (F12 → Console tab)
2. Verify MetaMask is connected
3. Check contract address in .env
4. Ensure frontend .env exists and is readable

#### "Transaction fails with 'user rejected transaction'"

**Problem**: User canceled MetaMask confirmation
**Solution**: Transaction is optional, just click "Create" or "Like" again

#### "MetaMask keeps asking to switch networks"

**Problem**: Network guard configured for Sepolia
**Solution:** This is expected! Just click "Switch Network" button to change to Sepolia

#### "Posts not loading / feed is empty"

**Problem**: Event listener not connecting or contract has no posts
**Solutions:**

1. Check browser console for errors
2. Create a post yourself first
3. Try refreshing page
4. Check contract address is correct
5. Verify you're on Sepolia network

#### "Image doesn't show on post"

**Problem**: Image URL broken or CORS blocked
**Solutions:**

1. Use direct image links only:
   - ✅ `https://picsum.photos/400/300?random`
   - ✅ `https://images.unsplash.com/...?w=400`
   - ❌ Google Images URLs (blocked by CORS)
   - ❌ Social media URLs (Facebook, Instagram)
2. Test image URL in browser address bar first
3. Ensure image URL is valid HTTPS

#### "Cannot like post" / "Cannot create post"

**Problem**: Not enough gas balance or wrong network
**Solutions:**

1. Check MetaMask balance (need at least 0.01 ETH)
2. Get more from faucet if needed
3. Verify MetaMask shows Sepolia network
4. Check you're not liking your own post

#### "Earnings don't update"

**Problem**: Event listener not capturing PostLiked event
**Solutions:**

1. Refresh page (events are captured on page load)
2. Check browser console for listener errors
3. Wait a few seconds, can take time to process
4. Verify other account successfully liked

### Smart Contract Issues

#### Contract won't compile

**Problem**: Solidity syntax errors
**Solution:**

```bash
cd contracts
npm run compile
# Shows detailed error messages
```

#### Deployment fails

**Problem**: Invalid RPC URL, wrong private key, or insufficient gas
**Solutions:**

1. Verify `.env` has valid `SEPOLIA_RPC_URL`
2. Check `PRIVATE_KEY` is correct (include 0x prefix)
3. Ensure account has Sepolia ETH for gas
4. Try: `npm run deploy -- --network sepolia`

#### Tests fail

**Problem**: Environment or contract issue
**Solutions:**

```bash
npm test -- --verbose  # See detailed output
npm test -- --grep "createPost"  # Run specific test
```

### Environment Variable Issues

#### `.env` file not found

**Problem**: Environment variables not loading
**Solutions:**

1. Create `.env` file exactly:
   ```bash
   # contracts/.env or frontend/.env
   cd contracts  # or cd frontend
   cat > .env << EOF
   VITE_CONTRACT_ADDRESS=0x9f35ffc5f8f806c90C2b78C3eb10Bbb542731540
   VITE_CHAIN_ID=11155111
   EOF
   ```
2. Restart dev server after creating .env
3. Verify file exists: `ls -la .env` (Mac/Linux) or `dir .env` (Windows)

#### "Undefined" in .env values

**Problem**: Variables not loading into environment
**Solutions:**

1. Frontend: Restart `npm run dev`
2. Check .env file is in correct directory:
   - Smart contract: `contracts/.env`
   - Frontend: `frontend/.env`
3. Ensure no spaces around `=`: `KEY=value` (not `KEY = value`)

### Gas & ETH Issues

#### "Insufficient funds for gas"

**Problem**: Not enough Sepolia ETH
**Solutions:**

1. Get more from faucet (links above)
2. Check balance in MetaMask
3. Each transaction needs ~0.0005-0.001 ETH
4. Get at least 0.1 ETH to be safe

#### "Transaction reverted"

**Problem**: Contract logic rejected transaction
**Common causes:**

- Self-liking (you created the post)
- Already liked the post
- Like button tried to like own post
- Insufficient ETH sent (need at least 0.0001 ETH)

### Getting Help

1. **Check browser console**: F12 → Console tab
2. **Read error messages carefully** - they often say what's wrong
3. **Check this README** - likely covered above
4. **Verify contract on Etherscan**: https://sepolia.etherscan.io/address/0x9f35ffc5f8f806c90C2b78C3eb10Bbb542731540
5. **Review test files** for usage examples: `contracts/test/TipPost.test.ts`

## 📚 Useful Resources

- [Hardhat Docs](https://hardhat.org/)
- [ethers.js v6 Docs](https://docs.ethers.org/v6/)
- [Solidity Docs](https://docs.soliditylang.org/)
- [Sepolia Faucets](https://www.infura.io/faucet/sepolia)
- [Sepolia Explorer](https://sepolia.etherscan.io/)
- [MetaMask Docs](https://docs.metamask.io/)
- [Vite Docs](https://vitejs.dev/)

## 🎓 Learning Notes

This project teaches:

- Smart contract design and best practices
- Event-driven architecture
- Blockchain gas optimization
- Frontend-blockchain integration
- Wallet interaction with ethers.js
- Testing with Hardhat
- Deployment to production testnet

## 📋 Submission Checklist

- [ ] GitHub repository is public
- [ ] TipPost.sol compiles without errors
- [ ] All Hardhat tests pass (`npm test`)
- [ ] Contract deployed to Sepolia
- [ ] Contract address added to frontend .env
- [ ] Frontend deployed on Vercel/Netlify
- [ ] README includes all setup instructions
- [ ] .env files added to .gitignore (no private keys in repo)
- [ ] Screenshots showing:
  - [ ] Live URL in browser
  - [ ] MetaMask connected to Sepolia
  - [ ] Post created with image visible
  - [ ] Like transaction in MetaMask (0.0001 ETH)
  - [ ] Like count and earnings updated
  - [ ] Double-like error message
  - [ ] Test output (npm test)
- [ ] Bonus: Contract verified on Etherscan

## 🤝 Support

For issues or questions:

1. Check this README
2. Review test files for examples
3. Check browser console for errors
4. Verify contract address and chain ID
5. Ensure Sepolia ETH available for gas

## 📄 License

This project is provided as-is for educational purposes.

---

## Example Testing Workflow

```bash
# 1. Install dependencies
cd contracts
npm install

# 2. Run tests
npm test

# 3. Setup .env with Sepolia credentials
cp .env.example .env
# Edit .env with your SEPOLIA_RPC_URL and PRIVATE_KEY

# 4. Deploy
npm run deploy

# 5. Copy contract address to frontend
cd ../frontend
# Edit .env with VITE_CONTRACT_ADDRESS from deployment output

# 6. Run frontend locally
npm install
npm run dev

# 7. Test on http://localhost:5173
# Connect MetaMask → Create post → Like from different account → Verify earnings
```

---

**Happy Building! 🚀**

![alt text](image.png)

<img width="1919" height="1075" alt="image" src="https://github.com/user-attachments/assets/74785e9e-a71c-4272-a4f5-93b92a2807e5" />
<img width="1919" height="1067" alt="image" src="https://github.com/user-attachments/assets/09801041-8b45-4935-a1e7-9dda2751efcd" />
<img width="1631" height="719" alt="image" src="https://github.com/user-attachments/assets/525cb6b5-01c9-490d-99f0-fc76911c5e39" />
![Uploading image.png…]()



