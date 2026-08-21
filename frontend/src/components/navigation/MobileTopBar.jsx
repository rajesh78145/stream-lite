import { motion } from "framer-motion";
import { FiMoon, FiSun } from "react-icons/fi";
import { PiCrownBold } from "react-icons/pi";
import { useLocation, useNavigate } from "react-router-dom";

import { pageTitles } from "./navigation";
import { useTheme } from "../../context/ThemeContext";

const MobileTopBar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  const getPageTitle = () => {
    const pathname = location.pathname;

    if (pageTitles[pathname]) {
      return pageTitles[pathname];
    }

    if (pathname.startsWith("/watch-party/")) {
      return "Watch Party";
    }

    if (pathname.startsWith("/video/")) {
      return "Video";
    }

    if (pathname.startsWith("/watch/")) {
      return "Player";
    }

    return "Stream-Lite";
  };

  const pageTitle = getPageTitle();

  return (
    <header
      className="
        sticky top-0 z-40
        flex min-h-18 items-center
        border-b theme-border
        nav-shell
        px-5
        shadow-[0_6px_18px_rgba(0,0,0,0.08)]
        md:hidden
      "
    >
      <div className="grid w-full grid-cols-[1fr_auto_1fr] items-center">
        {/* Brand */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          onClick={() => navigate("/")}
          className="
            justify-self-start
            whitespace-nowrap
            text-base font-semibold
            tracking-[-0.01em]
            theme-text
          "
        >
          Stream-Lite
        </motion.button>

        {/* Current page */}
        <motion.div
          key={pageTitle}
          initial={{
            opacity: 0,
            y: 5,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: 0.22,
            ease: "easeOut",
          }}
          className="
            mx-4
            min-w-0
            max-w-32
            justify-self-center
            truncate
            text-sm
            font-semibold
            tracking-tight
            theme-text
          "
        >
          {pageTitle}
        </motion.div>

        {/* Right actions */}
        <div className="flex items-center justify-self-end">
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
              flex h-10 w-10
              items-center justify-center
              rounded-xl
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
            whileTap={{ scale: 0.9 }}
            onClick={() => navigate("/plans")}
            aria-label="View plans"
            className="
              flex h-10 w-10
              items-center justify-center
              rounded-xl
              text-[#FFEA66]
              transition
              hover:bg-[#FFEA66]/8
            "
          >
            <PiCrownBold size={18} />
          </motion.button>
        </div>
      </div>
    </header>
  );
};

export default MobileTopBar;
