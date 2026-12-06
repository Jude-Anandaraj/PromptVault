import { startTransition } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Plus, LogOut, UserRound, Tag, UsersRound, CircleUserRound, Compass } from "lucide-react";
import { useAuth } from "../context/AuthContext";
// Small WebP copies of the logo, sized for the navbar (2x for sharp screens).
import logo from "../assets/promptvault-logo-nav.webp";
import logo2x from "../assets/promptvault-logo-nav@2x.webp";
export default function Navbar() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.role === "admin";
  return (
    <header className="topbar">
      <div className="nav-inner">
        <Link to="/" className="brand" aria-label="PromptVault home">
          <img src={logo} srcSet={`${logo} 1x, ${logo2x} 2x`} width="88" height="48" alt="" className="brand-logo" />
        </Link>
        <nav>
          <NavLink to="/" end aria-label="Explore" title="Explore">
            <Compass size={16} /> <span className="nav-text">Explore</span>
          </NavLink>
          {user && (
            <NavLink to="/users" className="create-link" aria-label="Users" title="Users">
              <UsersRound size={16} /> <span className="nav-text">Users</span>
            </NavLink>
          )}
          {/* On phones only the icons show, so the links keep their names in aria-label and title. */}
          {user && (
            <NavLink to="/create" className="create-link" aria-label="Create prompt" title="Create prompt">
              <Plus size={16} /> <span className="nav-text">Create prompt</span>
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin/categories" className="create-link" aria-label="Categories" title="Categories">
              <Tag size={15} /> <span className="nav-text">Categories</span>
            </NavLink>
          )}
          {user && (
            <NavLink to="/profile" className="create-link" aria-label="My profile" title="My profile">
              <CircleUserRound size={16} /> <span className="nav-text">My profile</span>
            </NavLink>
          )}
        </nav>
        <div className="nav-user">
          {user ? (
            <>
              <Link to="/profile" className="user-label" title="My profile" aria-label={`My profile: ${user.name}`}>
                <UserRound size={15} /> <span className="user-name">{user.name}</span>
                {isAdmin && <span className="role-badge">Admin</span>}
              </Link>
              <button
                className="icon-button sign-out-button"
                title="Sign out"
                aria-label="Sign out"
                onClick={() => {
                  // React Router runs navigate() as a transition, so on its own it happens after
                  // signOut(). The members-only page would then see no user and redirect to the
                  // Sign In page. Running both together sends the user to Explore every time.
                  startTransition(() => {
                    signOut();
                    navigate("/");
                  });
                }}
              >
                <LogOut size={17} />
                <span className="sign-out-text">Sign out</span>
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="login-link">
                Sign In
              </Link>
              <Link to="/register" className="button button-small">
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
