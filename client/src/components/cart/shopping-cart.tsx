import { useState } from 'react';
import { useCart } from '@/hooks/use-cart';
import { formatCurrency } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Loader2, ShoppingCart, Trash2, X } from 'lucide-react';
import { AspectRatio } from '@/components/ui/aspect-ratio';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useAuth } from '@/hooks/use-auth';
import { useLocation } from 'wouter';

export function CartButton() {
  const { totalItems } = useCart();
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          size="icon"
          variant="outline"
          className="relative"
          aria-label="Open shopping cart"
        >
          <ShoppingCart className="h-5 w-5" />
          {totalItems > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-2 -right-2 px-1.5 py-0.5 min-w-[20px] text-xs font-bold flex items-center justify-center"
            >
              {totalItems}
            </Badge>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-md flex flex-col">
        <ShoppingCartContent setOpen={setOpen} />
      </SheetContent>
    </Sheet>
  );
}

function ShoppingCartContent({ setOpen }: { setOpen: (open: boolean) => void }) {
  const { items, removeFromCart, clearCart, totalPrice, checkout, isCheckingOut } = useCart();
  const { user } = useAuth();
  const [, navigate] = useLocation();

  const handleCheckout = async () => {
    if (!user) {
      setOpen(false);
      navigate('/auth?redirect=checkout');
      return;
    }

    const result = await checkout();
    if (result.success && result.checkoutUrl) {
      window.location.href = result.checkoutUrl;
    }
  };

  return (
    <>
      <SheetHeader>
        <SheetTitle>Shopping Cart</SheetTitle>
        <SheetDescription>
          {items.length === 0
            ? 'Your cart is empty'
            : `You have ${items.length} item${items.length !== 1 ? 's' : ''} in your cart`}
        </SheetDescription>
      </SheetHeader>
      
      <div className="flex-grow overflow-y-auto py-4">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full">
            <ShoppingCart className="h-16 w-16 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">Your cart is empty</p>
            <Button 
              variant="outline" 
              className="mt-4"
              onClick={() => {
                setOpen(false);
                navigate('/marketplace');
              }}
            >
              Browse marketplace
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <Card key={item.model.id} className="overflow-hidden">
                <div className="flex">
                  <div className="w-1/3">
                    <AspectRatio ratio={1}>
                      <img
                        src={item.model.previewImageUrl || '/placeholder-model.png'}
                        alt={item.model.title}
                        className="object-cover w-full h-full"
                      />
                    </AspectRatio>
                  </div>
                  <div className="w-2/3 flex flex-col">
                    <CardHeader className="p-3 pb-1">
                      <CardTitle className="text-base line-clamp-1">{item.model.title}</CardTitle>
                      <CardDescription className="text-xs line-clamp-1">
                        By Creator #{item.model.userId}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="p-3 pt-1 pb-1 flex-grow">
                      <div className="flex justify-between items-center">
                        <span className="font-medium">
                          {formatCurrency(item.model.price)}
                        </span>
                        <div className="flex items-center">
                          <span className="text-sm mx-2">x{item.quantity}</span>
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter className="p-3 pt-1 flex justify-end">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 px-2"
                        onClick={() => removeFromCart(item.model.id)}
                      >
                        <X className="h-4 w-4 mr-1" />
                        Remove
                      </Button>
                    </CardFooter>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {items.length > 0 && (
        <>
          <Separator />
          
          <div className="py-4 space-y-3">
            <div className="flex justify-between">
              <span className="font-medium">Subtotal</span>
              <span>{formatCurrency(totalPrice)}</span>
            </div>
            <div className="flex justify-between text-muted-foreground text-sm">
              <span>Platform fee</span>
              <span>Included</span>
            </div>
            <div className="flex justify-between font-bold">
              <span>Total</span>
              <span>{formatCurrency(totalPrice)}</span>
            </div>
          </div>
          
          <SheetFooter className="flex-col space-y-2 sm:space-y-0">
            <Button 
              className="w-full" 
              onClick={handleCheckout}
              disabled={isCheckingOut}
            >
              {isCheckingOut ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                'Checkout'
              )}
            </Button>
            <Button
              variant="outline"
              className="w-full"
              onClick={clearCart}
              disabled={isCheckingOut}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Clear cart
            </Button>
          </SheetFooter>
        </>
      )}
    </>
  );
}