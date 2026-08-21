import { motion } from "framer-motion";
import { FiHome, FiUser, FiUsers } from "react-icons/fi";

import NavItem from "./NavItem";
import { primaryNavigation } from "./navigation";

const icons = {
  home: <FiHome size={18} />,
  "watch-party": <FiUsers size={18} />,
  profile: <FiUser size={18} />,
};

const BottomNav = () => {
  return (
    <nav
      className="
        fixed bottom-2 left-1/2 z-40
        w-[calc(100%-0.75rem)]
        max-w-md
        -translate-x-1/2
        rounded-2xl
        border
        theme-border
        nav-shell
        px-1.5 py-1.5
        md:hidden
      "
      aria-label="Primary navigation"
    >
      <div className="grid grid-cols-3 gap-0.5">
        {primaryNavigation.map((item) => (
          <motion.div
            key={item.path}
            whileTap={{ scale: 0.95 }}
            className="min-w-0"
          >
            <NavItem
              label={item.label}
              path={item.path}
              icon={icons[item.icon]}
            />
          </motion.div>
        ))}
      </div>
    </nav>
  );
};

export default BottomNav;
