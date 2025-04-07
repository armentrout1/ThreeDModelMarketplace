import { useQuery } from "@tanstack/react-query";
import { CreatorCard } from "@/components/creator-card";
import { Skeleton } from "@/components/ui/skeleton";
import { User } from "@shared/schema";

// This would come from a real API endpoint in a production app
async function getTopCreators(): Promise<User[]> {
  // Since we don't have a specific API for this, we're just returning an empty array
  // In a real app, you'd fetch this data from the backend
  return [];
}

export function TopCreators() {
  const { data: creators, isLoading, error } = useQuery<User[]>({
    queryKey: ["/api/users/top-creators"],
    queryFn: getTopCreators,
  });

  // Render loading skeletons
  if (isLoading) {
    return (
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Top Creators</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Follow these talented designers and get notified when they release new models
            </p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {Array(4).fill(0).map((_, i) => (
              <div key={i} className="flex flex-col items-center">
                <div className="relative mb-4">
                  <Skeleton className="h-24 w-24 rounded-full" />
                </div>
                <Skeleton className="h-6 w-32 mb-2" />
                <Skeleton className="h-4 w-24 mb-3" />
                <div className="flex space-x-2 mb-4">
                  <Skeleton className="h-6 w-16 rounded-full" />
                  <Skeleton className="h-6 w-16 rounded-full" />
                </div>
                <Skeleton className="h-10 w-24 rounded-lg" />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // Mock data for display purposes
  const mockCreators = [
    {
      id: 1,
      username: "MakerQueen",
      specialty: "Figurine Specialist",
      avatarUrl: "https://randomuser.me/api/portraits/women/44.jpg",
      tags: ["Fantasy", "Characters"],
      rank: 1
    },
    {
      id: 2,
      username: "TechPrints",
      specialty: "Gadget Designer",
      avatarUrl: "https://randomuser.me/api/portraits/men/32.jpg",
      tags: ["Functional", "Phone"],
      rank: 2
    },
    {
      id: 3,
      username: "HomeDecor3D",
      specialty: "Interior Decorator",
      avatarUrl: "https://randomuser.me/api/portraits/women/68.jpg",
      tags: ["Home", "Decor"],
      rank: 3
    },
    {
      id: 4,
      username: "GameMaster3D",
      specialty: "Board Game Designer",
      avatarUrl: "https://randomuser.me/api/portraits/men/75.jpg",
      tags: ["Games", "Chess"],
      rank: 4
    }
  ];

  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Top Creators</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Follow these talented designers and get notified when they release new models
          </p>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {mockCreators.map(creator => (
            <div key={creator.id} className="flex flex-col items-center">
              <div className="relative mb-4">
                <img 
                  src={creator.avatarUrl} 
                  alt={`${creator.username} avatar`} 
                  className="w-24 h-24 rounded-full border-4 border-white shadow-md object-cover"
                />
                <div className="absolute -bottom-2 -right-2 bg-primary text-white text-xs font-bold rounded-full w-8 h-8 flex items-center justify-center">
                  {creator.rank}
                </div>
              </div>
              <h3 className="text-lg font-medium text-gray-900">{creator.username}</h3>
              <p className="text-sm text-gray-600 mb-3">{creator.specialty}</p>
              <div className="flex space-x-2 mb-4">
                {creator.tags.map(tag => (
                  <span key={tag} className="px-2 py-1 bg-gray-100 rounded-full text-xs text-gray-600">
                    {tag}
                  </span>
                ))}
              </div>
              <button className="px-4 py-2 border border-primary text-primary hover:bg-primary hover:text-white rounded-lg transition-colors text-sm font-medium">
                Follow
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
