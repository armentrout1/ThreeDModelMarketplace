import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Model } from "@shared/schema";
import { ModelCard } from "@/components/model-card";
import { Skeleton } from "@/components/ui/skeleton";

export function FeaturedModels() {
  const { data: models, isLoading, error } = useQuery<Model[]>({
    queryKey: ["/api/models/featured"],
  });

  // Render loading skeletons
  if (isLoading) {
    return (
      <section className="py-16 bg-gray-100">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Featured Models</h2>
              <p className="text-gray-600">Handpicked designs that stand out from the crowd</p>
            </div>
            <Link href="/explore">
              <a className="hidden sm:block text-primary hover:text-blue-700 font-medium">
                View all <span aria-hidden="true">→</span>
              </a>
            </Link>
          </div>
          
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
        </div>
      </section>
    );
  }

  // Handle error
  if (error) {
    return (
      <section className="py-16 bg-gray-100">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Oops! Something went wrong</h2>
            <p className="text-gray-600 mb-6">We couldn't load the featured models. Please try again later.</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 bg-gray-100">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Featured Models</h2>
            <p className="text-gray-600">Handpicked designs that stand out from the crowd</p>
          </div>
          <Link href="/explore">
            <a className="hidden sm:block text-primary hover:text-blue-700 font-medium">
              View all <span aria-hidden="true">→</span>
            </a>
          </Link>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {models && models.map(model => (
            <ModelCard key={model.id} model={model} />
          ))}
        </div>
        
        <div className="mt-8 text-center sm:hidden">
          <Link href="/explore">
            <a className="text-primary hover:text-blue-700 font-medium">
              View all models <span aria-hidden="true">→</span>
            </a>
          </Link>
        </div>
      </div>
    </section>
  );
}
