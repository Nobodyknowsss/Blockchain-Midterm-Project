import { ethers } from "hardhat";

async function main() {
  console.log("=".repeat(60));
  console.log("Deploying TipPost Smart Contract");
  console.log("=".repeat(60));

  // Get the contract factory
  const TipPostFactory = await ethers.getContractFactory("TipPost");

  // Deploy the contract
  console.log("\n📝 Deploying TipPost...");
  const tipPost = await TipPostFactory.deploy();

  // Wait for deployment to finish
  await tipPost.waitForDeployment();

  const contractAddress = await tipPost.getAddress();
  console.log(`✅ TipPost deployed successfully!`);
  console.log(`📍 Contract Address: ${contractAddress}`);

  // Get deployment details
  const network = await ethers.provider.getNetwork();
  console.log(`🌍 Network: ${network.name} (Chain ID: ${network.chainId})`);

  // Log important values
  console.log("\n" + "=".repeat(60));
  console.log("Contract Details:");
  console.log("=".repeat(60));
  console.log(
    `LIKE_COST: ${ethers.formatEther(await tipPost.LIKE_COST())} ETH`,
  );
  console.log(`Initial Post Count: ${await tipPost.postCount()}`);

  // Save deployment info
  console.log("\n" + "=".repeat(60));
  console.log("Next Steps:");
  console.log("=".repeat(60));
  console.log("1. Save the contract address above to your frontend .env file");
  console.log(
    "2. Copy the ABI from artifacts/contracts/TipPost.sol/TipPost.json",
  );
  console.log("3. To verify on Etherscan:");
  console.log(
    `   npx hardhat verify --network ${network.name} ${contractAddress}`,
  );
  console.log("=".repeat(60) + "\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
