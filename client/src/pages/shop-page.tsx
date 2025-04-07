import { useQuery } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ModelCard } from "@/components/model-card";
import { Shop, Model, User } from "@shared/schema";
import { UserPlus, UserCheck, Mail, MessageSquare, HeartHandshake } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function ShopPage() {
  const [, params] = useRoute("/shops/:id");
  const { user } = useAuth();
  const { toast } = useToast();
  const [isFollowing, setIsFollowing] = useState(false);
  const shopId = params?.id ? parseInt(params.id) : null;
  
  // Fetch shop data
  const { 
    data: shop, 
    isLoading: isLoadingShop, 
    error: shopError 
  } = useQuery<Shop>({
    queryKey: [`/api/shops/${shopId}`],
    enabled: !!shopId,
  });
  
  // Fetch shop owner data (would come from a real endpoint)
  const { 
    data: shopOwner, 
    isLoading: isLoadingOwner 
  } = useQuery<Omit<User, "password">>({
    queryKey: [`/api/users/${shop?.userId}`],
    enabled: !!shop?.userId,
  });
  
  // Fetch shop models (would come from a real endpoint)
  const { 
    data: shopModels, 
    isLoading: isLoadingModels 
  } = useQuery<Model[]>({
    queryKey: [`/api/users/${shop?.userId}/models`],
    enabled: !!shop?.userId,
  });
  
  const handleFollowToggle = async () => {
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please sign in to follow shops",
        variant: "destructive",
      });
      return;
    }
    
    try {
      if (isFollowing) {
        await apiRequest("DELETE", `/api/follows/${shopId}`);
        setIsFollowing(false);
        toast({
          title: "Success",
          description: `You are no longer following ${shop?.name}`,
        });
      } else {
        await apiRequest("POST", "/api/follows", { shopId });
        setIsFollowing(true);
        toast({
          title: "Success",
          description: `You are now following ${shop?.name}`,
        });
      }
      // Invalidate the shop query to refresh follower count
      queryClient.invalidateQueries({ queryKey: [`/api/shops/${shopId}`] });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update follow status",
        variant: "destructive",
      });
    }
  };
  
  if (!shopId) return null;
  
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow">
        {/* Shop banner */}
        <div className="h-48 md:h-64 bg-gradient-to-r from-blue-100 to-indigo-100 relative">
          {shop?.bannerImageUrl && (
            <img 
              src={shop.bannerImageUrl} 
              alt={`${shop.name} banner`} 
              className="w-full h-full object-cover"
            />
          )}
        </div>
        
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          {isLoadingShop ? (
            <div className="max-w-5xl mx-auto -mt-16 relative z-10">
              <div className="bg-white rounded-lg shadow-lg p-6">
                <div className="flex flex-col md:flex-row">
                  <Skeleton className="h-32 w-32 rounded-full -mt-24 mx-auto md:mx-0 border-8 border-white" />
                  <div className="md:ml-8 mt-6 md:mt-0 text-center md:text-left flex-1">
                    <Skeleton className="h-8 w-56 mx-auto md:mx-0 mb-2" />
                    <Skeleton className="h-5 w-40 mx-auto md:mx-0 mb-4" />
                    <Skeleton className="h-4 w-full mb-2" />
                    <Skeleton className="h-4 w-3/4" />
                  </div>
                  <div className="mt-6 md:mt-0 flex justify-center md:justify-end">
                    <Skeleton className="h-10 w-32" />
                  </div>
                </div>
              </div>
            </div>
          ) : shopError ? (
            <div className="max-w-5xl mx-auto mt-8 text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Shop not found</h2>
              <p className="text-gray-600 mb-6">The shop you're looking for doesn't exist or has been removed.</p>
              <Button variant="outline" onClick={() => window.history.back()}>
                Go Back
              </Button>
            </div>
          ) : shop ? (
            <>
              {/* Shop profile card */}
              <div className="max-w-5xl mx-auto -mt-16 relative z-10">
                <Card className="shadow-lg">
                  <CardContent className="p-6">
                    <div className="flex flex-col md:flex-row">
                      <Avatar className="h-32 w-32 border-8 border-white -mt-24 mx-auto md:mx-0">
                        <AvatarImage src="" alt={shop.name} />
                        <AvatarFallback>{shop.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <div className="md:ml-8 mt-6 md:mt-0 text-center md:text-left flex-1">
                        <h1 className="text-3xl font-bold text-gray-900">{shop.name}</h1>
                        <div className="flex flex-wrap gap-2 justify-center md:justify-start mt-2 mb-4">
                          <Badge variant="secondary">3D Models</Badge>
                          <Badge variant="outline">{shop.followersCount} followers</Badge>
                        </div>
                        <p className="text-gray-600">
                          {shop.description || "No description available."}
                        </p>
                      </div>
                      <div className="mt-6 md:mt-0 flex justify-center md:justify-end">
                        <Button 
                          variant={isFollowing ? "default" : "outline"}
                          onClick={handleFollowToggle}
                          className={isFollowing ? "bg-primary text-white" : "border-primary text-primary hover:bg-primary hover:text-white"}
                        >
                          {isFollowing ? (
                            <>
                              <UserCheck className="mr-2 h-4 w-4" />
                              Following
                            </>
                          ) : (
                            <>
                              <UserPlus className="mr-2 h-4 w-4" />
                              Follow
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                    
                    {/* Shop owner info & contact options */}
                    <div className="mt-8 flex flex-col sm:flex-row items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center mb-4 sm:mb-0">
                        <Avatar className="h-10 w-10 mr-4">
                          <AvatarImage src={shopOwner?.avatarUrl || ""} alt={shopOwner?.username} />
                          <AvatarFallback>{shopOwner?.username?.substring(0, 2).toUpperCase() || "?"}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm text-gray-600">Shop owner</p>
                          <p className="text-gray-900 font-medium">{shopOwner?.username || "Loading..."}</p>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm">
                          <Mail className="h-4 w-4 mr-2" />
                          Contact
                        </Button>
                        <Button variant="outline" size="sm">
                          <MessageSquare className="h-4 w-4 mr-2" />
                          Message
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
              
              {/* Subscription tiers section */}
              <div className="max-w-5xl mx-auto mt-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Subscription Tiers</h2>
                
                {shop.subscriptionTiers ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* This would render actual subscription tiers from the shop data */}
                    <Card>
                      <CardContent className="p-6">
                        <h3 className="text-xl font-bold text-gray-900 mb-2">Starter</h3>
                        <p className="text-3xl font-bold text-primary mb-4">$5<span className="text-gray-600 text-base font-normal">/month</span></p>
                        <ul className="space-y-2 mb-6">
                          <li className="flex items-center">
                            <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                            </svg>
                            Access to basic models
                          </li>
                          <li className="flex items-center">
                            <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                            </svg>
                            Monthly downloads: 5
                          </li>
                        </ul>
                        <Button className="w-full">Subscribe</Button>
                      </CardContent>
                    </Card>
                    
                    <Card className="border-primary">
                      <div className="bg-primary text-white text-center py-2 text-sm font-medium">
                        Most Popular
                      </div>
                      <CardContent className="p-6">
                        <h3 className="text-xl font-bold text-gray-900 mb-2">Professional</h3>
                        <p className="text-3xl font-bold text-primary mb-4">$15<span className="text-gray-600 text-base font-normal">/month</span></p>
                        <ul className="space-y-2 mb-6">
                          <li className="flex items-center">
                            <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                            </svg>
                            Access to all models
                          </li>
                          <li className="flex items-center">
                            <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                            </svg>
                            Monthly downloads: 15
                          </li>
                          <li className="flex items-center">
                            <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                            </svg>
                            Priority support
                          </li>
                        </ul>
                        <Button className="w-full">Subscribe</Button>
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardContent className="p-6">
                        <h3 className="text-xl font-bold text-gray-900 mb-2">Enterprise</h3>
                        <p className="text-3xl font-bold text-primary mb-4">$29<span className="text-gray-600 text-base font-normal">/month</span></p>
                        <ul className="space-y-2 mb-6">
                          <li className="flex items-center">
                            <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                            </svg>
                            Unlimited access
                          </li>
                          <li className="flex items-center">
                            <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                            </svg>
                            Unlimited downloads
                          </li>
                          <li className="flex items-center">
                            <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                            </svg>
                            Commercial license
                          </li>
                          <li className="flex items-center">
                            <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                            </svg>
                            Custom requests
                          </li>
                        </ul>
                        <Button className="w-full">Subscribe</Button>
                      </CardContent>
                    </Card>
                  </div>
                ) : (
                  <div className="text-center py-12 bg-gray-50 rounded-lg">
                    <HeartHandshake className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-4 text-lg font-medium text-gray-900">No subscription tiers</h3>
                    <p className="mt-2 text-sm text-gray-600">
                      This creator hasn't set up subscription tiers yet.
                    </p>
                  </div>
                )}
              </div>
              
              {/* Models section */}
              <div className="max-w-5xl mx-auto mt-12 mb-16">
                <Tabs defaultValue="models">
                  <TabsList className="mb-8">
                    <TabsTrigger value="models">Models</TabsTrigger>
                    <TabsTrigger value="about">About</TabsTrigger>
                    <TabsTrigger value="reviews">Reviews</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="models">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">Available Models</h2>
                    
                    {isLoadingModels ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {Array(4).fill(0).map((_, i) => (
                          <div key={i} className="bg-white rounded-lg shadow-md overflow-hidden">
                            <Skeleton className="h-48 w-full" />
                            <div className="p-4">
                              <div className="flex justify-between">
                                <Skeleton className="h-5 w-1/2" />
                                <Skeleton className="h-5 w-1/4" />
                              </div>
                              <div className="flex items-center mt-2">
                                <Skeleton className="h-6 w-6 rounded-full mr-2" />
                                <Skeleton className="h-4 w-1/3" />
                              </div>
                              <div className="flex justify-between items-center mt-4">
                                <Skeleton className="h-4 w-1/4" />
                                <Skeleton className="h-4 w-1/4" />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : shopModels && shopModels.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {shopModels.map(model => (
                          <ModelCard key={model.id} model={model} />
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12 bg-gray-50 rounded-lg">
                        <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                        </svg>
                        <h3 className="mt-4 text-lg font-medium text-gray-900">No models yet</h3>
                        <p className="mt-2 text-sm text-gray-600">
                          This creator hasn't uploaded any models yet.
                        </p>
                      </div>
                    )}
                  </TabsContent>
                  
                  <TabsContent value="about">
                    <div className="bg-white rounded-lg shadow p-6">
                      <h2 className="text-2xl font-bold text-gray-900 mb-4">About the Shop</h2>
                      <p className="text-gray-600 mb-6">
                        {shop.description || "No details available about this shop."}
                      </p>
                      {shopOwner && (
                        <div className="mt-8">
                          <h3 className="text-xl font-bold text-gray-900 mb-4">About the Creator</h3>
                          <div className="flex items-start">
                            <Avatar className="h-16 w-16 mr-4">
                              <AvatarImage src={shopOwner.avatarUrl || ""} alt={shopOwner.username} />
                              <AvatarFallback>{shopOwner.username.substring(0, 2).toUpperCase()}</AvatarFallback>
                            </Avatar>
                            <div>
                              <h4 className="text-lg font-medium text-gray-900">{shopOwner.username}</h4>
                              <p className="text-gray-600 mt-2">
                                {shopOwner.bio || "This creator hasn't added a bio yet."}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="reviews">
                    <div className="bg-white rounded-lg shadow p-6">
                      <h2 className="text-2xl font-bold text-gray-900 mb-4">Customer Reviews</h2>
                      <div className="text-center py-8">
                        <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                        </svg>
                        <h3 className="mt-4 text-lg font-medium text-gray-900">No reviews yet</h3>
                        <p className="mt-2 text-sm text-gray-600">
                          Be the first to review this shop's models.
                        </p>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </div>
            </>
          ) : null}
        </div>
      </main>
      <Footer />
    </div>
  );
}
