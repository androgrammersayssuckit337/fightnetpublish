import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { useAuth, API } from "@/App";
import axios from "axios";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Trophy, Target, Zap, UserPlus, UserMinus, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

const API_BASE = process.env.REACT_APP_BACKEND_URL;

const FIGHTER_TYPES = ["All", "MMA", "Boxing", "Muay Thai", "BJJ", "Wrestling", "Kickboxing"];

export default function FightersPage() {
  const { user: currentUser } = useAuth();
  const navigate = useNavigate();
  const [fighters, setFighters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("All");

  const fetchFighters = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (selectedType !== "All") params.append("fighter_type", selectedType);
      const response = await axios.get(`${API}/users?${params.toString()}`);
      setFighters(response.data);
    } catch (error) {
      console.error("Error fetching fighters:", error);
    } finally {
      setLoading(false);
    }
  }, [selectedType]);

  const searchFighters = useCallback(async () => {
    if (searchQuery.length < 2) {
      fetchFighters();
      return;
    }
    try {
      const response = await axios.get(`${API}/users/search/${searchQuery}`);
      setFighters(response.data);
    } catch (error) {
      console.error("Error searching fighters:", error);
    }
  }, [searchQuery, fetchFighters]);

  useEffect(() => {
    if (searchQuery.length >= 2) {
      const debounce = setTimeout(searchFighters, 300);
      return () => clearTimeout(debounce);
    }
    fetchFighters();
  }, [searchQuery, fetchFighters, searchFighters]);

  const handleFollow = async (fighterId, isFollowing) => {
    try {
      if (isFollowing) {
        await axios.post(`${API}/users/${fighterId}/unfollow`);
      } else {
        await axios.post(`${API}/users/${fighterId}/follow`);
      }
      setFighters((prev) =>
        prev.map((f) =>
          f.id === fighterId
            ? {
                ...f,
                is_following: !isFollowing,
                follower_count: isFollowing ? f.follower_count - 1 : f.follower_count + 1,
              }
            : f
        )
      );
    } catch (error) {
      toast.error("Failed to update follow status");
    }
  };

  const getAvatarUrl = (photoUrl) => {
    if (!photoUrl) return null;
    if (photoUrl.startsWith("http")) return photoUrl;
    return `${API_BASE}${photoUrl}`;
  };

  if (loading) {
    return (
      <div className="space-y-4" data-testid="fighters-loading">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-fight-charcoal border border-fight-concrete rounded-sm p-4 flex gap-4">
            <Skeleton className="h-16 w-16 rounded-full bg-fight-concrete" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-5 w-40 bg-fight-concrete" />
              <Skeleton className="h-4 w-24 bg-fight-concrete" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-5" data-testid="fighters-container">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="font-anton text-2xl text-white uppercase tracking-wide">
          FIGHTERS
        </h1>
        <span className="text-gray-500 font-barlow text-sm">{fighters.length} fighters</span>
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
        <Input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search fighters..."
          className="bg-fight-charcoal border-fight-concrete text-white pl-10"
          data-testid="fighters-search-input"
        />
      </div>

      {/* Filter by Type */}
      <div className="flex flex-wrap gap-2">
        {FIGHTER_TYPES.map((type) => (
          <button
            key={type}
            onClick={() => setSelectedType(type)}
            className={`px-3 py-1.5 rounded-sm font-barlow font-semibold uppercase tracking-wider text-xs transition-all ${
              selectedType === type
                ? "bg-fight-red text-white"
                : "bg-fight-charcoal text-gray-400 border border-fight-concrete hover:border-fight-red hover:text-white"
            }`}
            data-testid={`filter-${type.toLowerCase().replace(" ", "-")}`}
          >
            {type}
          </button>
        ))}
      </div>

      {/* Fighter Cards */}
      <div className="space-y-3">
        {fighters.filter((f) => f.id !== currentUser?.id).map((fighter) => (
          <div
            key={fighter.id}
            className="bg-fight-charcoal border border-fight-concrete rounded-sm p-4 hover:border-fight-red/50 transition-all"
            data-testid={`fighter-card-${fighter.id}`}
          >
            <div className="flex items-center gap-4">
              {/* Avatar */}
              <Link to={`/profile/${fighter.id}`}>
                <Avatar className="h-14 w-14 border-2 border-fight-concrete hover:border-fight-red transition-colors">
                  <AvatarImage src={getAvatarUrl(fighter.profile_photo)} />
                  <AvatarFallback className="bg-fight-black text-fight-red font-anton text-lg">
                    {fighter.username?.[0]?.toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </Link>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <Link to={`/profile/${fighter.id}`} className="block">
                  <h3 className="text-white font-barlow font-semibold truncate hover:text-fight-red transition-colors">
                    {fighter.first_name}
                  </h3>
                  <p className="text-gray-500 text-sm font-barlow">@{fighter.username}</p>
                </Link>
                <div className="flex items-center gap-3 mt-1">
                  <span className="px-2 py-0.5 bg-fight-red/20 text-fight-red font-barlow text-xs font-semibold rounded-sm">
                    {fighter.fighter_type}
                  </span>
                  {fighter.gym && (
                    <span className="text-gray-500 font-barlow text-xs truncate">{fighter.gym}</span>
                  )}
                </div>
              </div>

              {/* Stats */}
              <div className="hidden sm:flex items-center gap-3">
                <div className="text-center">
                  <div className="flex items-center gap-1">
                    <Trophy size={12} className="text-green-500" />
                    <span className="font-anton text-sm text-green-500">{fighter.wins || 0}</span>
                  </div>
                  <span className="text-gray-600 text-[10px] font-barlow uppercase">W</span>
                </div>
                <div className="text-center">
                  <div className="flex items-center gap-1">
                    <Target size={12} className="text-red-500" />
                    <span className="font-anton text-sm text-red-500">{fighter.losses || 0}</span>
                  </div>
                  <span className="text-gray-600 text-[10px] font-barlow uppercase">L</span>
                </div>
                <div className="text-center">
                  <div className="flex items-center gap-1">
                    <Zap size={12} className="text-yellow-500" />
                    <span className="font-anton text-sm text-yellow-500">{fighter.kos || 0}</span>
                  </div>
                  <span className="text-gray-600 text-[10px] font-barlow uppercase">KO</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2">
                <Button
                  onClick={() => handleFollow(fighter.id, fighter.is_following)}
                  size="sm"
                  className={`h-8 px-3 font-barlow uppercase tracking-wider text-xs ${
                    fighter.is_following
                      ? "bg-fight-concrete hover:bg-fight-black text-white"
                      : "bg-fight-red hover:bg-red-700 text-white"
                  }`}
                  data-testid={`follow-fighter-${fighter.id}`}
                >
                  {fighter.is_following ? <UserMinus size={14} /> : <UserPlus size={14} />}
                </Button>
                <Button
                  onClick={() => navigate(`/messages/${fighter.id}`)}
                  size="sm"
                  variant="outline"
                  className="h-8 px-3 border-fight-concrete text-gray-400 hover:text-white hover:bg-fight-concrete"
                  data-testid={`message-fighter-${fighter.id}`}
                >
                  <MessageCircle size={14} />
                </Button>
              </div>
            </div>
          </div>
        ))}

        {fighters.filter((f) => f.id !== currentUser?.id).length === 0 && (
          <div className="text-center py-12 text-gray-500 font-barlow" data-testid="no-fighters">
            No fighters found. Be the first to join!
          </div>
        )}
      </div>
    </div>
  );
}
