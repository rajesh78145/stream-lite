import { NavLink } from "react-router-dom";
import PropTypes from "prop-types";

const NavItem = ({ label, path, icon, onClick }) => {
  return (
    <NavLink
      to={path}
      onClick={onClick}
      className={({ isActive }) =>
        [
          "group relative flex min-w-0 items-center justify-center",
          "h-10 rounded-lg px-3",
          "whitespace-nowrap select-none",
          "transition-all duration-200",
          "active:scale-[0.96]",
          isActive
            ? "nav-item-active bg-[var(--nav-active-bg)] text-[var(--nav-active-text)]"
            : "text-[var(--nav-text)] hover:bg-[var(--nav-hover-bg)] hover:text-[var(--nav-hover-text)]",
        ].join(" ")
      }
    >
      {({ isActive }) => (
        <>
          <span className="flex min-w-0 items-center gap-2 whitespace-nowrap">
            <span
              aria-hidden="true"
              className="shrink-0 transition-transform duration-200 group-hover:-translate-y-px"
            >
              {icon}
            </span>

            <span className="whitespace-nowrap text-sm font-medium">
              {label}
            </span>
          </span>

          <span
            className={[
              "pointer-events-none absolute bottom-0 left-1/2",
              "h-px w-6 -translate-x-1/2",
              "bg-[var(--nav-indicator)]",
              "transition-all duration-200",
              isActive ? "scale-x-100 opacity-100" : "scale-x-0 opacity-0",
            ].join(" ")}
          />
        </>
      )}
    </NavLink>
  );
};

NavItem.propTypes = {
  label: PropTypes.string.isRequired,
  path: PropTypes.string.isRequired,
  icon: PropTypes.node.isRequired,
  onClick: PropTypes.func,
};

export default NavItem;
