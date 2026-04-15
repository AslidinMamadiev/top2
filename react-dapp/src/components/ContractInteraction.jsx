import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '../utils/web3';
import './ContractInteraction.css';

export const ContractInteraction = ({ signer, provider, isConnected }) => {
    const [contractData, setContractData] = useState(null);
    const [inputValue, setInputValue] = useState('');
    const [selectedFunction, setSelectedFunction] = useState('setValue');
    const [txStatus, setTxStatus] = useState(null);
    const [loading, setLoading] = useState(false);
    const [readOutput, setReadOutput] = useState(null);
    const [txHistory, setTxHistory] = useState([]);

    const functions = [
        { name: 'setValue', description: 'Set a new value' },
        { name: 'increment', description: 'Increment the value' },
    ];

    useEffect(() => {
        if (isConnected) {
            readContractData();
        }
    }, [isConnected, provider, signer]);

    const readContractData = async () => {
        if (!provider || !CONTRACT_ADDRESS || CONTRACT_ADDRESS === '0x0000000000000000000000000000000000000000') {
            setReadOutput({
                error: 'Please set CONTRACT_ADDRESS in web3.js',
                note: 'Deploy the SimpleStorage contract first',
            });
            return;
        }

        try {
            const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);

            const value = await contract.getValue();
            const balance = await contract.getBalance();

            setContractData({
                value: value.toString(),
                balance: ethers.formatEther(balance),
                address: CONTRACT_ADDRESS,
            });

            setReadOutput({
                value: value.toString(),
                balance: `${ethers.formatEther(balance)} ETH`,
                timestamp: new Date().toISOString(),
            });
        } catch (err) {
            console.error('Read error:', err);
            setReadOutput({
                error: err.message,
                note: 'Make sure the contract address is correct',
            });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!signer || !isConnected) {
            alert('Please connect wallet first');
            return;
        }

        try {
            setLoading(true);
            setTxStatus({
                status: 'pending',
                message: 'Sending transaction...',
                hash: null,
            });

            const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);

            let tx;
            if (selectedFunction === 'setValue') {
                if (!inputValue) {
                    throw new Error('Please enter a value');
                }
                tx = await contract.setValue(ethers.parseUnits(inputValue, 0));
            } else if (selectedFunction === 'increment') {
                tx = await contract.increment();
            }

            setTxStatus({
                status: 'pending',
                message: 'Waiting for confirmation...',
                hash: tx.hash,
            });

            const receipt = await tx.wait(1);

            if (receipt.status === 1) {
                setTxStatus({
                    status: 'success',
                    message: 'Transaction successful!',
                    hash: tx.hash,
                });

                // Add to history
                setTxHistory((prev) => [
                    {
                        hash: tx.hash,
                        status: 'success',
                        function: selectedFunction,
                        timestamp: new Date().toLocaleString(),
                    },
                    ...prev,
                ]);

                // Clear form
                setInputValue('');

                // Refresh contract data
                setTimeout(() => readContractData(), 1000);
            } else {
                throw new Error('Transaction failed');
            }
        } catch (err) {
            console.error('Transaction error:', err);
            setTxStatus({
                status: 'error',
                message: `Error: ${err.message}`,
                hash: null,
            });

            setTxHistory((prev) => [
                {
                    hash: 'N/A',
                    status: 'error',
                    function: selectedFunction,
                    timestamp: new Date().toLocaleString(),
                    error: err.message,
                },
                ...prev,
            ]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="contract-interaction">
            {/* Contract Data Section */}
            <section className="section">
                <h2>📊 Contract Data</h2>
                {contractData ? (
                    <div className="contract-info">
                        <div className="info-item">
                            <label>Contract Address:</label>
                            <input type="text" value={contractData.address} readOnly />
                        </div>
                        <div className="info-item">
                            <label>Current Value:</label>
                            <input type="text" value={contractData.value} readOnly />
                        </div>
                        <div className="info-item">
                            <label>Contract Balance:</label>
                            <input type="text" value={contractData.balance} readOnly />
                        </div>
                        <button
                            className="btn btn-primary"
                            onClick={readContractData}
                            disabled={loading}
                        >
                            Refresh Data
                        </button>
                    </div>
                ) : (
                    <div className="placeholder">
                        Loading contract data...
                    </div>
                )}

                {readOutput && (
                    <div className="output">
                        <h3>Contract Data Output:</h3>
                        <pre>{JSON.stringify(readOutput, null, 2)}</pre>
                    </div>
                )}
            </section>

            {/* Interaction Section */}
            <section className="section">
                <h2>⚙️ Interact with Contract</h2>
                <form onSubmit={handleSubmit} className="form-group">
                    <div className="form-item">
                        <label htmlFor="functionSelect">Select Function:</label>
                        <select
                            id="functionSelect"
                            value={selectedFunction}
                            onChange={(e) => setSelectedFunction(e.target.value)}
                        >
                            {functions.map((fn) => (
                                <option key={fn.name} value={fn.name}>
                                    {fn.name} - {fn.description}
                                </option>
                            ))}
                        </select>
                    </div>

                    {selectedFunction === 'setValue' && (
                        <div className="form-item">
                            <label htmlFor="inputValue">Value to Set:</label>
                            <input
                                id="inputValue"
                                type="number"
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                placeholder="Enter numeric value"
                                disabled={loading}
                            />
                        </div>
                    )}

                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={loading || !isConnected}
                    >
                        {loading ? 'Processing...' : 'Send Transaction'}
                    </button>
                </form>

                {/* Transaction Status */}
                {txStatus && (
                    <div className={`tx-status status-${txStatus.status}`}>
                        <h3>Transaction Status</h3>
                        <div className={`status-badge status-${txStatus.status}`}>
                            {txStatus.status.toUpperCase()}
                        </div>
                        <p>{txStatus.message}</p>
                        {txStatus.hash && (
                            <p className="tx-hash">
                                Hash: <code>{txStatus.hash}</code>
                            </p>
                        )}
                    </div>
                )}
            </section>

            {/* Transaction History */}
            {txHistory.length > 0 && (
                <section className="section">
                    <h2>📜 Transaction History</h2>
                    <div className="tx-history">
                        {txHistory.map((tx, index) => (
                            <div key={index} className={`tx-item status-${tx.status}`}>
                                <div>
                                    <strong>{tx.function}</strong>
                                    <p className="tx-hash">{tx.hash !== 'N/A' ? tx.hash : 'Failed'}</p>
                                    <small>{tx.timestamp}</small>
                                </div>
                                <div className={`status-badge status-${tx.status}`}>
                                    {tx.status.toUpperCase()}
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            )}
        </div>
    );
};
