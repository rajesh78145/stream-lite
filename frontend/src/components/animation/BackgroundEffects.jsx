import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

import { useTheme } from "../../context/ThemeContext";

const PARTICLE_COUNT = 32;

const particles = Array.from({ length: PARTICLE_COUNT }, (_, index) => ({
  id: index,
  left: `${(index * 37 + 7) % 100}%`,
  top: `${(index * 61 + 13) % 100}%`,
  size: 2 + (index % 4),
  duration: 10 + (index % 13),
  delay: index * 0.35,
  opacity: 0.18 + ((index * 11) % 38) / 100,
  direction: index % 2 === 0 ? "up" : "down",
}));

const shapes = [
  {
    id: 1,
    className: "left-[5%] top-[8%] h-28 w-28 rounded-[38%] bg-[#155EE4]/10",
    animate: {
      x: [0, 40, -20, 0],
      y: [0, 30, 60, 0],
      rotate: [0, 35, -18, 0],
      scale: [1, 1.16, 0.88, 1],
    },
    transition: {
      duration: 17,
      repeat: Infinity,
      ease: "easeInOut",
    },
  },
  {
    id: 2,
    className: "right-[8%] top-[15%] h-20 w-20 rounded-full bg-[#C50036]/8",
    animate: {
      x: [0, -35, 20, 0],
      y: [0, 45, 18, 0],
      rotate: [0, -50, 24, 0],
      scale: [1, 0.8, 1.14, 1],
    },
    transition: {
      duration: 14,
      repeat: Infinity,
      ease: "easeInOut",
    },
  },
  {
    id: 3,
    className: "left-[28%] top-[62%] h-24 w-40 rounded-[48%] bg-[#155EE4]/7",
    animate: {
      x: [0, 55, -25, 0],
      y: [0, -35, -60, 0],
      rotate: [0, -22, 32, 0],
      scale: [1, 1.12, 0.92, 1],
    },
    transition: {
      duration: 20,
      repeat: Infinity,
      ease: "easeInOut",
    },
  },
  {
    id: 4,
    className:
      "right-[25%] bottom-[12%] h-32 w-32 rounded-[32%] bg-[#C50036]/6",
    animate: {
      x: [0, -45, 30, 0],
      y: [0, -25, 40, 0],
      rotate: [0, 40, -30, 0],
      scale: [1, 0.86, 1.18, 1],
    },
    transition: {
      duration: 18,
      repeat: Infinity,
      ease: "easeInOut",
    },
  },
  {
    id: 5,
    className: "left-[50%] top-[18%] h-14 w-28 rounded-full bg-[#155EE4]/6",
    animate: {
      x: [0, 80, -40, 0],
      y: [0, 25, 55, 0],
      rotate: [0, 25, -18, 0],
      scale: [1, 1.2, 0.82, 1],
    },
    transition: {
      duration: 15,
      repeat: Infinity,
      ease: "easeInOut",
    },
  },
  {
    id: 6,
    className: "right-[5%] bottom-[35%] h-24 w-24 rounded-[42%] bg-[#C50036]/6",
    animate: {
      x: [0, -25, 35, 0],
      y: [0, 35, -20, 0],
      rotate: [0, -35, 18, 0],
      scale: [1, 1.1, 0.9, 1],
    },
    transition: {
      duration: 16,
      repeat: Infinity,
      ease: "easeInOut",
    },
  },
];

const BackgroundEffects = () => {
  const { theme } = useTheme();

  const isLight = theme === "light";

  const [mouse, setMouse] = useState({
    x: 0,
    y: 0,
  });

  const targetMouse = useRef({
    x: 0,
    y: 0,
  });

  const currentMouse = useRef({
    x: 0,
    y: 0,
  });

  useEffect(() => {
    const handleMouseMove = (event) => {
      const x = event.clientX / window.innerWidth - 0.5;

      const y = event.clientY / window.innerHeight - 0.5;

      targetMouse.current = {
        x,
        y,
      };
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    let animationFrame;

    const smoothMouse = () => {
      currentMouse.current.x +=
        (targetMouse.current.x - currentMouse.current.x) * 0.04;

      currentMouse.current.y +=
        (targetMouse.current.y - currentMouse.current.y) * 0.04;

      setMouse({
        x: currentMouse.current.x,
        y: currentMouse.current.y,
      });

      animationFrame = requestAnimationFrame(smoothMouse);
    };

    animationFrame = requestAnimationFrame(smoothMouse);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);

      cancelAnimationFrame(animationFrame);
    };
  }, []);

  const particleColor = isLight ? "#155EE4" : "#ffffff";

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {/* Base */}
      <div
        className={
          isLight
            ? "absolute inset-0 bg-[#f4f7fb]"
            : "absolute inset-0 bg-black"
        }
      />

      {/* Ambient lights */}
      <motion.div
        className={
          isLight
            ? "absolute left-[-140px] top-[-140px] h-[26rem] w-[26rem] rounded-full bg-[#155EE4]/10 blur-[110px]"
            : "absolute left-[-120px] top-[-120px] h-80 w-80 rounded-full bg-[#155EE4]/12 blur-3xl"
        }
        animate={{
          x: [0, 55, -20, 0],
          y: [0, 40, 70, 0],
          scale: [1, 1.08, 0.95, 1],
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      <motion.div
        className={
          isLight
            ? "absolute bottom-[-150px] right-[-140px] h-[28rem] w-[28rem] rounded-full bg-[#C50036]/7 blur-[120px]"
            : "absolute bottom-[-140px] right-[-120px] h-96 w-96 rounded-full bg-[#C50036]/10 blur-3xl"
        }
        animate={{
          x: [0, -45, 30, 0],
          y: [0, -25, -55, 0],
          scale: [1, 0.94, 1.1, 1],
        }}
        transition={{
          duration: 21,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* Interactive shapes */}
      {shapes.map((shape, index) => {
        const mouseStrength = 18 + index * 3;

        return (
          <motion.div
            key={shape.id}
            className={`absolute blur-[1px] ${shape.className}`}
            animate={{
              ...shape.animate,

              x: [...(Array.isArray(shape.animate.x) ? shape.animate.x : [0])],
              y: [...(Array.isArray(shape.animate.y) ? shape.animate.y : [0])],
            }}
            transition={shape.transition}
            style={{
              translateX: mouse.x * mouseStrength,
              translateY: mouse.y * mouseStrength,
            }}
          />
        );
      })}

      {/* Moving particles */}
      {particles.map((particle) => (
        <span
          key={particle.id}
          className={
            particle.direction === "up"
              ? "absolute rounded-full animate-particle-up"
              : "absolute rounded-full animate-particle-down"
          }
          style={{
            left: particle.left,
            top: particle.top,
            width: `${particle.size}px`,
            height: `${particle.size}px`,
            animationDuration: `${particle.duration}s`,
            animationDelay: `${particle.delay}s`,
            backgroundColor: particleColor,
            opacity: isLight ? particle.opacity * 0.75 : particle.opacity,
          }}
        />
      ))}

      {/* Interactive light points */}
      <motion.span
        className="absolute left-[12%] top-[70%] h-1.5 w-1.5 rounded-full bg-[#155EE4]"
        animate={{
          x: [0, 120, 0],
          y: [0, -70, 0],
          scale: [1, 1.5, 1],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        style={{
          translateX: mouse.x * 45,
          translateY: mouse.y * 45,
          opacity: isLight ? 0.5 : 0.85,
        }}
      />

      <motion.span
        className="absolute left-[72%] top-[30%] h-1.5 w-1.5 rounded-full bg-[#155EE4]"
        animate={{
          x: [0, -100, 0],
          y: [0, 80, 0],
          scale: [1, 1.35, 1],
        }}
        transition={{
          duration: 11,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        style={{
          translateX: mouse.x * -35,
          translateY: mouse.y * -35,
          opacity: isLight ? 0.45 : 0.8,
        }}
      />

      {/* Shine */}
      <div
        className={
          isLight
            ? "absolute left-[-30%] top-[24%] h-px w-[30%] bg-[#155EE4]/45 blur-[1px] animate-shine-one"
            : "absolute left-[-30%] top-[25%] h-px w-[28%] bg-[#155EE4]/55 blur-[1px] animate-shine-one"
        }
      />

      <div
        className={
          isLight
            ? "absolute left-[-25%] top-[66%] h-px w-[24%] bg-[#C50036]/35 blur-[1px] animate-shine-two"
            : "absolute left-[-25%] top-[65%] h-px w-[22%] bg-[#C50036]/45 blur-[1px] animate-shine-two"
        }
      />

      {/* Rings */}
      <motion.div
        className={
          isLight
            ? "absolute left-[18%] top-[24%] h-48 w-48 rounded-full border border-[#155EE4]/12"
            : "absolute left-[20%] top-[25%] h-44 w-44 rounded-full border border-[#155EE4]/8"
        }
        animate={{
          x: [0, 40, -20, 0],
          y: [0, -25, 30, 0],
          scale: [1, 1.12, 0.92, 1],
          rotate: [0, 18, -12, 0],
        }}
        transition={{
          duration: 14,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        style={{
          translateX: mouse.x * 25,
          translateY: mouse.y * 25,
        }}
      />

      <motion.div
        className={
          isLight
            ? "absolute bottom-[16%] right-[17%] h-60 w-60 rounded-full border border-[#C50036]/10"
            : "absolute bottom-[18%] right-[18%] h-56 w-56 rounded-full border border-[#C50036]/7"
        }
        animate={{
          x: [0, -35, 25, 0],
          y: [0, 20, -30, 0],
          scale: [1, 0.9, 1.1, 1],
          rotate: [0, -15, 10, 0],
        }}
        transition={{
          duration: 17,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        style={{
          translateX: mouse.x * -22,
          translateY: mouse.y * -22,
        }}
      />
    </div>
  );
};

export default BackgroundEffects;
