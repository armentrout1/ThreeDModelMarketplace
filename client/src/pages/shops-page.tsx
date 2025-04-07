import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, UserPlus } from "lucide-react";
import { Shop } from "@shared/schema";

export default function ShopsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  
  const { data: shops, isLoading, error } = useQuery<Shop[]>({
    queryKey: ["/api/shops"],
  });
  
  // Filter shops based on search term
  const filteredShops = shops?.filter(shop => 
    shop.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (shop.description && shop.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );
  
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow bg-gray-50 py-12">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-10">
              <h1 className="text-3xl font-bold text-gray-900 mb-4">Creator Shops</h1>
              <p className="text-gray-600 max-w-2xl mx-auto">
                Discover talented creators and their 3D model collections. Follow their shops to stay updated on new releases.
              </p>
            </div>
            
            {/* Search Bar */}
            <div className="relative max-w-md mx-auto mb-12">
              <Input
                type="text"
                placeholder="Search by shop name or description..."
                className="pl-10 py-6"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-500" />
              </div>
            </div>
            
            {/* Shops Grid */}
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[1, 2, 3, 4].map((_, index) => (
                  <Card key={index} className="overflow-hidden">
                    <Skeleton className="h-32 w-full" />
                    <CardContent className="p-6">
                      <div className="flex items-center">
                        <Skeleton className="h-16 w-16 rounded-full" />
                        <div className="ml-4 flex-1">
                          <Skeleton className="h-5 w-1/2 mb-2" />
                          <Skeleton className="h-4 w-3/4" />
                        </div>
                      </div>
                      <Skeleton className="h-4 w-full mt-4" />
                      <Skeleton className="h-4 w-5/6 mt-2" />
                      <div className="flex justify-between items-center mt-6">
                        <Skeleton className="h-4 w-20" />
                        <Skeleton className="h-9 w-24" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : error ? (
              <div className="text-center py-10">
                <p className="text-red-500 mb-4">Failed to load shops.</p>
                <Button variant="outline" onClick={() => window.location.reload()}>
                  Try again
                </Button>
              </div>
            ) : filteredShops && filteredShops.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredShops.map(shop => (
                  <Link key={shop.id} href={`/shops/${shop.id}`}>
                    <Card className="overflow-hidden hover:shadow-md transition-shadow cursor-pointer">
                      <div className="h-32 bg-gradient-to-r from-blue-100 to-indigo-100">
                        {shop.bannerImageUrl && (
                          <img 
                            src={shop.bannerImageUrl} 
                            alt={`${shop.name} banner`} 
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                      <CardContent className="p-6">
                        <div className="flex items-center">
                          <Avatar className="h-16 w-16 border-4 border-white -mt-12">
                            <AvatarImage src="" alt={shop.name} />
                            <AvatarFallback>{shop.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                          </Avatar>
                          <div className="ml-4">
                            <h3 className="text-xl font-bold text-gray-900">{shop.name}</h3>
                            <p className="text-sm text-gray-600">Creator Shop</p>
                          </div>
                        </div>
                        <p className="text-gray-600 mt-4 line-clamp-2">
                          {shop.description || "No description available."}
                        </p>
                        <div className="flex justify-between items-center mt-6">
                          <span className="text-sm text-gray-600">
                            {shop.followersCount} {shop.followersCount === 1 ? 'follower' : 'followers'}
                          </span>
                          <Button variant="outline" size="sm">
                            <UserPlus className="h-4 w-4 mr-2" />
                            Follow
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-white rounded-lg shadow">
                <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  <Search className="h-12 w-12 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No shops found</h3>
                <p className="text-gray-600">
                  {searchTerm 
                    ? `No shops matching "${searchTerm}"`
                    : "There are no shops available yet"}
                </p>
              </div>
            )}
            
            {/* Create your own shop CTA */}
            <div className="mt-16 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-8 text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Start Your Own Creator Shop</h2>
              <p className="text-gray-600 mb-6 max-w-lg mx-auto">
                Share your 3D models with the world and build a community around your creations.
              </p>
              <Link href="/shops/create">
                <Button>Create Your Shop</Button>
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
