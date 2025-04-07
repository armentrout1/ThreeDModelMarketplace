import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { ethers, BrowserProvider, JsonRpcSigner } from "ethers";
import Web3Modal from "web3modal";
// Import dynamically to avoid loading on server
import WalletConnectProvider from "@walletconnect/web3-provider";
import { useToast } from "@/hooks/use-toast";

type WalletContextType = {
  address: string | null;
  chainId: number | null;
  provider: BrowserProvider | null;
  signer: JsonRpcSigner | null;
  isConnecting: boolean;
  isConnected: boolean;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
  mintNFT: (metadata: NFTMetadata) => Promise<{ success: boolean; tokenId?: string; txHash?: string; error?: string }>;
};

type NFTMetadata = {
  name: string;
  description: string;
  image: string;
  fileUrl: string;
  fileHash: string;
  creator: string;
  licenseType: string;
};

const WalletContext = createContext<WalletContextType | null>(null);

// Smart contract ABI for ERC721 NFT minting
const NFT_CONTRACT_ABI = [
  "function mintToken(address to, string memory tokenURI) public returns (uint256)",
  "function tokenURI(uint256 tokenId) public view returns (string memory)",
  "function ownerOf(uint256 tokenId) public view returns (address)",
  "event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)"
];

// This would be your deployed contract address
// for now using a placeholder - would need to be replaced with the actual deployed contract address
const NFT_CONTRACT_ADDRESS_POLYGON = "0x0000000000000000000000000000000000000000";
const NFT_CONTRACT_ADDRESS_ETHEREUM = "0x0000000000000000000000000000000000000000";

export function WalletProvider({ children }: { children: ReactNode }) {
  const [address, setAddress] = useState<string | null>(null);
  const [chainId, setChainId] = useState<number | null>(null);
  const [provider, setProvider] = useState<BrowserProvider | null>(null);
  const [signer, setSigner] = useState<JsonRpcSigner | null>(null);
  const [web3Modal, setWeb3Modal] = useState<Web3Modal | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const providerOptions = {
      walletconnect: {
        package: WalletConnectProvider,
        options: {
          rpc: {
            1: "https://mainnet.infura.io/v3/9aa3d95b3bc440fa88ea12eaa4456161", // Ethereum Mainnet
            137: "https://polygon-rpc.com", // Polygon Mainnet
            80001: "https://rpc-mumbai.maticvigil.com" // Polygon Testnet (Mumbai)
          }
        }
      }
    };

    const newWeb3Modal = new Web3Modal({
      cacheProvider: true, // optional
      providerOptions, // required
      disableInjectedProvider: false, // optional. For MetaMask / Brave / Opera.
      theme: "dark"
    });

    setWeb3Modal(newWeb3Modal);

    // Auto-connect if the provider is cached
    if (newWeb3Modal.cachedProvider) {
      connectWallet();
    }
  }, []);

  const connectWallet = async () => {
    try {
      setIsConnecting(true);
      if (!web3Modal) {
        throw new Error("Web3Modal not initialized");
      }

      const instance = await web3Modal.connect();
      const ethersProvider = new BrowserProvider(instance);
      const userSigner = await ethersProvider.getSigner();
      const userAddress = await userSigner.getAddress();
      const network = await ethersProvider.getNetwork();

      setProvider(ethersProvider);
      setSigner(userSigner);
      setAddress(userAddress);
      setChainId(Number(network.chainId));

      // Setup event listeners for wallet events
      instance.on("accountsChanged", async (accounts: string[]) => {
        if (accounts.length > 0) {
          setAddress(accounts[0]);
          // Update signer on account change
          if (provider) {
            const newSigner = await provider.getSigner();
            setSigner(newSigner);
          }
        } else {
          disconnectWallet();
        }
      });

      instance.on("chainChanged", async (chainId: string) => {
        setChainId(parseInt(chainId, 16));
        // Refresh provider on chain change
        if (provider) {
          const newSigner = await provider.getSigner();
          setSigner(newSigner);
        }
      });

      instance.on("disconnect", () => {
        disconnectWallet();
      });

      toast({
        title: "Wallet Connected",
        description: `Connected to ${userAddress.substring(0, 6)}...${userAddress.substring(
          userAddress.length - 4
        )}`,
      });
    } catch (error) {
      console.error("Wallet connection error:", error);
      toast({
        title: "Connection Failed",
        description: "Could not connect to wallet. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnectWallet = () => {
    if (web3Modal) {
      web3Modal.clearCachedProvider();
    }
    setProvider(null);
    setSigner(null);
    setAddress(null);
    setChainId(null);
    toast({
      title: "Wallet Disconnected",
      description: "Your wallet has been disconnected.",
    });
  };

  const mintNFT = async (metadata: NFTMetadata) => {
    if (!signer || !provider) {
      toast({
        title: "Wallet Not Connected",
        description: "Please connect your wallet to mint an NFT.",
        variant: "destructive",
      });
      return { success: false, error: "Wallet not connected" };
    }

    try {
      // Determine which contract to use based on the current network
      let contractAddress = NFT_CONTRACT_ADDRESS_ETHEREUM;
      if (chainId === 137 || chainId === 80001) {
        // Polygon Mainnet or Mumbai Testnet
        contractAddress = NFT_CONTRACT_ADDRESS_POLYGON;
      }

      // Check if contract address is set
      if (contractAddress === "0x0000000000000000000000000000000000000000") {
        toast({
          title: "Contract Not Deployed",
          description: "NFT contract has not been deployed to this network yet.",
          variant: "destructive",
        });
        return { success: false, error: "Contract not deployed" };
      }

      // Create contract instance
      const nftContract = new ethers.Contract(
        contractAddress,
        NFT_CONTRACT_ABI,
        signer
      );

      // In a real-world scenario, we would first upload the metadata to IPFS
      // and get a tokenURI. For simplicity, we're using a mock URI
      const tokenURI = `ipfs://QmXt5EXeymF5tjoVn7Vc9iVQMZCJHGctg1NwVRYCHAnk3R/${metadata.name}`;
      
      // Call the mintToken function on the contract
      const transaction = await nftContract.mintToken(address, tokenURI);
      
      // Wait for transaction to be confirmed
      const receipt = await transaction.wait();
      
      // Get the token ID from the Transfer event
      const transferEvent = receipt.logs
        .filter((log: any) => {
          const topics = log.topics || [];
          // Filter for Transfer event (topic[0] is the event signature)
          return topics[0] === ethers.id(
            "Transfer(address,address,uint256)"
          );
        })[0];
      
      if (!transferEvent) {
        throw new Error("Transfer event not found in transaction receipt");
      }
      
      // Parse the event data
      const eventData = ethers.AbiCoder.defaultAbiCoder().decode(
        ["uint256"],
        ethers.dataSlice(transferEvent.data, 0)
      );
      
      const tokenId = eventData[0].toString();
      
      toast({
        title: "NFT Minted Successfully",
        description: `Your NFT with token ID ${tokenId} has been minted.`,
      });
      
      return { 
        success: true, 
        tokenId, 
        txHash: receipt.hash 
      };
    } catch (error: any) {
      console.error("NFT minting error:", error);
      toast({
        title: "Minting Failed",
        description: error.message || "Failed to mint NFT. Please try again.",
        variant: "destructive",
      });
      return { success: false, error: error.message };
    }
  };

  return (
    <WalletContext.Provider
      value={{
        address,
        chainId,
        provider,
        signer,
        isConnecting,
        isConnected: !!address,
        connectWallet,
        disconnectWallet,
        mintNFT,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error("useWallet must be used within a WalletProvider");
  }
  return context;
}