// Utility functions for contract deployment
const { ethers } = require('ethers');

// Contract deployment configuration
const deploymentConfig = {
    contractName: 'SimpleStorage',
    constructorArgs: [],
    networks: {
        sepolia: {
            chainId: 11155111,
            rpcUrl: 'https://sepolia.infura.io/v3/YOUR_INFURA_KEY',
            explorerUrl: 'https://sepolia.etherscan.io',
        },
        mumbai: {
            chainId: 80001,
            rpcUrl: 'https://rpc-mumbai.maticvigil.com',
            explorerUrl: 'https://mumbai.polygonscan.com',
        },
    },
};

// Example: Deploy contract to Sepolia
async function deployToSepolia() {
    console.log('To deploy the contract:');
    console.log('1. Compile with: npx hardhat compile');
    console.log('2. Deploy with: npx hardhat run scripts/deploy.js --network sepolia');
    console.log('\nOr use Remix IDE:');
    console.log('1. Copy SimpleStorage.sol to Remix');
    console.log('2. Select Sepolia network in MetaMask');
    console.log('3. Deploy from Remix connected to your wallet');
}

module.exports = {
    deploymentConfig,
    deployToSepolia,
};
