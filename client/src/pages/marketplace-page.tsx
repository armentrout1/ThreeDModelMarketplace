import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Loader2, Search, Filter, Heart, Download, ShoppingCart } from "lucide-react";
import { Model } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { formatCurrency } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import { useCart } from "@/hooks/use-cart";
import { CartButton } from "@/components/cart/shopping-cart";

// Mock categories for the filter
const CATEGORIES = [
  { value: "all", label: "All Categories" },
  { value: "architecture", label: "Architecture" },
  { value: "characters", label: "Characters" },
  { value: "gadgets", label: "Gadgets & Electronics" },
  { value: "home", label: "Home Decor" },
  { value: "jewelry", label: "Jewelry" },
  { value: "tools", label: "Tools & Utilities" },
  { value: "toys", label: "Toys & Games" },
  { value: "vehicles", label: "Vehicles" },
  { value: "other", label: "Other" },
];

// Mock file types for the filter
const FILE_TYPES = [
  { value: "stl", label: "STL Files" },
  { value: "obj", label: "OBJ Files" },
  { value: "gltf", label: "GLTF Files" },
  { value: "glb", label: "GLB Files" },
];

// Mock printer types for the filter
const PRINTER_TYPES = [
  { value: "fdm", label: "FDM Printer" },
  { value: "sla", label: "SLA/Resin Printer" },
  { value: "sls", label: "SLS Printer" },
  { value: "dlp", label: "DLP Printer" },
];

type SearchParams = {
  q?: string;
  category?: string;
  minPrice?: string;
  maxPrice?: string;
  priceType?: string;
  fileType?: string;
  printerType?: string;
  page?: string;
};

type FilterState = {
  searchTerm: string;
  category: string;
  priceRange: [number, number];
  priceType: string;
  fileTypes: string[];
  printerTypes: string[];
  page: number;
};

function ModelCard({ model }: { model: Model }) {
  const { toast } = useToast();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [showLicenseAgreement, setShowLicenseAgreement] = useState(false);
  
  const handleFavorite = async () => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please login to favorite models",
        variant: "destructive",
      });
      return;
    }
    
    try {
      // API call to favorite the model
      // We'll implement this later
      toast({
        title: "Added to favorites",
        description: "Model has been added to your favorites",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add to favorites",
        variant: "destructive",
      });
    }
  };
  
  const handleAddToCart = () => {
    addToCart(model);
  };

  return (
    <Card className="h-full flex flex-col overflow-hidden group hover:shadow-md transition-all">
      <div className="relative pb-[56.25%] bg-gray-100 dark:bg-gray-800 overflow-hidden">
        <img 
          src={model.previewImageUrl || "/placeholder-model.png"} 
          alt={model.title} 
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-2 right-2 z-10">
          <Button 
            variant="ghost" 
            size="icon" 
            className="rounded-full bg-white/80 dark:bg-gray-900/80 hover:bg-white dark:hover:bg-gray-900"
            onClick={handleFavorite}
          >
            <Heart className={`h-5 w-5 ${(model.likesCount || 0) > 0 ? "fill-red-500 text-red-500" : "text-gray-500"}`} />
          </Button>
        </div>
        {model.price > 0 && (
          <div className="absolute bottom-2 left-2 bg-primary text-primary-foreground px-2 py-1 rounded text-xs font-bold">
            {formatCurrency(model.price)}
          </div>
        )}
        {model.price === 0 && (
          <div className="absolute bottom-2 left-2 bg-green-500 text-white px-2 py-1 rounded text-xs font-bold">
            Free
          </div>
        )}
      </div>
      <CardHeader className="p-4 pb-2">
        <CardTitle className="text-base font-medium line-clamp-1">{model.title}</CardTitle>
      </CardHeader>
      <CardContent className="p-4 pt-0 flex-grow">
        <p className="text-sm text-muted-foreground line-clamp-2">{model.description}</p>
      </CardContent>
      <CardFooter className="p-4 pt-0 flex flex-col space-y-3">
        <div className="w-full flex items-center justify-between">
          <div className="flex items-center text-sm">
            <Download className="h-4 w-4 mr-1 text-muted-foreground" />
            <span className="text-muted-foreground">{model.downloadsCount || 0}</span>
          </div>
          <div className="text-sm font-medium">By {model.userId ? "Creator #" + model.userId : "Anonymous"}</div>
        </div>
        
        <Button 
          className="w-full" 
          variant="outline"
          size="sm"
          onClick={handleAddToCart}
        >
          <ShoppingCart className="h-4 w-4 mr-2" />
          Add to Cart
        </Button>
      </CardFooter>
    </Card>
  );
}

function SectionHeading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-6">
      <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
      {subtitle && <p className="text-muted-foreground mt-1">{subtitle}</p>}
    </div>
  );
}

function FilterPanel({
  filters,
  setFilters,
  onApplyFilters,
}: {
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  onApplyFilters: () => void;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium mb-3">Category</h3>
        <Select
          value={filters.category}
          onValueChange={(value) => setFilters((prev) => ({ ...prev, category: value }))}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select category" />
          </SelectTrigger>
          <SelectContent>
            {CATEGORIES.map((category) => (
              <SelectItem key={category.value} value={category.value}>
                {category.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <h3 className="text-lg font-medium mb-3">Price Range</h3>
        <div className="space-y-4">
          <Slider
            defaultValue={[filters.priceRange[0], filters.priceRange[1]]}
            max={100}
            step={1}
            onValueChange={(values) =>
              setFilters((prev) => ({
                ...prev,
                priceRange: [values[0], values[1]],
              }))
            }
          />
          <div className="flex justify-between text-sm">
            <span>${filters.priceRange[0]}</span>
            <span>${filters.priceRange[1] === 100 ? "100+" : filters.priceRange[1]}</span>
          </div>
          <div className="flex items-center space-x-2 pt-2">
            <Checkbox
              id="free-only"
              checked={filters.priceType === "free"}
              onCheckedChange={(checked) =>
                setFilters((prev) => ({
                  ...prev,
                  priceType: checked ? "free" : "",
                }))
              }
            />
            <Label htmlFor="free-only">Free models only</Label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="paid-only"
              checked={filters.priceType === "paid"}
              onCheckedChange={(checked) =>
                setFilters((prev) => ({
                  ...prev,
                  priceType: checked ? "paid" : "",
                }))
              }
            />
            <Label htmlFor="paid-only">Paid models only</Label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="subscribers-only"
              checked={filters.priceType === "subscriber"}
              onCheckedChange={(checked) =>
                setFilters((prev) => ({
                  ...prev,
                  priceType: checked ? "subscriber" : "",
                }))
              }
            />
            <Label htmlFor="subscribers-only">Subscriber models only</Label>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-medium mb-3">File Format</h3>
        <div className="space-y-2">
          {FILE_TYPES.map((type) => (
            <div key={type.value} className="flex items-center space-x-2">
              <Checkbox
                id={`file-${type.value}`}
                checked={filters.fileTypes.includes(type.value)}
                onCheckedChange={(checked) => {
                  if (checked) {
                    setFilters((prev) => ({
                      ...prev,
                      fileTypes: [...prev.fileTypes, type.value],
                    }));
                  } else {
                    setFilters((prev) => ({
                      ...prev,
                      fileTypes: prev.fileTypes.filter((t) => t !== type.value),
                    }));
                  }
                }}
              />
              <Label htmlFor={`file-${type.value}`}>{type.label}</Label>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-lg font-medium mb-3">Printer Compatibility</h3>
        <div className="space-y-2">
          {PRINTER_TYPES.map((type) => (
            <div key={type.value} className="flex items-center space-x-2">
              <Checkbox
                id={`printer-${type.value}`}
                checked={filters.printerTypes.includes(type.value)}
                onCheckedChange={(checked) => {
                  if (checked) {
                    setFilters((prev) => ({
                      ...prev,
                      printerTypes: [...prev.printerTypes, type.value],
                    }));
                  } else {
                    setFilters((prev) => ({
                      ...prev,
                      printerTypes: prev.printerTypes.filter(
                        (t) => t !== type.value
                      ),
                    }));
                  }
                }}
              />
              <Label htmlFor={`printer-${type.value}`}>{type.label}</Label>
            </div>
          ))}
        </div>
      </div>

      <Button className="w-full" onClick={onApplyFilters}>
        Apply Filters
      </Button>
    </div>
  );
}

function FeaturedSection() {
  const { data: featuredModels, isLoading } = useQuery<Model[]>({
    queryKey: ["/api/models/featured"],
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-10">
        <Loader2 className="h-10 w-10 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!featuredModels?.length) {
    return null;
  }

  return (
    <section className="py-8">
      <SectionHeading 
        title="Featured Models" 
        subtitle="Handpicked models by our curation team" 
      />
      
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {featuredModels.map((model) => (
          <ModelCard key={model.id} model={model} />
        ))}
      </div>
    </section>
  );
}

function TrendingSection() {
  const { data: trendingModels, isLoading } = useQuery<Model[]>({
    queryKey: ["/api/models/trending"],
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-10">
        <Loader2 className="h-10 w-10 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!trendingModels?.length) {
    return null;
  }

  return (
    <section className="py-8">
      <SectionHeading 
        title="Trending Models" 
        subtitle="Popular models that creators are loving right now" 
      />
      
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {trendingModels.map((model) => (
          <ModelCard key={model.id} model={model} />
        ))}
      </div>
    </section>
  );
}

function RecentSection() {
  const { data: recentModels, isLoading } = useQuery<Model[]>({
    queryKey: ["/api/models/recent"],
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-10">
        <Loader2 className="h-10 w-10 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!recentModels?.length) {
    return null;
  }

  return (
    <section className="py-8">
      <SectionHeading 
        title="Recently Added" 
        subtitle="Fresh models that just joined our marketplace" 
      />
      
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {recentModels.map((model) => (
          <ModelCard key={model.id} model={model} />
        ))}
      </div>
    </section>
  );
}

function StaffPicksSection() {
  const { data: staffPickModels, isLoading } = useQuery<Model[]>({
    queryKey: ["/api/models/staff-picks"],
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-10">
        <Loader2 className="h-10 w-10 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!staffPickModels?.length) {
    return null;
  }

  return (
    <section className="py-8">
      <SectionHeading 
        title="Staff Picks" 
        subtitle="Amazing models selected by our team" 
      />
      
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {staffPickModels.map((model) => (
          <ModelCard key={model.id} model={model} />
        ))}
      </div>
    </section>
  );
}

function ForYouSection() {
  const { user } = useAuth();
  const { data: recommendedModels, isLoading } = useQuery<Model[]>({
    queryKey: ["/api/models/recommended"],
    enabled: !!user, // Only fetch if user is logged in
  });

  if (!user) {
    return null;
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-10">
        <Loader2 className="h-10 w-10 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!recommendedModels?.length) {
    return null;
  }

  return (
    <section className="py-8">
      <SectionHeading 
        title="For You" 
        subtitle="Recommended models based on your interests" 
      />
      
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {recommendedModels.map((model) => (
          <ModelCard key={model.id} model={model} />
        ))}
      </div>
    </section>
  );
}

export default function MarketplacePage() {
  const [location, setLocation] = useLocation();
  const urlParams = new URLSearchParams(window.location.search);
  
  // Create a search params state
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    searchTerm: urlParams.get("q") || "",
    category: urlParams.get("category") || "all",
    priceRange: [
      parseInt(urlParams.get("minPrice") || "0"),
      parseInt(urlParams.get("maxPrice") || "100"),
    ],
    priceType: urlParams.get("priceType") || "",
    fileTypes: urlParams.get("fileType") ? [urlParams.get("fileType")!] : [],
    printerTypes: urlParams.get("printerType") ? [urlParams.get("printerType")!] : [],
    page: parseInt(urlParams.get("page") || "1"),
  });

  // Get current query parameters from URL
  const getQueryParams = (): SearchParams => {
    return {
      q: filters.searchTerm,
      ...(filters.category !== "all" && { category: filters.category }),
      ...(filters.priceRange[0] > 0 && {
        minPrice: filters.priceRange[0].toString(),
      }),
      ...(filters.priceRange[1] < 100 && {
        maxPrice: filters.priceRange[1].toString(),
      }),
      ...(filters.priceType && { priceType: filters.priceType }),
      ...(filters.fileTypes.length === 1 && {
        fileType: filters.fileTypes[0],
      }),
      ...(filters.printerTypes.length === 1 && {
        printerType: filters.printerTypes[0],
      }),
      ...(filters.page > 1 && { page: filters.page.toString() }),
    };
  };

  // When search input changes
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilters((prev) => ({ ...prev, searchTerm: e.target.value }));
  };

  // When search form is submitted
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    applyFilters();
  };

  // Apply filters by setting URL parameters
  const applyFilters = () => {
    const params = getQueryParams();
    const searchParams = new URLSearchParams();
    
    Object.entries(params).forEach(([key, value]) => {
      if (value) searchParams.set(key, value.toString());
    });
    
    setLocation(`?${searchParams.toString()}`);
  };

  // Handle pagination
  const handlePageChange = (page: number) => {
    setFilters((prev) => ({ ...prev, page }));
    
    const params = getQueryParams();
    params.page = page.toString();
    
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value) searchParams.set(key, value.toString());
    });
    
    setLocation(`?${searchParams.toString()}`);
  };

  // Get URL parameters for query
  const urlSearchParams = new URLSearchParams(window.location.search);
  
  const { data: searchResults, isLoading: isSearching } = useQuery<{
    models: Model[];
    total: number;
  }>({
    queryKey: ["/api/models/search", urlSearchParams.toString()],
    // Don't fetch in useEffect since the URL params will trigger a refetch
  });

  const totalPages = searchResults
    ? Math.ceil(searchResults.total / 12)
    : 0;

  // Active search or filtering is happening
  const isActiveSearch = urlSearchParams.toString().length > 0;

  return (
    <div className="container py-8">
      {/* Search Section */}
      <div className="mb-8 flex flex-col space-y-4">
        <div className="mb-6">
          <h1 className="text-3xl font-bold">3D Model Marketplace</h1>
          <p className="text-muted-foreground mt-2">
            Discover, download, and print amazing 3D models from creators around the world
          </p>
        </div>
        
        <form onSubmit={handleSearchSubmit} className="flex w-full max-w-4xl gap-2">
          <div className="relative flex-grow">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search for models..."
              className="pl-9"
              value={filters.searchTerm}
              onChange={handleSearchChange}
            />
          </div>
          <Button type="submit">Search</Button>
          <Button
            type="button"
            variant={showFilters ? "default" : "outline"}
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter className="h-4 w-4 mr-2" />
            Filters
          </Button>
        </form>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Filter Sidebar */}
        {showFilters && (
          <div className="w-full md:w-64 flex-shrink-0">
            <FilterPanel
              filters={filters}
              setFilters={setFilters}
              onApplyFilters={applyFilters}
            />
          </div>
        )}

        {/* Main Content */}
        <div className="flex-grow">
          {isActiveSearch ? (
            // Search Results
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">
                  Search Results
                  {searchResults && (
                    <span className="text-muted-foreground font-normal ml-2">
                      ({searchResults.total} models)
                    </span>
                  )}
                </h2>
              </div>

              {isSearching ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-10 w-10 animate-spin text-muted-foreground" />
                </div>
              ) : searchResults?.models.length === 0 ? (
                <div className="text-center py-12">
                  <h3 className="text-xl font-semibold mb-2">No models found</h3>
                  <p className="text-muted-foreground">
                    Try adjusting your search or filters to find what you're looking for.
                  </p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {searchResults?.models.map((model) => (
                      <ModelCard key={model.id} model={model} />
                    ))}
                  </div>

                  {totalPages > 1 && (
                    <Pagination className="my-8">
                      <PaginationContent>
                        {filters.page > 1 && (
                          <PaginationItem>
                            <PaginationPrevious
                              onClick={() => handlePageChange(filters.page - 1)}
                            />
                          </PaginationItem>
                        )}

                        {[...Array(Math.min(totalPages, 5))].map((_, i) => {
                          let pageNum: number;
                          if (totalPages <= 5) {
                            pageNum = i + 1;
                          } else if (filters.page <= 3) {
                            pageNum = i + 1;
                          } else if (filters.page >= totalPages - 2) {
                            pageNum = totalPages - 4 + i;
                          } else {
                            pageNum = filters.page - 2 + i;
                          }

                          return (
                            <PaginationItem key={pageNum}>
                              <PaginationLink
                                isActive={pageNum === filters.page}
                                onClick={() => handlePageChange(pageNum)}
                              >
                                {pageNum}
                              </PaginationLink>
                            </PaginationItem>
                          );
                        })}

                        {filters.page < totalPages && (
                          <PaginationItem>
                            <PaginationNext
                              onClick={() => handlePageChange(filters.page + 1)}
                            />
                          </PaginationItem>
                        )}
                      </PaginationContent>
                    </Pagination>
                  )}
                </>
              )}
            </div>
          ) : (
            // Homepage sections
            <div>
              <FeaturedSection />
              <TrendingSection />
              <ForYouSection />
              <RecentSection />
              <StaffPicksSection />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}