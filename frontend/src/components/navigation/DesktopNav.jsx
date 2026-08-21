import { motion } from "framer-motion";
import { FiHome, FiMoon, FiSun, FiUsers } from "react-icons/fi";
import { PiCrownBold } from "react-icons/pi";
import { useNavigate } from "react-router-dom";

import NavItem from "./NavItem";
import { primaryNavigation } from "./navigation";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";

const icons = {
  home: <FiHome size={17} />,
  "watch-party": <FiUsers size={17} />,
};

const DesktopNav = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const getInitials = (value = "") => {
    const text = value.trim();

    if (!text) {
      return "?";
    }

    const parts = text.split(/\s+/).filter(Boolean);

    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }

    return parts[0][0].toUpperCase();
  };

  const initials = getInitials(user?.user_metadata?.full_name || user?.email);

  return (
    <header className="sticky top-0 z-40 hidden md:block">
      <div className="nav-shell border-b theme-border">
        <div className="relative mx-auto flex h-16 max-w-7xl items-center px-6">
          {/* App name - left */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate("/")}
            className="shrink-0 text-base font-semibold tracking-tight theme-text"
          >
            Stream-Lite
          </motion.button>

          {/* Center navigation */}
          <nav
            className="absolute left-1/2 flex -translate-x-1/2 items-center gap-1"
            aria-label="Main navigation"
          >
            {primaryNavigation
              .filter((item) => item.path !== "/profile")
              .map((item) => (
                <NavItem
                  key={item.path}
                  label={item.label}
                  path={item.path}
                  icon={icons[item.icon]}
                />
              ))}

            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => navigate("/plans")}
              className="
                group relative flex h-10 items-center
                gap-2 rounded-lg px-3
                whitespace-nowrap
                text-sm font-medium
                text-[#FFEA66]
                transition-all duration-200
                hover:bg-[#FFEA66]/8
                active:scale-[0.96]
              "
              aria-label="View plans"
            >
              <PiCrownBold
                size={17}
                className="transition-transform duration-200 group-hover:-translate-y-px"
              />

              <span>Plans</span>
            </motion.button>
          </nav>

          {/* Theme + Profile - right */}
          <div className="ml-auto flex items-center gap-1">
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={toggleTheme}
              aria-label={
                theme === "dark"
                  ? "Switch to light theme"
                  : "Switch to dark theme"
              }
              className="
                flex h-10 w-10 items-center justify-center
                rounded-lg
                theme-text-secondary
                transition
                theme-hover-bg
                theme-link
              "
            >
              {theme === "dark" ? <FiSun size={18} /> : <FiMoon size={18} />}
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => navigate("/profile")}
              aria-label="Open profile"
              className="
                flex h-10 w-10 items-center justify-center
                rounded-full
                border theme-border
                theme-secondary
                text-xs font-semibold
                theme-text
                transition-all duration-200
                hover:shadow-(--nav-active-shadow)
              "
            >
              {initials}
            </motion.button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default DesktopNav;
