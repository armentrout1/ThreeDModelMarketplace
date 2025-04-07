import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

interface WalletConnectProps {
  isOpen: boolean;
  onWalletConnected: (address: string) => void;
  onClose: () => void;
}

// This is a mock implementation as we don't have actual blockchain integration yet
export function WalletConnect({ isOpen, onWalletConnected, onClose }: WalletConnectProps) {
  const [connecting, setConnecting] = useState(false);
  const [hasMetaMask, setHasMetaMask] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    // Check if MetaMask is installed
    const checkMetaMask = () => {
      // @ts-ignore - ethereum is injected by MetaMask
      const ethereum = window.ethereum;
      setHasMetaMask(!!ethereum && ethereum.isMetaMask);
    };

    checkMetaMask();
  }, []);

  const connectMetaMask = async () => {
    try {
      setConnecting(true);
      // @ts-ignore - ethereum is injected by MetaMask
      const ethereum = window.ethereum;
      
      if (!ethereum) {
        throw new Error('MetaMask not detected. Please install MetaMask extension.');
      }
      
      // Request account access
      const accounts = await ethereum.request({ method: 'eth_requestAccounts' });
      
      if (accounts && accounts.length > 0) {
        // Successfully connected
        const address = accounts[0];
        onWalletConnected(address);
        toast({
          title: 'Wallet Connected',
          description: `Connected to wallet ${address.substring(0, 6)}...${address.substring(address.length - 4)}`,
        });
      } else {
        throw new Error('No accounts found. Please create an account in MetaMask.');
      }
    } catch (error: any) {
      toast({
        title: 'Connection Failed',
        description: error.message || 'Failed to connect to wallet',
        variant: 'destructive',
      });
    } finally {
      setConnecting(false);
    }
  };

  const handleSimulateWallet = () => {
    setConnecting(true);
    // Simulate connection delay
    setTimeout(() => {
      // Generate a mock Ethereum address
      const mockAddress = '0x' + Array(40).fill(0).map(() => 
        Math.floor(Math.random() * 16).toString(16)
      ).join('');
      
      onWalletConnected(mockAddress);
      setConnecting(false);
      
      toast({
        title: 'Test Wallet Connected',
        description: `Connected to simulated wallet ${mockAddress.substring(0, 6)}...${mockAddress.substring(mockAddress.length - 4)}`,
      });
    }, 1500);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Connect Your Wallet</DialogTitle>
          <DialogDescription>
            Connect your cryptocurrency wallet to purchase, mint, or access NFT 3D models.
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          {hasMetaMask ? (
            <Button
              onClick={connectMetaMask}
              disabled={connecting}
              className="flex items-center justify-center gap-2"
            >
              {connecting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <img src="https://cdn.worldvectorlogo.com/logos/metamask.svg" className="h-5 w-5" alt="MetaMask" />
              )}
              Connect MetaMask
            </Button>
          ) : (
            <div className="text-center space-y-2">
              <p className="text-sm text-muted-foreground">
                MetaMask not detected. Please install MetaMask extension to connect your wallet.
              </p>
              <Button
                variant="outline"
                onClick={() => window.open('https://metamask.io/download.html', '_blank')}
              >
                Install MetaMask
              </Button>
            </div>
          )}
          
          <Button
            variant="outline"
            onClick={handleSimulateWallet}
            disabled={connecting}
          >
            {connecting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            Simulate Wallet Connection (Test)
          </Button>
        </div>
        
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}