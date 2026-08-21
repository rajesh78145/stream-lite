import PropTypes from "prop-types";

import Navbar from "../navigation/Navbar";

const AppShell = ({ children, className = "" }) => {
  return (
    <div className="min-h-screen theme-bg theme-text">
      <Navbar />

      <main className={`relative min-h-[calc(100vh-4rem)] ${className}`}>
        {children}
      </main>
    </div>
  );
};

AppShell.propTypes = {
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
};

export default AppShell;
