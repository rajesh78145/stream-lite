import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FiDownload, FiPlay, FiUser, FiUsers } from "react-icons/fi";
import { PiCrownBold } from "react-icons/pi";
import { useNavigate } from "react-router-dom";

import AppShell from "../components/layout/AppShell";
import PageContainer from "../components/layout/PageContainer";
import { useAuth } from "../context/AuthContext";

import api from "../services/api";

const shortcuts = [
  {
    title: "Create Watch Party",
    description: "Watch together with friends",
    icon: <FiUsers size={21} />,
    path: "/watch-party",
  },
  {
    title: "Profile",
    description: "Manage your account",
    icon: <FiUser size={21} />,
    path: "/profile",
  },
  {
    title: "Downloads",
    description: "View your saved downloads",
    icon: <FiDownload size={21} />,
    path: "/profile",
  },
  {
    title: "Plans",
    description: "Explore premium plans",
    icon: <PiCrownBold size={21} />,
    path: "/plans",
    accent: true,
  },
];
const formatDuration = (seconds) => {
  const totalSeconds = Number(seconds) || 0;

  const minutes = Math.floor(totalSeconds / 60);
  const remainingSeconds = totalSeconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(
    remainingSeconds,
  ).padStart(2, "0")}`;
};
const Home = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [videos, setVideos] = useState([]);
  const [videosLoading, setVideosLoading] = useState(true);
  const [videosError, setVideosError] = useState("");

  const fullName =
    user?.user_metadata?.full_name || user?.email?.split("@")[0] || "there";
  useEffect(() => {
    let mounted = true;

    const loadVideos = async () => {
      try {
        setVideosLoading(true);
        setVideosError("");

        const response = await api.get("/videos");

        if (!mounted) {
          return;
        }

        const shuffleVideos = (items) => {
          const shuffled = [...items];

          for (let i = shuffled.length - 1; i > 0; i -= 1) {
            const j = Math.floor(Math.random() * (i + 1));

            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
          }

          return shuffled;
        };
        setVideos(shuffleVideos(response.data.videos || []));
      } catch (error) {
        if (!mounted) {
          return;
        }

        setVideosError(
          error?.response?.data?.message ||
            error?.message ||
            "Unable to load videos.",
        );
      } finally {
        if (mounted) {
          setVideosLoading(false);
        }
      }
    };

    loadVideos();

    return () => {
      mounted = false;
    };
  }, []);
  return (
    <AppShell>
      <PageContainer className="space-y-8 pb-28 md:pb-10">
        {/* Hero */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.4,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="
            relative overflow-hidden
            rounded-3xl
            border theme-border
            theme-surface
            p-6 sm:p-8 lg:p-10
          "
        >
          <div className="relative z-10 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#155EE4]">
              STREAM-LITE
            </p>

            <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
              Welcome, {fullName}
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-6 theme-text-secondary sm:text-base">
              Watch videos, download content, and create watch parties from one
              place.
            </p>

            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              whileHover={{ y: -1 }}
              onClick={() => navigate("/watch-party")}
              className="
                mt-6 inline-flex items-center gap-2
                rounded-xl
                border
                border-[#155EE4]/30
                bg-[#155EE4]/8
                px-5 py-3
                text-sm font-semibold
                text-[#155EE4]
                transition
                hover:bg-[#155EE4]/12
              "
            >
              <FiUsers size={17} />
              Create Watch Party
            </motion.button>
          </div>

          <div
            className="
              pointer-events-none absolute
              -right-20 -top-20
              h-52 w-52
              rounded-full
              border border-[#155EE4]/10
            "
          />

          <div
            className="
              pointer-events-none absolute
              -bottom-24 right-10
              h-36 w-36
              rounded-full
              border border-[#C50036]/8
            "
          />
        </motion.section>

        {/* Shortcuts */}
        <section>
          <div className="mb-4">
            <h2 className="text-xl font-semibold">Shortcuts</h2>

            <p className="mt-1 text-sm theme-text-secondary">
              Get where you need to go quickly.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {shortcuts.map((item) => (
              <motion.button
                key={item.title}
                type="button"
                initial={{
                  opacity: 0,
                  y: 10,
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                transition={{
                  duration: 0.25,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => navigate(item.path)}
                className="
                  group
                  min-w-0
                  rounded-2xl
                  border theme-border
                  theme-surface
                  p-4
                  text-left
                  transition
                  hover:shadow-(--nav-active-shadow)
                "
              >
                <div
                  className={[
                    "mb-4 flex h-10 w-10 items-center justify-center rounded-xl",
                    item.accent
                      ? "bg-[#FFEA66]/10 text-[#FFEA66]"
                      : "bg-black/5 dark:bg-white/5 theme-text",
                  ].join(" ")}
                >
                  {item.icon}
                </div>

                <h3 className="truncate text-sm font-semibold">{item.title}</h3>

                <p className="mt-1 line-clamp-2 text-xs leading-5 theme-text-secondary">
                  {item.description}
                </p>
              </motion.button>
            ))}
          </div>
        </section>

        {/* Videos */}
        <section>
          <div className="mb-4">
            <h2 className="text-xl font-semibold">Videos</h2>

            <p className="mt-1 text-sm theme-text-secondary">
              Explore available videos.
            </p>
          </div>

          {videosLoading && (
            <div
              className="
                          grid
                          grid-cols-1
                          gap-4
                          sm:grid-cols-2
                          lg:grid-cols-3
                          xl:grid-cols-4
                          2xl:grid-cols-5
                        "
            >
              {Array.from({ length: 8 }).map((_, index) => (
                <div
                  key={index}
                  className=" overflow-hidden rounded-2xl border theme-border theme-surface "
                >
                  <div className="aspect-video animate-pulse theme-input" />

                  <div className="space-y-2 p-4">
                    <div className="h-4 w-3/4 animate-pulse rounded theme-input" />
                    <div className="h-3 w-1/2 animate-pulse rounded theme-input" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {!videosLoading && videosError && (
            <div className="rounded-2xl border theme-border theme-surface p-6">
              <p className="text-sm text-[#C50036]">{videosError}</p>

              <button
                type="button"
                onClick={() => window.location.reload()}
                className="
          mt-4 rounded-xl
          border theme-border
          theme-input
          px-4 py-2
          text-sm font-medium
          theme-text
          transition
          theme-hover-bg
        "
              >
                Try again
              </button>
            </div>
          )}

          {!videosLoading && !videosError && videos.length === 0 && (
            <div className="rounded-2xl border theme-border theme-surface p-8 text-center">
              <p className="text-sm theme-text-secondary">
                No videos available yet.
              </p>
            </div>
          )}

          {!videosLoading && !videosError && videos.length > 0 && (
            <div
              className="
                          grid
                          grid-cols-1
                          gap-4
                          sm:grid-cols-2
                          lg:grid-cols-3
                          xl:grid-cols-4
                          2xl:grid-cols-5
                        "
            >
              {videos.map((video, index) => (
                <motion.button
                  key={video.id}
                  type="button"
                  initial={{
                    opacity: 0,
                    y: 12,
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  transition={{
                    duration: 0.32,
                    delay: 0.05 + (index % 8) * 0.05,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate(`/video/${video.id}`)}
                  className="
              group
              min-w-0
              overflow-hidden
              rounded-2xl
              border theme-border
              theme-surface
              text-left
              transition
              hover:shadow-(--nav-active-shadow)
            "
                >
                  <div
                    className="
                relative aspect-video
                overflow-hidden
                bg-black
              "
                  >
                    {video.thumbnail_url ? (
                      <img
                        src={video.thumbnail_url}
                        alt={video.title}
                        loading={index < 2 ? "eager" : "lazy"}
                        decoding="async"
                        fetchPriority={index < 2 ? "high" : "auto"}
                        className="
                                    h-full
                                    w-full
                                    object-cover
                                    transition-transform
                                    duration-300
                                    group-hover:scale-[1.03]
                                  "
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center theme-input">
                        <FiPlay size={24} className="theme-text-muted" />
                      </div>
                    )}

                    <div className="absolute bottom-3 right-3 rounded-md bg-black/75 px-2 py-1 text-xs font-medium text-white">
                      {formatDuration(video.duration)}
                    </div>

                    <div
                      className="
                  absolute inset-0
                  flex items-center justify-center
                  bg-black/10
                  opacity-0
                  transition-opacity
                  duration-200
                  group-hover:opacity-100
                "
                    >
                      <div
                        className="
                    flex h-11 w-11
                    items-center justify-center
                    rounded-full
                    border border-white/20
                    bg-black/70
                    text-white
                    shadow-lg
                    transition-transform
                    duration-200
                    group-hover:scale-105
                  "
                      >
                        <FiPlay size={17} />
                      </div>
                    </div>
                  </div>

                  <div className="p-4">
                    <h3 className="truncate text-sm font-semibold">
                      {video.title}
                    </h3>

                    <p className="mt-1 truncate text-xs theme-text-secondary">
                      {video.uploader_name}
                    </p>

                    <div className="mt-2 flex items-center gap-2 text-[11px] theme-text-muted">
                      <span className="capitalize">{video.platform}</span>

                      <span>•</span>

                      <span>{formatDuration(video.duration)}</span>
                    </div>
                  </div>
                </motion.button>
              ))}
            </div>
          )}
        </section>
      </PageContainer>
    </AppShell>
  );
};

export default Home;
