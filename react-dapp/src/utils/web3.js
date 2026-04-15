import { ethers } from 'ethers';
import EthereumProvider from '@walletconnect/ethereum-provider';

export const NETWORKS = {
    sepolia: {
        chainId: '0xaa36a7',
        chainIdDecimal: 11155111,
        name: 'Sepolia Testnet',
        rpcUrl: 'https://sepolia.infura.io/v3/YOUR_INFURA_KEY',
        explorerUrl: 'https://sepolia.etherscan.io',
    },
    mumbai: {
        chainId: '0x13881',
        chainIdDecimal: 80001,
        name: 'Mumbai Testnet',
        rpcUrl: 'https://rpc-mumbai.maticvigil.com',
        explorerUrl: 'https://mumbai.polygonscan.com',
    },
};

// Simple Storage Contract ABI
export const CONTRACT_ABI = [
    {
        type: 'function',
        name: 'getValue',
        inputs: [],
        outputs: [{ type: 'uint256' }],
        stateMutability: 'view',
    },
    {
        type: 'function',
        name: 'setValue',
        inputs: [{ type: 'uint256', name: 'newValue' }],
        outputs: [],
        stateMutability: 'nonpayable',
    },
    {
        type: 'function',
        name: 'getUserValue',
        inputs: [],
        outputs: [{ type: 'uint256' }],
        stateMutability: 'view',
    },
    {
        type: 'function',
        name: 'getBalance',
        inputs: [],
        outputs: [{ type: 'uint256' }],
        stateMutability: 'view',
    },
    {
        type: 'function',
        name: 'increment',
        inputs: [],
        outputs: [],
        stateMutability: 'nonpayable',
    },
    {
        type: 'event',
        name: 'ValueChanged',
        inputs: [
            { type: 'address', indexed: true, name: 'user' },
            { type: 'uint256', indexed: false, name: 'newValue' },
        ],
    },
];

// Replace with your contract address
export const CONTRACT_ADDRESS = '0x0000000000000000000000000000000000000000';

// Replace with your WalletConnect Project ID
export const WALLETCONNECT_PROJECT_ID = 'YOUR_WALLETCONNECT_PROJECT_ID';

export const connectMetaMask = async () => {
    if (!window.ethereum) {
        throw new Error('MetaMask is not installed');
    }

    const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
    });

    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();

    return { provider, signer, account: accounts[0] };
};

export const connectWalletConnect = async () => {
    const provider = await EthereumProvider.init({
        projectId: WALLETCONNECT_PROJECT_ID,
        chains: [11155111, 80001],
        showQrModal: true,
        optionalChains: [1, 5],
    });

    await provider.connect();

    const ethersProvider = new ethers.BrowserProvider(provider);
    const signer = await ethersProvider.getSigner();
    const account = await signer.getAddress();

    return { provider: ethersProvider, signer, account };
};

export const getNetworkInfo = async (provider) => {
    const network = await provider.getNetwork();
    return network;
};

export const formatAddress = (address) => {
    return `${address.substring(0, 6)}...${address.substring(38)}`;
};

export const formatEther = (wei) => {
    return ethers.formatEther(wei);
};

export const parseEther = (ether) => {
    return ethers.parseEther(ether);
};

export const parseUnits = (value, decimals = 0) => {
    return ethers.parseUnits(value, decimals);
};

export const sleep = (ms) => {
    return new Promise((resolve) => setTimeout(resolve, ms));
};

export const getTransactionLink = (txHash, network) => {
    const explorerUrl = NETWORKS[network]?.explorerUrl;
    return explorerUrl ? `${explorerUrl}/tx/${txHash}` : null;
};
