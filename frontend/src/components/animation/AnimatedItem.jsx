import { motion } from "framer-motion";
import PropTypes from "prop-types";

const AnimatedItem = ({
  children,
  className = "",
  direction = "up",
  index = 0,
}) => {
  const delay = 0.05 + (index % 6) * 0.05;

  const initialPosition = {
    up: { y: 12, x: 0 },
    down: { y: -12, x: 0 },
    left: { y: 0, x: -12 },
    right: { y: 0, x: 12 },
  };

  return (
    <motion.div
      className={className}
      initial={{
        opacity: 0,
        ...initialPosition[direction],
      }}
      animate={{
        opacity: 1,
        x: 0,
        y: 0,
      }}
      transition={{
        duration: 0.35,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </motion.div>
  );
};

AnimatedItem.propTypes = {
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
  direction: PropTypes.oneOf(["up", "down", "left", "right"]),
  index: PropTypes.number,
};

export default AnimatedItem;
