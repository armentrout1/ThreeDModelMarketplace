import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useWallet } from "@/hooks/use-wallet";
import { Loader2, Wallet, ChevronRight, LogOut, Check, AlertCircle } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";

export function WalletConnectButton() {
  const { address, isConnected, isConnecting, connectWallet, disconnectWallet, chainId } = useWallet();
  
  return (
    <Button 
      variant={isConnected ? "outline" : "default"} 
      size="sm" 
      className="ml-2"
      onClick={isConnected ? disconnectWallet : connectWallet}
      disabled={isConnecting}
    >
      {isConnecting ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Connecting...
        </>
      ) : isConnected ? (
        <>
          <Wallet className="mr-2 h-4 w-4" />
          {address?.substring(0, 6)}...{address?.substring(address.length - 4)}
        </>
      ) : (
        <>
          <Wallet className="mr-2 h-4 w-4" />
          Connect Wallet
        </>
      )}
    </Button>
  );
}

export function WalletStatusIndicator() {
  const { isConnected, chainId } = useWallet();
  
  if (!isConnected) return null;
  
  let networkName = "Unknown Network";
  let badgeVariant: "outline" | "secondary" | "destructive" = "outline";
  
  switch (chainId) {
    case 1:
      networkName = "Ethereum";
      badgeVariant = "secondary";
      break;
    case 137:
      networkName = "Polygon";
      badgeVariant = "secondary";
      break;
    case 80001:
      networkName = "Mumbai Testnet";
      badgeVariant = "secondary";
      break;
    default:
      networkName = "Unsupported Network";
      badgeVariant = "destructive";
  }
  
  return (
    <Badge variant={badgeVariant} className="ml-2">
      {networkName}
    </Badge>
  );
}

type WalletConnectCardProps = {
  title?: string;
  description?: string;
  onConnect?: () => void;
};

export function WalletConnectCard({ 
  title = "Connect Your Wallet", 
  description = "Connect your crypto wallet to mint and manage NFT models.",
  onConnect
}: WalletConnectCardProps) {
  const { address, isConnected, isConnecting, connectWallet, disconnectWallet, chainId } = useWallet();
  const [showDetails, setShowDetails] = useState(false);
  
  const handleConnect = async () => {
    await connectWallet();
    if (onConnect) onConnect();
  };
  
  let networkName = "Unknown Network";
  let networkSupported = false;
  
  switch (chainId) {
    case 1:
      networkName = "Ethereum Mainnet";
      networkSupported = true;
      break;
    case 137:
      networkName = "Polygon Mainnet";
      networkSupported = true;
      break;
    case 80001:
      networkName = "Polygon Mumbai Testnet";
      networkSupported = true;
      break;
  }
  
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="flex items-center">
          <Wallet className="mr-2 h-5 w-5" />
          {title}
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        {isConnected ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Wallet Address</span>
              <span className="font-mono text-sm">
                {address?.substring(0, 6)}...{address?.substring(address.length - 4)}
              </span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Network</span>
              <div className="flex items-center">
                {networkSupported ? (
                  <Check className="mr-1 h-4 w-4 text-green-500" />
                ) : (
                  <AlertCircle className="mr-1 h-4 w-4 text-red-500" />
                )}
                <span className={networkSupported ? "text-sm" : "text-sm text-red-500"}>
                  {networkName}
                </span>
              </div>
            </div>
            
            {!networkSupported && (
              <div className="rounded-md bg-red-50 p-3">
                <div className="flex">
                  <AlertCircle className="h-5 w-5 text-red-400" />
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-red-800">Unsupported Network</h3>
                    <div className="mt-1 text-sm text-red-700">
                      Please switch to Ethereum Mainnet, Polygon Mainnet, or Polygon Mumbai Testnet to use NFT features.
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            <Button 
              variant="outline" 
              className="w-full text-left flex justify-between items-center"
              onClick={() => setShowDetails(!showDetails)}
            >
              <span>Wallet Details</span>
              <ChevronRight className={`h-4 w-4 transition-transform ${showDetails ? 'rotate-90' : ''}`} />
            </Button>
            
            {showDetails && (
              <div className="rounded-md border p-3 mt-3">
                <div className="space-y-2">
                  <div>
                    <span className="text-xs font-medium">Full Address:</span>
                    <p className="font-mono text-xs break-all">{address}</p>
                  </div>
                  <div>
                    <span className="text-xs font-medium">Chain ID:</span>
                    <p className="font-mono text-xs">{chainId}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-6">
            <Wallet className="h-12 w-12 mb-4 text-muted-foreground" />
            <p className="text-center text-sm text-muted-foreground mb-4">
              Connect your wallet to access NFT features and manage your digital assets on the blockchain.
            </p>
          </div>
        )}
      </CardContent>
      <CardFooter>
        {isConnected ? (
          <Button 
            variant="outline" 
            className="w-full"
            onClick={disconnectWallet}
          >
            <LogOut className="mr-2 h-4 w-4" />
            Disconnect Wallet
          </Button>
        ) : (
          <Button 
            className="w-full" 
            onClick={handleConnect}
            disabled={isConnecting}
          >
            {isConnecting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Connecting...
              </>
            ) : (
              <>
                <Wallet className="mr-2 h-4 w-4" />
                Connect Wallet
              </>
            )}
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}