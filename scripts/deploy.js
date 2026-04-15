// Hardhat deployment script for SimpleStorage contract

const hre = require("hardhat");

async function main() {
    console.log("🚀 Starting contract deployment...");

    // Get deployer account
    const [deployer] = await hre.ethers.getSigners();
    console.log("📝 Deploying contract with account:", deployer.address);

    // Get account balance
    const balance = await deployer.getBalance();
    console.log("💰 Account balance:", hre.ethers.formatEther(balance), "ETH");

    // Deploy contract
    const SimpleStorage = await hre.ethers.getContractFactory("SimpleStorage");
    const simpleStorage = await SimpleStorage.deploy();
    
    await simpleStorage.waitForDeployment();
    const contractAddress = await simpleStorage.getAddress();
    
    console.log("\n✅ Contract deployed successfully!");
    console.log("📍 Contract Address:", contractAddress);
    console.log("🔗 Block Explorer:", getExplorerLink(contractAddress));
    
    // Save deployment info
    const deploymentInfo = {
        contractAddress: contractAddress,
        deployerAddress: deployer.address,
        deploymentTime: new Date().toISOString(),
        network: hre.network.name,
        chainId: (await deployer.provider.getNetwork()).chainId,
    };
    
    console.log("\n📋 Deployment Info:");
    console.log(JSON.stringify(deploymentInfo, null, 2));
    
    // Test contract
    console.log("\n🧪 Testing deployed contract...");
    
    // Test setValue
    const tx1 = await simpleStorage.setValue(42);
    await tx1.wait();
    console.log("✓ setValue(42) succeeded");
    
    // Test getValue
    const value = await simpleStorage.getValue();
    console.log("✓ getValue() returned:", value.toString());
    
    // Test increment
    const tx2 = await simpleStorage.increment();
    await tx2.wait();
    console.log("✓ increment() succeeded");
    
    const newValue = await simpleStorage.getValue();
    console.log("✓ New value:", newValue.toString());
    
    console.log("\n✅ All tests passed!");
    
    // Instructions
    console.log("\n📝 Next steps:");
    console.log("1. Copy this contract address:", contractAddress);
    console.log("2. Update CONTRACT_ADDRESS in your DApp");
    console.log("3. Initialize your DApp with the contract");
    console.log("4. Start interacting with the smart contract!");
    
    return contractAddress;
}

function getExplorerLink(address) {
    const network = process.env.HARDHAT_NETWORK || "sepolia";
    const explorers = {
        sepolia: `https://sepolia.etherscan.io/address/${address}`,
        mumbai: `https://mumbai.polygonscan.com/address/${address}`,
        mainnet: `https://etherscan.io/address/${address}`,
    };
    return explorers[network] || `Address: ${address}`;
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
