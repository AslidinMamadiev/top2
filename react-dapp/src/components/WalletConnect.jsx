import React, { useState } from 'react';
import { formatAddress } from '../utils/web3';
import './WalletConnect.css';

export const WalletConnect = ({ isConnected, account, network, onConnect, onDisconnect, loading }) => {
    const [showModal, setShowModal] = useState(false);

    const walletOptions = [
        {
            name: 'MetaMask',
            id: 'metamask',
            icon: 'https://upload.wikimedia.org/wikipedia/commons/3/36/MetaMask_Fox.svg',
        },
        {
            name: 'WalletConnect',
            id: 'walletConnect',
            icon: 'https://avatars.githubusercontent.com/u/37784886',
        },
        {
            name: 'Coinbase Wallet',
            id: 'coinbase',
            icon: 'https://avatars.githubusercontent.com/u/18732972',
        },
    ];

    const handleWalletSelect = async (walletId) => {
        setShowModal(false);
        try {
            await onConnect(walletId);
        } catch (err) {
            console.error('Wallet selection failed:', err);
        }
    };

    if (isConnected) {
        return (
            <div className="wallet-info">
                <div className="wallet-status">
                    <div className="status-item">
                        <span className="label">Address:</span>
                        <span className="value mono">{formatAddress(account)}</span>
                    </div>
                    {network && (
                        <div className="status-item">
                            <span className="label">Network:</span>
                            <span className="value">{network.name}</span>
                        </div>
                    )}
                </div>
                <button
                    className="btn btn-secondary"
                    onClick={onDisconnect}
                >
                    Disconnect
                </button>
            </div>
        );
    }

    return (
        <>
            <button
                className="btn btn-primary"
                onClick={() => setShowModal(true)}
                disabled={loading}
            >
                {loading ? 'Connecting...' : 'Connect Wallet'}
            </button>

            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <h2>Select Wallet</h2>
                        <div className="wallet-options">
                            {walletOptions.map((wallet) => (
                                <button
                                    key={wallet.id}
                                    className="wallet-option"
                                    onClick={() => handleWalletSelect(wallet.id)}
                                    disabled={loading}
                                >
                                    <img src={wallet.icon} alt={wallet.name} />
                                    <span>{wallet.name}</span>
                                </button>
                            ))}
                        </div>
                        <button
                            className="btn btn-secondary"
                            onClick={() => setShowModal(false)}
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}
        </>
    );
};
