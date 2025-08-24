const { ethers } = require("hardhat");

async function main() {
  const accounts = await ethers.getSigners();

  console.log("Available test accounts:");
  accounts.forEach((account, i) => {
    console.log(`Account ${i}: ${account.address}`);
  });
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
