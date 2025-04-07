import { useState } from 'react';
import { Model } from '@shared/schema';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useAuth } from '@/hooks/use-auth';
import { Loader2 } from 'lucide-react';

interface LicenseAgreementProps {
  model: Model;
  isOpen: boolean;
  onClose: () => void;
  onPurchaseComplete: (purchaseId: number) => void;
}

export function LicenseAgreement({
  model,
  isOpen,
  onClose,
  onPurchaseComplete,
}: LicenseAgreementProps) {
  const [accepted, setAccepted] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();
  
  const { mutate: purchaseMutation, isPending } = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error('You must be logged in to purchase');
      
      const response = await apiRequest('POST', '/api/purchases', {
        modelId: model.id,
        licenseAccepted: accepted,
      });
      
      if (!response.ok) {
        const error = await response.text();
        throw new Error(error || 'Failed to process purchase');
      }
      
      return await response.json();
    },
    onSuccess: (data) => {
      toast({
        title: 'Purchase successful!',
        description: 'You can now download this model.',
      });
      onPurchaseComplete(data.id);
      onClose();
    },
    onError: (error: Error) => {
      toast({
        title: 'Purchase failed',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  // Get license information based on model's license type
  const getLicenseText = () => {
    if (model.licenseText) {
      return model.licenseText;
    }
    
    switch (model.licenseType) {
      case 'personal':
        return `
          ## Personal Use License

          This license grants you the right to:
          
          - Use the 3D model for personal, non-commercial purposes
          - Create a limited number of physical prints for personal use
          - Modify the model for personal use only
          
          You may NOT:
          
          - Sell or distribute the model or derivatives of it
          - Use the model for commercial purposes
          - Share or redistribute the model files
          - Claim ownership or authorship of the model
        `;
      case 'commercial':
        return `
          ## Commercial License

          This license grants you the right to:
          
          - Use the 3D model for both personal and commercial purposes
          - Create unlimited physical prints, including for sale
          - Modify the model for personal or commercial use
          - Include the model as part of a larger commercial product
          
          You may NOT:
          
          - Redistribute or resell the original digital model files
          - Claim ownership or authorship of the model
          - Use the model in a way that competes with the original creator
        `;
      case 'exclusive':
        return `
          ## Exclusive License

          This exclusive license transfers all rights to you:
          
          - Full ownership rights to the 3D model
          - Unlimited use for any purpose, personal or commercial
          - Rights to redistribute or resell the model
          - Right to claim the model as your own
          
          The original creator retains:
          
          - Attribution rights in their portfolio only
          - No further rights to use, sell, or distribute the model
        `;
      default:
        return 'Custom license agreement for this 3D model. Please review carefully before accepting.';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle>License Agreement</DialogTitle>
          <DialogDescription>
            Please review and accept the license terms for "{model.title}"
          </DialogDescription>
        </DialogHeader>
        
        <div className="overflow-y-auto my-4 p-4 border rounded-md max-h-[40vh] prose dark:prose-invert prose-sm">
          <div dangerouslySetInnerHTML={{ __html: getLicenseText().replace(/\n/g, '<br>') }} />
        </div>
        
        <div className="flex items-start space-x-2 my-4">
          <Checkbox 
            id="license-accept" 
            checked={accepted}
            onCheckedChange={(checked) => setAccepted(checked as boolean)}
          />
          <Label 
            htmlFor="license-accept" 
            className="text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
          >
            I have read and agree to the license terms for this 3D model
          </Label>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button 
            onClick={() => purchaseMutation()}
            disabled={!accepted || isPending}
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : (
              'Complete Purchase'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}