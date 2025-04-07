import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ModelCard } from "@/components/model-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { Model } from "@shared/schema";
import { BarChart4, Download, Heart, Users, Upload, ShoppingBag, Settings } from "lucide-react";

export default function DashboardPage() {
  const { user } = useAuth();
  
  // Fetch user's models
  const { 
    data: userModels, 
    isLoading: isLoadingModels,
    error: modelsError
  } = useQuery<Model[]>({
    queryKey: [`/api/users/${user?.id}/models`],
    enabled: !!user,
  });

  if (!user) return null;

  const stats = [
    { 
      title: "Total Models", 
      value: userModels?.length || 0, 
      icon: <ShoppingBag className="h-4 w-4" />,
      color: "text-blue-600" 
    },
    { 
      title: "Total Downloads", 
      value: userModels?.reduce((sum, model) => sum + model.downloadsCount, 0) || 0,
      icon: <Download className="h-4 w-4" />,
      color: "text-green-600" 
    },
    { 
      title: "Total Likes", 
      value: userModels?.reduce((sum, model) => sum + model.likesCount, 0) || 0,
      icon: <Heart className="h-4 w-4" />,
      color: "text-red-600" 
    },
    { 
      title: "Shop Followers", 
      value: "0", 
      icon: <Users className="h-4 w-4" />,
      color: "text-purple-600"
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow bg-gray-50 py-10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
              <p className="text-gray-600">Manage your 3D models and shop</p>
            </div>
            <div className="mt-4 sm:mt-0">
              <Link href="/upload">
                <Button>
                  <Upload className="mr-2 h-4 w-4" />
                  Upload New Model
                </Button>
              </Link>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {stats.map((stat, index) => (
              <Card key={index}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                      <h3 className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</h3>
                    </div>
                    <div className={`rounded-full p-2 ${stat.color} bg-opacity-10`}>
                      {stat.icon}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Main content */}
          <Tabs defaultValue="models">
            <TabsList className="mb-6">
              <TabsTrigger value="models">My Models</TabsTrigger>
              <TabsTrigger value="shop">My Shop</TabsTrigger>
              <TabsTrigger value="sales">Sales</TabsTrigger>
              <TabsTrigger value="settings">Settings</TabsTrigger>
            </TabsList>
            
            <TabsContent value="models">
              <Card>
                <CardHeader>
                  <CardTitle>Your Models</CardTitle>
                  <CardDescription>
                    Manage and track the performance of your 3D models
                  </CardDescription>
                </CardHeader>
                <CardContent>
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
                  ) : modelsError ? (
                    <div className="text-center py-8">
                      <p className="text-red-500">Error loading your models. Please try again.</p>
                    </div>
                  ) : userModels && userModels.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                      {userModels.map(model => (
                        <ModelCard key={model.id} model={model} />
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12 bg-gray-50 rounded-lg">
                      <ShoppingBag className="mx-auto h-12 w-12 text-gray-400" />
                      <h3 className="mt-4 text-lg font-medium text-gray-900">No models yet</h3>
                      <p className="mt-2 text-sm text-gray-600">
                        Upload your first 3D model to start selling
                      </p>
                      <div className="mt-6">
                        <Link href="/upload">
                          <Button>
                            <Upload className="mr-2 h-4 w-4" />
                            Upload New Model
                          </Button>
                        </Link>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="shop">
              <Card>
                <CardHeader>
                  <CardTitle>Your Shop</CardTitle>
                  <CardDescription>
                    Manage your shop profile and subscription tiers
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {/* Shop content */}
                  <div className="text-center py-12 bg-gray-50 rounded-lg">
                    <ShoppingBag className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-4 text-lg font-medium text-gray-900">No shop created yet</h3>
                    <p className="mt-2 text-sm text-gray-600">
                      Create your shop to start selling your 3D models
                    </p>
                    <div className="mt-6">
                      <Link href="/shops/create">
                        <Button>
                          <ShoppingBag className="mr-2 h-4 w-4" />
                          Create Your Shop
                        </Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="sales">
              <Card>
                <CardHeader>
                  <CardTitle>Sales Analytics</CardTitle>
                  <CardDescription>
                    Track your revenue and sales performance
                  </CardDescription>
                </CardHeader>
                <CardContent className="h-[400px] flex items-center justify-center">
                  <div className="text-center">
                    <BarChart4 className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-4 text-lg font-medium text-gray-900">No sales data yet</h3>
                    <p className="mt-2 text-sm text-gray-600">
                      Sales data will appear once you start selling models
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="settings">
              <Card>
                <CardHeader>
                  <CardTitle>Account Settings</CardTitle>
                  <CardDescription>
                    Manage your account preferences and profile
                  </CardDescription>
                </CardHeader>
                <CardContent className="h-[400px] flex items-center justify-center">
                  <div className="text-center">
                    <Settings className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-4 text-lg font-medium text-gray-900">Coming Soon</h3>
                    <p className="mt-2 text-sm text-gray-600">
                      Account settings are under development
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
      <Footer />
    </div>
  );
}
