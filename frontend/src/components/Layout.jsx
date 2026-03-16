import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/App";
import { Home, User, MessageCircle, LogOut, Plus, ShoppingBag, Heart, MapPin, Crown, Users, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useState } from "react";
import CreatePostModal from "@/components/CreatePostModal";

const API_BASE = process.env.REACT_APP_BACKEND_URL;

const SIDEBAR_LINKS = [
  { path: "/store", icon: ShoppingBag, label: "Gear Shop" },
  { path: "/donate", icon: Heart, label: "Donate" },
  { path: "/gyms", icon: MapPin, label: "Gym Locator" },
  { path: "/pro", icon: Crown, label: "PRO", special: true },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (path) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  const handleLogout = () => {
    logout();
    navigate("/auth");
  };

  const getAvatarUrl = (photoUrl) => {
    if (!photoUrl) return null;
    if (photoUrl.startsWith("http")) return photoUrl;
    return `${API_BASE}${photoUrl}`;
  };

  // Pages that should show the sidebar
  const showSidebar = ["/", "/fighters"].includes(location.pathname) || location.pathname.startsWith("/profile");

  return (
    <div className="min-h-screen bg-fight-black">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-fight-black/95 backdrop-blur border-b border-fight-concrete">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2" data-testid="logo-link">
            <span className="font-anton text-xl text-white tracking-wide">FIGHT</span>
            <span className="font-anton text-xl text-fight-red tracking-wide">NET</span>
          </Link>

          {/* Core Nav - Desktop */}
          <nav className="hidden md:flex items-center gap-1">
            <Link
              to="/"
              className={`flex items-center gap-2 px-4 py-2 rounded-sm transition-colors font-barlow text-sm font-medium uppercase tracking-wider ${
                isActive("/") && location.pathname === "/"
                  ? "text-fight-red bg-fight-red/10"
                  : "text-gray-400 hover:text-white hover:bg-fight-charcoal"
              }`}
              data-testid="nav-home"
            >
              <Home size={18} />
              <span>Feed</span>
            </Link>
            <Link
              to="/fighters"
              className={`flex items-center gap-2 px-4 py-2 rounded-sm transition-colors font-barlow text-sm font-medium uppercase tracking-wider ${
                isActive("/fighters")
                  ? "text-fight-red bg-fight-red/10"
                  : "text-gray-400 hover:text-white hover:bg-fight-charcoal"
              }`}
              data-testid="nav-fighters"
            >
              <Users size={18} />
              <span>Fighters</span>
            </Link>
            <Link
              to="/messages"
              className={`flex items-center gap-2 px-4 py-2 rounded-sm transition-colors font-barlow text-sm font-medium uppercase tracking-wider ${
                isActive("/messages")
                  ? "text-fight-red bg-fight-red/10"
                  : "text-gray-400 hover:text-white hover:bg-fight-charcoal"
              }`}
              data-testid="nav-messages"
            >
              <MessageCircle size={18} />
              <span>Messages</span>
            </Link>
            <Link
              to={`/profile/${user?.id}`}
              className={`flex items-center gap-2 px-4 py-2 rounded-sm transition-colors font-barlow text-sm font-medium uppercase tracking-wider ${
                isActive("/profile")
                  ? "text-fight-red bg-fight-red/10"
                  : "text-gray-400 hover:text-white hover:bg-fight-charcoal"
              }`}
              data-testid="nav-profile"
            >
              <User size={18} />
              <span>Profile</span>
            </Link>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <Button
              onClick={() => setShowCreatePost(true)}
              className="bg-fight-red hover:bg-red-700 text-white font-barlow font-bold uppercase tracking-wider rounded-sm h-9 px-4 text-xs"
              data-testid="create-post-btn"
            >
              <Plus size={16} className="mr-1" />
              Post
            </Button>

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden text-gray-400 hover:text-white p-2"
              data-testid="mobile-menu-toggle"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="hidden md:block focus:outline-none" data-testid="user-menu-trigger">
                  <Avatar className="h-8 w-8 border border-fight-concrete">
                    <AvatarImage src={getAvatarUrl(user?.profile_photo)} />
                    <AvatarFallback className="bg-fight-charcoal text-white font-barlow text-sm">
                      {user?.username?.[0]?.toUpperCase() || "F"}
                    </AvatarFallback>
                  </Avatar>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="bg-fight-charcoal border-fight-concrete"
              >
                <DropdownMenuItem
                  onClick={() => navigate(`/profile/${user?.id}`)}
                  className="cursor-pointer text-gray-200 focus:bg-fight-concrete focus:text-white"
                  data-testid="menu-profile"
                >
                  <User size={16} className="mr-2" />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="cursor-pointer text-fight-red focus:bg-fight-concrete focus:text-fight-red"
                  data-testid="menu-logout"
                >
                  <LogOut size={16} className="mr-2" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Mobile Nav Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-fight-concrete bg-fight-black/95 backdrop-blur">
            <nav className="px-4 py-3 space-y-1">
              {[
                { path: "/", icon: Home, label: "Feed" },
                { path: "/fighters", icon: Users, label: "Fighters" },
                { path: "/messages", icon: MessageCircle, label: "Messages" },
                { path: `/profile/${user?.id}`, icon: User, label: "Profile" },
                ...SIDEBAR_LINKS,
              ].map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-sm transition-colors font-barlow text-sm font-medium uppercase tracking-wider ${
                    isActive(item.path)
                      ? "text-fight-red bg-fight-red/10"
                      : item.special
                      ? "text-yellow-500 hover:bg-fight-charcoal"
                      : "text-gray-400 hover:text-white hover:bg-fight-charcoal"
                  }`}
                  data-testid={`mobile-nav-${item.label.toLowerCase().replace(" ", "-")}`}
                >
                  <item.icon size={18} />
                  <span>{item.label}</span>
                </Link>
              ))}
              <button
                onClick={() => { handleLogout(); setMobileMenuOpen(false); }}
                className="flex items-center gap-3 px-3 py-2.5 rounded-sm transition-colors font-barlow text-sm font-medium uppercase tracking-wider text-fight-red hover:bg-fight-charcoal w-full text-left"
                data-testid="mobile-nav-logout"
              >
                <LogOut size={18} />
                <span>Logout</span>
              </button>
            </nav>
          </div>
        )}
      </header>

      {/* Main Content */}
      {showSidebar ? (
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex gap-6">
            {/* Feed / Main Content - Left */}
            <main className="flex-1 min-w-0 max-w-2xl">
              <Outlet />
            </main>

            {/* Right Sidebar */}
            <aside className="hidden lg:block w-72 flex-shrink-0 space-y-4">
              {/* Quick Links */}
              <div className="bg-fight-charcoal border border-fight-concrete rounded-sm p-4">
                <h3 className="font-anton text-sm text-gray-400 uppercase tracking-wider mb-3">Explore</h3>
                <div className="space-y-1">
                  {SIDEBAR_LINKS.map((item) => (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-sm transition-all font-barlow text-sm font-medium ${
                        isActive(item.path)
                          ? "text-fight-red bg-fight-red/10"
                          : item.special
                          ? "text-yellow-500 hover:bg-fight-black hover:text-yellow-400"
                          : "text-gray-300 hover:bg-fight-black hover:text-white"
                      }`}
                      data-testid={`sidebar-${item.label.toLowerCase().replace(" ", "-")}`}
                    >
                      <item.icon size={18} />
                      <span>{item.label}</span>
                    </Link>
                  ))}
                </div>
              </div>

              {/* User Card */}
              <div className="bg-fight-charcoal border border-fight-concrete rounded-sm p-4">
                <Link to={`/profile/${user?.id}`} className="flex items-center gap-3 group">
                  <Avatar className="h-10 w-10 border border-fight-concrete group-hover:border-fight-red transition-colors">
                    <AvatarImage src={getAvatarUrl(user?.profile_photo)} />
                    <AvatarFallback className="bg-fight-black text-fight-red font-anton">
                      {user?.username?.[0]?.toUpperCase() || "F"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="text-white font-barlow font-medium text-sm truncate group-hover:text-fight-red transition-colors">
                      {user?.first_name}
                    </p>
                    <p className="text-gray-500 text-xs font-barlow">@{user?.username}</p>
                  </div>
                </Link>
                <div className="flex items-center gap-2 mt-3">
                  <span className="px-2 py-0.5 bg-fight-red/20 text-fight-red font-barlow text-xs font-semibold rounded-sm">
                    {user?.fighter_type}
                  </span>
                  {user?.gym && (
                    <span className="text-gray-500 font-barlow text-xs truncate">{user?.gym}</span>
                  )}
                </div>
              </div>

              {/* Footer text */}
              <div className="px-2">
                <p className="text-gray-600 font-barlow text-xs">
                  FightNet &mdash; Combat Sports Social Network
                </p>
              </div>
            </aside>
          </div>
        </div>
      ) : (
        <main className="max-w-5xl mx-auto px-4 py-6">
          <Outlet />
        </main>
      )}

      {/* Create Post Modal */}
      <CreatePostModal open={showCreatePost} onClose={() => setShowCreatePost(false)} />
    </div>
  );
}
