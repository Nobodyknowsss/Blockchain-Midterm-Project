/\*\*

- TipPost Smart Contract ABI
-
- Instructions:
- 1.  Deploy the contract from contracts/
- 2.  Copy artifacts/contracts/TipPost.sol/TipPost.json
- 3.  Extract the "abi" array and paste it here as TipPost.json
-
- Example structure:
- {
- "\_format": "hh-sol-artifact-1",
- "contractName": "TipPost",
- "sourceName": "contracts/TipPost.sol",
- "abi": [
-     {
-       "type": "function",
-       "name": "createPost",
-       ...
-     },
-     ...
- ],
- ...
- }
-
- Usage:
- import TipPostABI from './TipPost.json';
- const contract = new ethers.Contract(address, TipPostABI, signer);
  \*/

// After deployment, save the TipPost.json artifact here
export {};
