import { useState } from "react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Search, 
  Menu, 
  X, 
  User, 
  LogOut, 
  Upload, 
  LayoutDashboard,
  ShoppingBag
} from "lucide-react";

export function Header() {
  const [location] = useLocation();
  const { user, logoutMutation } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo and brand */}
          <div className="flex items-center">
            <Link href="/" className="flex-shrink-0 flex items-center">
              <svg className="h-8 w-8 text-primary" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 4a3 3 0 110 6 3 3 0 010-6zm0 10c-2.21 0-4-1.79-4-4 0-.5.1-.97.25-1.41A4.94 4.94 0 0112 11a4.94 4.94 0 013.75-1.41c.15.44.25.91.25 1.41 0 2.21-1.79 4-4 4z"/>
              </svg>
              <span className="ml-2 text-xl font-bold text-gray-900">3D Model Hub</span>
            </Link>
            
            {/* Desktop navigation */}
            <nav className="hidden md:ml-8 md:flex md:space-x-8">
              <Link href="/explore">
                <a className={cn(
                  "px-3 py-2 text-sm font-medium",
                  location === "/explore" 
                    ? "text-primary" 
                    : "text-gray-600 hover:text-primary"
                )}>
                  Explore
                </a>
              </Link>
              <Link href="/shops">
                <a className={cn(
                  "px-3 py-2 text-sm font-medium",
                  location === "/shops" 
                    ? "text-primary" 
                    : "text-gray-600 hover:text-primary"
                )}>
                  Shops
                </a>
              </Link>
              <Link href="/learn">
                <a className={cn(
                  "px-3 py-2 text-sm font-medium",
                  location === "/learn" 
                    ? "text-primary" 
                    : "text-gray-600 hover:text-primary"
                )}>
                  Learn
                </a>
              </Link>
              <Link href="/community">
                <a className={cn(
                  "px-3 py-2 text-sm font-medium",
                  location === "/community" 
                    ? "text-primary" 
                    : "text-gray-600 hover:text-primary"
                )}>
                  Community
                </a>
              </Link>
            </nav>
          </div>
          
          {/* Search, notifications, and profile */}
          <div className="flex items-center">
            {/* Search button */}
            <Button variant="ghost" size="icon" className="text-gray-600 hover:text-primary">
              <Search className="h-5 w-5" />
            </Button>
            
            {/* Desktop auth buttons */}
            {!user ? (
              <div className="hidden md:flex items-center ml-4">
                <Link href="/auth">
                  <a className="text-gray-600 hover:text-primary px-3 py-2 text-sm font-medium">
                    Sign In
                  </a>
                </Link>
                <Link href="/auth">
                  <Button size="sm" className="ml-4">Sign Up</Button>
                </Link>
              </div>
            ) : (
              <div className="hidden md:flex items-center ml-4">
                <Link href="/upload">
                  <Button variant="outline" size="sm" className="mr-4">
                    <Upload className="h-4 w-4 mr-2" />
                    Upload
                  </Button>
                </Link>
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="rounded-full h-8 w-8 p-0">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={user.avatarUrl || undefined} alt={user.username} />
                        <AvatarFallback>{user.username.substring(0, 2).toUpperCase()}</AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>My Account</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <Link href="/dashboard">
                      <DropdownMenuItem>
                        <LayoutDashboard className="mr-2 h-4 w-4" />
                        <span>Dashboard</span>
                      </DropdownMenuItem>
                    </Link>
                    <Link href={`/shops/${user.id}`}>
                      <DropdownMenuItem>
                        <ShoppingBag className="mr-2 h-4 w-4" />
                        <span>My Shop</span>
                      </DropdownMenuItem>
                    </Link>
                    <Link href="/profile">
                      <DropdownMenuItem>
                        <User className="mr-2 h-4 w-4" />
                        <span>Profile</span>
                      </DropdownMenuItem>
                    </Link>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout}>
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Log out</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            )}
            
            {/* Mobile menu button */}
            <Button 
              variant="ghost" 
              size="icon"
              className="md:hidden ml-2"
              onClick={toggleMobileMenu}
            >
              {mobileMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </Button>
          </div>
        </div>
      </div>
      
      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-200 py-2">
          <div className="container mx-auto px-4 space-y-1">
            <Link href="/explore">
              <a className="block px-3 py-2 rounded-md text-base font-medium text-gray-600 hover:text-primary">
                Explore
              </a>
            </Link>
            <Link href="/shops">
              <a className="block px-3 py-2 rounded-md text-base font-medium text-gray-600 hover:text-primary">
                Shops
              </a>
            </Link>
            <Link href="/learn">
              <a className="block px-3 py-2 rounded-md text-base font-medium text-gray-600 hover:text-primary">
                Learn
              </a>
            </Link>
            <Link href="/community">
              <a className="block px-3 py-2 rounded-md text-base font-medium text-gray-600 hover:text-primary">
                Community
              </a>
            </Link>
            
            {user ? (
              <>
                <div className="pt-4 pb-1 border-t border-gray-200">
                  <div className="flex items-center px-3">
                    <div className="flex-shrink-0">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={user.avatarUrl || undefined} alt={user.username} />
                        <AvatarFallback>{user.username.substring(0, 2).toUpperCase()}</AvatarFallback>
                      </Avatar>
                    </div>
                    <div className="ml-3">
                      <div className="text-base font-medium text-gray-800">{user.username}</div>
                      <div className="text-sm font-medium text-gray-500">{user.email}</div>
                    </div>
                  </div>
                  <div className="mt-3 space-y-1">
                    <Link href="/dashboard">
                      <a className="block px-3 py-2 rounded-md text-base font-medium text-gray-600 hover:text-primary">
                        Dashboard
                      </a>
                    </Link>
                    <Link href={`/shops/${user.id}`}>
                      <a className="block px-3 py-2 rounded-md text-base font-medium text-gray-600 hover:text-primary">
                        My Shop
                      </a>
                    </Link>
                    <Link href="/upload">
                      <a className="block px-3 py-2 rounded-md text-base font-medium text-gray-600 hover:text-primary">
                        Upload Model
                      </a>
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-gray-600 hover:text-primary"
                    >
                      Sign out
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="pt-4 pb-3 border-t border-gray-200">
                <div className="flex items-center px-3">
                  <Link href="/auth">
                    <a className="block w-full px-3 py-2 rounded-md text-base font-medium text-gray-600 hover:text-primary">
                      Sign In
                    </a>
                  </Link>
                  <Link href="/auth">
                    <a className="block w-full px-3 py-2 rounded-md text-base font-medium text-white bg-primary hover:bg-blue-600 text-center">
                      Sign Up
                    </a>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
