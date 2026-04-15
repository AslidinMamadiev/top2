import React, { useState } from 'react';
import { useWeb3 } from './hooks/useWeb3';
import { WalletConnect } from './components/WalletConnect';
import { ContractInteraction } from './components/ContractInteraction';
import './App.css';

function App() {
    const web3 = useWeb3();
    const [notification, setNotification] = useState(null);

    const handleConnect = async (walletType) => {
        try {
            await web3.connect(walletType);
            showNotification('Wallet connected successfully!', 'success');
        } catch (err) {
            showNotification(`Connection failed: ${err.message}`, 'error');
        }
    };

    const handleDisconnect = () => {
        web3.disconnect();
        showNotification('Wallet disconnected', 'info');
    };

    const showNotification = (message, type) => {
        setNotification({ message, type });
        setTimeout(() => setNotification(null), 3000);
    };

    return (
        <div className="App">
            <header className="header">
                <div className="header-content">
                    <h1>🔗 Web3 DApp</h1>
                    <WalletConnect
                        isConnected={web3.isConnected}
                        account={web3.account}
                        network={web3.network}
                        onConnect={handleConnect}
                        onDisconnect={handleDisconnect}
                        loading={web3.loading}
                    />
                </div>
            </header>

            <main className="main-content">
                {web3.error && (
                    <div className="alert alert-error">
                        <strong>Error:</strong> {web3.error}
                    </div>
                )}

                {web3.isConnected ? (
                    <ContractInteraction
                        signer={web3.signer}
                        provider={web3.provider}
                        isConnected={web3.isConnected}
                    />
                ) : (
                    <div className="welcome-section">
                        <h2>Welcome to Web3 DApp</h2>
                        <p>Connect your wallet to get started with smart contract interactions.</p>
                        <button
                            className="btn btn-primary btn-large"
                            onClick={() => web3.connect('metamask')}
                            disabled={web3.loading}
                        >
                            {web3.loading ? 'Connecting...' : 'Get Started'}
                        </button>
                    </div>
                )}
            </main>

            <footer className="footer">
                <p>
                    Network: <strong>{web3.network?.name || 'Not connected'}</strong>
                </p>
            </footer>

            {notification && (
                <div className={`notification notification-${notification.type}`}>
                    {notification.message}
                </div>
            )}
        </div>
    );
}

export default App;
