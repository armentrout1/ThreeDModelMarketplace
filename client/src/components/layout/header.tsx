import React from 'react';
import { Link, useLocation } from 'wouter';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Search, Menu, User, Bell } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { CartButton } from '@/components/cart/shopping-cart';
import { WalletConnectButton, WalletStatusIndicator } from '@/components/nft/wallet-connect';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from '@/components/ui/sheet';

const Header: React.FC = () => {
  const [location] = useLocation();
  const { user, logoutMutation } = useAuth();

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        {/* Logo & Mobile menu */}
        <div className="flex items-center">
          {/* Mobile menu */}
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden mr-2">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[250px] sm:w-[300px]">
              <div className="flex flex-col gap-6 py-6">
                <Link href="/" className="text-xl font-bold">
                  3D Model Hub
                </Link>
                <nav className="flex flex-col space-y-4">
                  <Link href="/" className={cn(
                    "px-3 py-2 text-sm font-medium",
                    location === "/" 
                      ? "text-primary" 
                      : "text-gray-600 hover:text-primary"
                  )}>
                    Home
                  </Link>
                  <Link href="/marketplace" className={cn(
                    "px-3 py-2 text-sm font-medium",
                    location === "/marketplace" 
                      ? "text-primary" 
                      : "text-gray-600 hover:text-primary"
                  )}>
                    Marketplace
                  </Link>
                  <Link href="/explore" className={cn(
                    "px-3 py-2 text-sm font-medium",
                    location === "/explore" 
                      ? "text-primary" 
                      : "text-gray-600 hover:text-primary"
                  )}>
                    Explore
                  </Link>
                  <Link href="/shops" className={cn(
                    "px-3 py-2 text-sm font-medium",
                    location === "/shops" 
                      ? "text-primary" 
                      : "text-gray-600 hover:text-primary"
                  )}>
                    Shops
                  </Link>
                </nav>
              </div>
            </SheetContent>
          </Sheet>
          
          {/* Logo */}
          <Link href="/" className="text-xl font-bold mr-6">
            3D Model Hub
          </Link>
          
          {/* Desktop navigation */}
          <nav className="hidden md:flex items-center space-x-4">
            <Link href="/" className={cn(
              "px-3 py-2 text-sm font-medium",
              location === "/" 
                ? "text-primary" 
                : "text-gray-600 hover:text-primary"
            )}>
              Home
            </Link>
            <Link href="/marketplace" className={cn(
              "px-3 py-2 text-sm font-medium",
              location === "/marketplace" 
                ? "text-primary" 
                : "text-gray-600 hover:text-primary"
            )}>
              Marketplace
            </Link>
            <Link href="/explore" className={cn(
              "px-3 py-2 text-sm font-medium",
              location === "/explore" 
                ? "text-primary" 
                : "text-gray-600 hover:text-primary"
            )}>
              Explore
            </Link>
            <Link href="/shops" className={cn(
              "px-3 py-2 text-sm font-medium",
              location === "/shops" 
                ? "text-primary" 
                : "text-gray-600 hover:text-primary"
            )}>
              Shops
            </Link>
          </nav>
        </div>
        
        {/* Search, cart, notifications, and profile */}
        <div className="flex items-center space-x-2">
          {/* Search button */}
          <Button variant="ghost" size="icon" className="text-gray-600 hover:text-primary">
            <Search className="h-5 w-5" />
            <span className="sr-only">Search</span>
          </Button>
          
          {/* Cart button */}
          <CartButton />
          
          {/* Removed wallet connect button temporarily */}
          
          {/* Desktop auth buttons */}
          {!user ? (
            <div className="hidden md:flex items-center">
              <Link href="/auth" className="text-gray-600 hover:text-primary px-3 py-2 text-sm font-medium">
                Sign In
              </Link>
              <Button size="sm" className="ml-2" asChild>
                <Link href="/auth">
                  Sign Up
                </Link>
              </Button>
            </div>
          ) : (
            <>
              {/* Notifications */}
              <Button variant="ghost" size="icon" className="text-gray-600 hover:text-primary">
                <Bell className="h-5 w-5" />
                <span className="sr-only">Notifications</span>
              </Button>
              
              {/* User menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="rounded-full">
                    {user.avatarUrl ? (
                      <img
                        src={user.avatarUrl}
                        alt={user.username}
                        className="h-8 w-8 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
                        <User className="h-4 w-4" />
                      </div>
                    )}
                    <span className="sr-only">User menu</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <div className="flex items-center justify-start gap-2 p-2">
                    <div className="flex flex-col space-y-1 leading-none">
                      <p className="font-medium">{user.username}</p>
                      {user.email && (
                        <p className="text-xs text-muted-foreground">{user.email}</p>
                      )}
                    </div>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard" className="w-full cursor-pointer">
                      Dashboard
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/upload" className="w-full cursor-pointer">
                      Upload
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/profile" className="w-full cursor-pointer">
                      Profile
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/settings" className="w-full cursor-pointer">
                      Settings
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    className="cursor-pointer"
                    onClick={handleLogout}
                  >
                    Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          )}
          
          {/* Mobile sign in button */}
          {!user && (
            <div className="md:hidden">
              <Button size="sm" asChild>
                <Link href="/auth">
                  Sign In
                </Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;