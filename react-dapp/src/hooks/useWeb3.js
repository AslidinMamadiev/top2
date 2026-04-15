import { useState, useCallback, useEffect } from 'react';
import { connectMetaMask, connectWalletConnect, getNetworkInfo, NETWORKS } from '../utils/web3';

export const useWeb3 = () => {
    const [provider, setProvider] = useState(null);
    const [signer, setSigner] = useState(null);
    const [account, setAccount] = useState(null);
    const [network, setNetwork] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Check if previously connected
    useEffect(() => {
        const checkConnection = async () => {
            if (window.ethereum) {
                try {
                    const accounts = await window.ethereum.request({ method: 'eth_accounts' });
                    if (accounts.length > 0) {
                        // Auto-connect if previously connected
                        const result = await connectMetaMask();
                        setProvider(result.provider);
                        setSigner(result.signer);
                        setAccount(result.account);

                        const net = await getNetworkInfo(result.provider);
                        setNetwork(net);
                    }
                } catch (err) {
                    console.error('Auto-connect error:', err);
                }
            }
        };

        checkConnection();
    }, []);

    const connect = useCallback(async (walletType) => {
        try {
            setLoading(true);
            setError(null);

            let result;
            if (walletType === 'metamask') {
                result = await connectMetaMask();
            } else if (walletType === 'walletConnect') {
                result = await connectWalletConnect();
            }

            setProvider(result.provider);
            setSigner(result.signer);
            setAccount(result.account);

            const net = await getNetworkInfo(result.provider);
            setNetwork(net);

            setLoading(false);
            return result;
        } catch (err) {
            const errorMsg = err.message || 'Connection failed';
            setError(errorMsg);
            setLoading(false);
            throw err;
        }
    }, []);

    const disconnect = useCallback(() => {
        setProvider(null);
        setSigner(null);
        setAccount(null);
        setNetwork(null);
        setError(null);
    }, []);

    const switchNetwork = useCallback(
        async (networkKey) => {
            if (!window.ethereum) {
                setError('MetaMask not found');
                return;
            }

            try {
                const networkConfig = NETWORKS[networkKey];
                await window.ethereum.request({
                    method: 'wallet_switchEthereumChain',
                    params: [{ chainId: networkConfig.chainId }],
                });

                const net = await getNetworkInfo(provider);
                setNetwork(net);
            } catch (err) {
                if (err.code === 4902) {
                    // Network doesn't exist, try to add it
                    try {
                        const networkConfig = NETWORKS[networkKey];
                        await window.ethereum.request({
                            method: 'wallet_addEthereumChain',
                            params: [
                                {
                                    chainId: networkConfig.chainId,
                                    chainName: networkConfig.name,
                                    rpcUrls: [networkConfig.rpcUrl],
                                    blockExplorerUrls: [networkConfig.explorerUrl],
                                },
                            ],
                        });
                    } catch (addErr) {
                        setError('Failed to add network');
                    }
                } else {
                    setError(err.message);
                }
            }
        },
        [provider]
    );

    return {
        provider,
        signer,
        account,
        network,
        loading,
        error,
        connect,
        disconnect,
        switchNetwork,
        isConnected: !!account,
    };
};
