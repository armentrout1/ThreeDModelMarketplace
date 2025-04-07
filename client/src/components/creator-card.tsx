import { useState } from "react";
import { Link } from "wouter";
import { User } from "@shared/schema";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

type CreatorCardProps = {
  creator: {
    id: number;
    username: string;
    avatarUrl?: string | null;
    specialty?: string;
    tags?: string[];
  };
  rank?: number;
  shopId?: number;
};

export function CreatorCard({ creator, rank, shopId }: CreatorCardProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isFollowing, setIsFollowing] = useState(false);
  
  const handleFollow = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please sign in to follow creators",
        variant: "destructive",
      });
      return;
    }
    
    try {
      if (!shopId) {
        toast({
          title: "Error",
          description: "Shop information not available",
          variant: "destructive",
        });
        return;
      }
      
      if (isFollowing) {
        await apiRequest("DELETE", `/api/follows/${shopId}`);
        setIsFollowing(false);
        toast({
          title: "Unfollowed",
          description: `You are no longer following ${creator.username}`,
        });
      } else {
        await apiRequest("POST", "/api/follows", { shopId });
        setIsFollowing(true);
        toast({
          title: "Following",
          description: `You are now following ${creator.username}`,
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update follow status",
        variant: "destructive",
      });
    }
  };
  
  return (
    <div className="flex flex-col items-center">
      <div className="relative mb-4">
        <Avatar className="w-24 h-24 border-4 border-white shadow-md">
          <AvatarImage src={creator.avatarUrl || undefined} alt={creator.username} />
          <AvatarFallback>{creator.username.substring(0, 2).toUpperCase()}</AvatarFallback>
        </Avatar>
        {rank !== undefined && (
          <div className="absolute -bottom-2 -right-2 bg-primary text-white text-xs font-bold rounded-full w-8 h-8 flex items-center justify-center">
            {rank}
          </div>
        )}
      </div>
      <h3 className="text-lg font-medium text-gray-900">{creator.username}</h3>
      {creator.specialty && (
        <p className="text-sm text-gray-600 mb-3">{creator.specialty}</p>
      )}
      {creator.tags && creator.tags.length > 0 && (
        <div className="flex space-x-2 mb-4">
          {creator.tags.map(tag => (
            <span key={tag} className="px-2 py-1 bg-gray-100 rounded-full text-xs text-gray-600">
              {tag}
            </span>
          ))}
        </div>
      )}
      <Button 
        variant={isFollowing ? "default" : "outline"} 
        onClick={handleFollow}
        className={isFollowing ? "bg-primary text-white" : "border-primary text-primary hover:bg-primary hover:text-white"}
      >
        {isFollowing ? "Following" : "Follow"}
      </Button>
    </div>
  );
}
