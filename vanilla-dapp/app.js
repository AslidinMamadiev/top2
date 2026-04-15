// Configuration
const CONFIG = {
    NETWORKS: {
        sepolia: {
            chainId: '0xaa36a7',
            name: 'Sepolia Testnet',
            rpcUrl: 'https://sepolia.infura.io/v3/YOUR_INFURA_KEY',
        },
        mumbai: {
            chainId: '0x13881',
            name: 'Mumbai Testnet',
            rpcUrl: 'https://rpc-mumbai.maticvigil.com',
        },
    },
    // Simple contract ABI (example - replace with your contract ABI)
    CONTRACT_ABI: [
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
            name: 'getBalance',
            inputs: [],
            outputs: [{ type: 'uint256' }],
            stateMutability: 'view',
        },
    ],
    // Replace with your contract address
    CONTRACT_ADDRESS: '0x0000000000000000000000000000000000000000',
};

// State
let state = {
    connected: false,
    provider: null,
    signer: null,
    account: null,
    network: null,
    chainId: null,
    contract: null,
    transactionHistory: [],
};

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
    setupEventListeners();
    await checkConnection();
});

// Event Listeners
function setupEventListeners() {
    document.getElementById('connectBtn').addEventListener('click', openWalletModal);
    document.getElementById('disconnectBtn').addEventListener('click', disconnectWallet);
    
    const walletBtns = document.querySelectorAll('.wallet-btn');
    walletBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const wallet = e.currentTarget.dataset.wallet;
            connectWallet(wallet);
        });
    });

    document.getElementById('readBtn').addEventListener('click', readContractData);
    document.getElementById('contractForm').addEventListener('submit', sendTransaction);
}

// Wallet Connection Functions
async function checkConnection() {
    if (window.ethereum) {
        try {
            const accounts = await window.ethereum.request({ method: 'eth_accounts' });
            if (accounts.length > 0) {
                await connectWalletMetaMask();
            }
        } catch (err) {
            console.error('Failed to check connection:', err);
        }
    }
}

function openWalletModal() {
    document.getElementById('walletModal').classList.remove('hidden');
}

async function connectWallet(walletType) {
    try {
        switch (walletType) {
            case 'metamask':
                await connectWalletMetaMask();
                break;
            case 'walletconnect':
                await connectWalletConnect();
                break;
            case 'coinbase':
                await connectCoinbaseWallet();
                break;
        }
    } catch (err) {
        console.error('Connection error:', err);
        showNotification('Failed to connect wallet: ' + err.message, 'error');
    }
}

async function connectWalletMetaMask() {
    if (!window.ethereum) {
        showNotification('MetaMask is not installed', 'error');
        return;
    }

    try {
        const accounts = await window.ethereum.request({
            method: 'eth_requestAccounts',
        });

        const { ethers } = window;
        state.provider = new ethers.BrowserProvider(window.ethereum);
        state.signer = await state.provider.getSigner();
        state.account = accounts[0];

        await updateNetworkInfo();
        updateUI();
        document.getElementById('walletModal').classList.add('hidden');
        showNotification('Connected with MetaMask', 'success');
    } catch (err) {
        showNotification('MetaMask connection failed: ' + err.message, 'error');
    }
}

async function connectWalletConnect() {
    try {
        const { ethers } = window;
        
        // Initialize WalletConnect
        const provider = await EthereumProvider.init({
            projectId: 'YOUR_WALLETCONNECT_PROJECT_ID',
            chains: [1, 11155111, 80001],
            showQrModal: true,
        });

        await provider.connect();

        state.provider = new ethers.BrowserProvider(provider);
        state.signer = await state.provider.getSigner();
        state.account = await state.signer.getAddress();

        await updateNetworkInfo();
        updateUI();
        document.getElementById('walletModal').classList.add('hidden');
        showNotification('Connected with WalletConnect', 'success');
    } catch (err) {
        showNotification('WalletConnect connection failed: ' + err.message, 'error');
    }
}

async function connectCoinbaseWallet() {
    showNotification('Coinbase Wallet integration requires additional setup', 'info');
    // Coinbase Wallet can be connected through WalletConnect or via coinbase-wallet-sdk
}

async function updateNetworkInfo() {
    const { ethers } = window;
    const network = await state.provider.getNetwork();
    state.chainId = network.chainId;
    state.network = network;

    document.getElementById('networkName').textContent = `Chain: ${network.chainId}`;
    state.connected = true;
}

function updateUI() {
    if (state.account) {
        document.getElementById('connectBtn').classList.add('hidden');
        document.getElementById('walletStatus').classList.remove('hidden');
        document.getElementById('walletAddress').textContent = `${state.account.substring(0, 6)}...${state.account.substring(38)}`;
        document.getElementById('readBtn').disabled = false;
        document.getElementById('submitBtn').disabled = false;
    } else {
        document.getElementById('connectBtn').classList.remove('hidden');
        document.getElementById('walletStatus').classList.add('hidden');
        document.getElementById('readBtn').disabled = true;
        document.getElementById('submitBtn').disabled = true;
    }
}

async function disconnectWallet() {
    state.connected = false;
    state.provider = null;
    state.signer = null;
    state.account = null;
    state.network = null;
    state.contract = null;

    updateUI();
    showNotification('Wallet disconnected', 'info');
}

// Contract Interaction
async function readContractData() {
    if (!state.signer) {
        showNotification('Please connect wallet first', 'error');
        return;
    }

    try {
        document.getElementById('readBtn').disabled = true;
        
        const { ethers } = window;
        const contract = new ethers.Contract(
            CONFIG.CONTRACT_ADDRESS,
            CONFIG.CONTRACT_ABI,
            state.provider
        );

        // Example: Read value from contract
        const value = await contract.getValue();
        const balance = await contract.getBalance();

        const outputDiv = document.getElementById('readOutput');
        const outputContent = document.getElementById('readOutputContent');
        
        outputContent.textContent = JSON.stringify({
            value: value.toString(),
            balance: ethers.formatEther(balance),
            timestamp: new Date().toISOString(),
        }, null, 2);

        outputDiv.classList.remove('hidden');
        showNotification('Contract data read successfully', 'success');
    } catch (err) {
        console.error('Read error:', err);
        showNotification('Failed to read contract: ' + err.message, 'error');
    } finally {
        document.getElementById('readBtn').disabled = false;
    }
}

async function sendTransaction(e) {
    e.preventDefault();

    if (!state.signer) {
        showNotification('Please connect wallet first', 'error');
        return;
    }

    try {
        const inputValue = document.getElementById('inputValue').value;
        const { ethers } = window;

        // Show status
        const statusDiv = document.getElementById('txStatus');
        const statusText = document.getElementById('statusText');
        const txHashEl = document.getElementById('txHash');
        const statusBadge = document.getElementById('statusBadge');

        statusDiv.classList.remove('hidden');
        statusText.textContent = 'Sending transaction...';
        statusBadge.className = 'status-badge status-pending';
        statusBadge.textContent = 'Pending';

        // Create contract instance for writing
        const contract = new ethers.Contract(
            CONFIG.CONTRACT_ADDRESS,
            CONFIG.CONTRACT_ABI,
            state.signer
        );

        // Send transaction
        const tx = await contract.setValue(ethers.parseUnits(inputValue, 0));
        txHashEl.textContent = tx.hash;

        statusText.textContent = 'Waiting for confirmation...';

        // Wait for confirmation
        const receipt = await tx.wait(1);

        if (receipt.status === 1) {
            statusText.textContent = 'Transaction confirmed!';
            statusBadge.className = 'status-badge status-success';
            statusBadge.textContent = 'Success';
            showNotification('Transaction successful!', 'success');

            // Add to history
            addTransactionToHistory({
                hash: tx.hash,
                status: 'success',
                timestamp: Date.now(),
                value: inputValue,
            });

            // Reset form
            document.getElementById('contractForm').reset();
        } else {
            throw new Error('Transaction failed');
        }
    } catch (err) {
        console.error('Transaction error:', err);
        const statusBadge = document.getElementById('statusBadge');
        statusBadge.className = 'status-badge status-error';
        statusBadge.textContent = 'Error';
        document.getElementById('statusText').textContent = 'Transaction failed: ' + err.message;
        showNotification('Transaction failed: ' + err.message, 'error');

        addTransactionToHistory({
            hash: 'N/A',
            status: 'error',
            timestamp: Date.now(),
            value: document.getElementById('inputValue').value,
            error: err.message,
        });
    }
}

function addTransactionToHistory(tx) {
    state.transactionHistory.unshift(tx);
    updateTransactionHistory();
}

function updateTransactionHistory() {
    const historyDiv = document.getElementById('txHistory');

    if (state.transactionHistory.length === 0) {
        historyDiv.innerHTML = '<p class="empty-state">No transactions yet</p>';
        return;
    }

    historyDiv.innerHTML = state.transactionHistory
        .map((tx, index) => `
            <div class="tx-item">
                <div class="tx-info">
                    <div class="tx-hash">${tx.hash}</div>
                    <small>${new Date(tx.timestamp).toLocaleString()}</small>
                </div>
                <div>
                    <span class="tx-status-small status-${tx.status}">${tx.status.toUpperCase()}</span>
                </div>
            </div>
        `)
        .join('');
}

// Notification
function showNotification(message, type = 'info') {
    // Simple notification - in production, use a toast library
    const notification = document.createElement('div');
    notification.style.position = 'fixed';
    notification.style.top = '20px';
    notification.style.right = '20px';
    notification.style.padding = '15px 20px';
    notification.style.borderRadius = '8px';
    notification.style.zIndex = '10000';
    notification.style.fontSize = '14px';
    notification.style.fontWeight = '600';
    notification.style.animation = 'slideIn 0.3s ease';

    const colors = {
        success: { bg: '#d4edda', text: '#155724', border: '#c3e6cb' },
        error: { bg: '#f8d7da', text: '#721c24', border: '#f5c6cb' },
        info: { bg: '#d1ecf1', text: '#0c5460', border: '#bee5eb' },
    };

    const color = colors[type] || colors.info;
    notification.style.background = color.bg;
    notification.style.color = color.text;
    notification.style.border = `1px solid ${color.border}`;
    notification.textContent = message;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add animations to stylesheet
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Export for testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { state, CONFIG };
}
