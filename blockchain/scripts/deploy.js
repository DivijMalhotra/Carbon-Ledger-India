const { ethers } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying CarbonToken with account:", deployer.address);

  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("Account balance:", ethers.formatEther(balance), "ETH");

  const CarbonToken = await ethers.getContractFactory("CarbonToken");
  const token = await CarbonToken.deploy();
  await token.waitForDeployment();

  const address = await token.getAddress();
  console.log("\n✅ CarbonToken deployed at:", address);

  // Save deployment info for backend
  const deploymentInfo = {
    contractAddress: address,
    deployerAddress: deployer.address,
    network: hre.network.name,
    deployedAt: new Date().toISOString(),
    abi: JSON.parse(
      fs.readFileSync(
        path.join(__dirname, "../artifacts/contracts/CarbonToken.sol/CarbonToken.json"),
        "utf8"
      )
    ).abi,
  };

  const outPath = path.join(__dirname, "../../backend/core/contract_deployment.json");
  fs.writeFileSync(outPath, JSON.stringify(deploymentInfo, null, 2));
  console.log("Deployment info saved to backend/core/contract_deployment.json");

  // Verify initial state
  console.log("\n── Contract state ──────────────────");
  console.log("Name:        ", await token.name());
  console.log("Symbol:      ", await token.symbol());
  console.log("Decimals:    ", await token.decimals());
  console.log("Total Supply:", (await token.totalSupply()).toString());
  console.log("Owner:       ", await token.owner());
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
