import { useState } from "react";
import { Link } from "wouter";
import { Model, User } from "@shared/schema";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Heart, Star } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

type ModelCardProps = {
  model: Model;
};

export function ModelCard({ model }: ModelCardProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isFavorited, setIsFavorited] = useState(false);
  
  const handleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please sign in to favorite models",
        variant: "destructive",
      });
      return;
    }
    
    try {
      if (isFavorited) {
        await apiRequest("DELETE", `/api/favorites/${model.id}`);
        setIsFavorited(false);
      } else {
        await apiRequest("POST", "/api/favorites", { modelId: model.id });
        setIsFavorited(true);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update favorite status",
        variant: "destructive",
      });
    }
  };
  
  // This would typically be fetched from the API
  const creator = {
    username: "Creator",
    avatarUrl: null
  };
  
  return (
    <Link href={`/models/${model.id}`}>
      <Card className="overflow-hidden transition-transform hover:shadow-lg hover:-translate-y-1 cursor-pointer">
        <div className="relative aspect-w-16 aspect-h-9 bg-gray-200 h-48">
          {model.previewImageUrl ? (
            <img 
              src={model.previewImageUrl} 
              alt={model.title} 
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gray-200 text-gray-400">
              No image
            </div>
          )}
          <div className="absolute top-0 right-0 p-2">
            <button 
              className={`bg-white p-1.5 rounded-full ${isFavorited ? 'text-primary' : 'text-gray-600 hover:text-primary'} focus:outline-none`}
              onClick={handleFavorite}
            >
              <Heart className="h-5 w-5" fill={isFavorited ? "currentColor" : "none"} />
            </button>
          </div>
        </div>
        <CardContent className="p-4">
          <div className="flex justify-between">
            <h3 className="font-medium text-gray-900 truncate">{model.title}</h3>
            <span className="text-primary font-bold">{formatCurrency(model.price / 100)}</span>
          </div>
          <div className="flex items-center mt-2">
            <Avatar className="h-6 w-6 mr-2">
              <AvatarImage src={creator.avatarUrl || undefined} alt={creator.username} />
              <AvatarFallback>{creator.username.substring(0, 2).toUpperCase()}</AvatarFallback>
            </Avatar>
            <span className="text-sm text-gray-600">{creator.username}</span>
          </div>
          <div className="flex justify-between items-center mt-4">
            <div className="flex items-center">
              <Star className="w-4 h-4 text-yellow-400" fill="currentColor" />
              <span className="text-sm text-gray-600 ml-1">4.8 (230)</span>
            </div>
            <span className="text-xs text-gray-600">{model.downloadsCount} prints</span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
