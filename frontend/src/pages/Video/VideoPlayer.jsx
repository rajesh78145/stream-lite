import { useEffect, useRef, useState } from "react";
import {
  FiChevronLeft,
  FiChevronRight,
  FiMaximize,
  FiMinimize,
  FiPause,
  FiPlay,
  FiRotateCcw,
  FiRotateCw,
  FiSettings,
  FiVolume2,
  FiVolumeX,
} from "react-icons/fi";

import PlayerAd from "./components/PlayerAd";
import api from "../../services/api";

const SEEK_SECONDS = 10;
const CONTROL_HIDE_DELAY = 2000;
const DOUBLE_TAP_DELAY = 300;

const formatTime = (seconds) => {
  if (!Number.isFinite(seconds)) {
    return "00:00";
  }

  const totalSeconds = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(totalSeconds / 60);
  const remainingSeconds = totalSeconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(
    remainingSeconds,
  ).padStart(2, "0")}`;
};

const VideoPlayer = ({
  videoUrl,
  title,
  poster,
  onPrevious,
  autoPlay = true,
  onNext,
  hasPrevious = false,
  hasNext = false,
  controlsEnabled = true,
  fullscreenEnabled = true,
  fillContainer = false,
  syncPlaying = null,
  syncCurrentTime = null,
  onPlayStateChange,
  onSeek,
}) => {
  const videoRef = useRef(null);
  const containerRef = useRef(null);
  const lastTimeUpdateRef = useRef(0);

  const hideTimerRef = useRef(null);
  const tapTimerRef = useRef(null);
  const lastTapRef = useRef({
    time: 0,
    side: null,
  });
  const syncingRef = useRef(false);
  const controlInteractionRef = useRef(false);
  const localPlayRequestRef = useRef(false);

  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);

  const [fullscreen, setFullscreen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [mouseActive, setMouseActive] = useState(true);

  const [openMenu, setOpenMenu] = useState(null);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [playerFeedback, setPlayerFeedback] = useState(null);

  const [playbackUnlocked, setPlaybackUnlocked] = useState(controlsEnabled);

  const [adsEnabled, setAdsEnabled] = useState(false);
  const [showPlayerAd, setShowPlayerAd] = useState(false);

  const feedbackTimerRef = useRef(null);

  const clearHideTimer = () => {
    if (hideTimerRef.current) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  };

  const clearTapTimer = () => {
    if (tapTimerRef.current) {
      window.clearTimeout(tapTimerRef.current);
      tapTimerRef.current = null;
    }
  };

  const showPlayerFeedback = (icon, text, side = "center") => {
    setPlayerFeedback({
      icon,
      text,
      side,
    });

    if (feedbackTimerRef.current) {
      window.clearTimeout(feedbackTimerRef.current);
    }

    feedbackTimerRef.current = window.setTimeout(() => {
      setPlayerFeedback(null);
    }, 800);
  };

  const scheduleHideControls = () => {
    clearHideTimer();

    hideTimerRef.current = window.setTimeout(() => {
      setControlsVisible(false);
      setMouseActive(false);
    }, CONTROL_HIDE_DELAY);
  };

  const showControls = () => {
    setControlsVisible(true);
    setMouseActive(true);

    if (playing) {
      scheduleHideControls();
    }
  };

  const handleControlInteraction = (event) => {
    event.stopPropagation();

    controlInteractionRef.current = true;

    showControls();

    window.setTimeout(() => {
      controlInteractionRef.current = false;
    }, 400);
  };

  const unlockPlayback = async () => {
    const video = videoRef.current;

    if (!video) {
      return;
    }

    try {
      video.muted = true;

      await video.play();

      video.pause();
      video.currentTime = syncCurrentTime || 0;
      video.muted = false;

      setPlaybackUnlocked(true);

      if (syncPlaying === true) {
        await video.play();
      }
    } catch (error) {
      console.error("Unable to unlock synchronized playback:", error);
    }
  };
  const togglePlay = async () => {
    if (!controlsEnabled) {
      return;
    }

    const video = videoRef.current;

    if (!video) {
      return;
    }

    const nextPlaying = video.paused;

    try {
      if (nextPlaying) {
        // Start the host's local player immediately.
        await video.play();

        // Then broadcast the state to the Watch Party.
        onPlayStateChange?.(true, video.currentTime);
      } else {
        video.pause();

        // Broadcast pause.
        onPlayStateChange?.(false, video.currentTime);
      }
    } catch (error) {
      if (error?.name !== "AbortError") {
        console.error("Video playback error:", error);
      }
    }

    showControls();
  };

  const seekBy = (seconds) => {
    if (!controlsEnabled) {
      return;
    }

    const video = videoRef.current;

    if (!video) {
      return;
    }

    const nextTime = Math.max(
      0,
      Math.min(video.duration || 0, video.currentTime + seconds),
    );

    video.currentTime = nextTime;
    setCurrentTime(nextTime);

    onSeek?.(nextTime);

    showControls();
  };

  const handleProgressInput = (event) => {
    if (!controlsEnabled) {
      return;
    }

    const video = videoRef.current;

    if (!video) {
      return;
    }

    const value = Number(event.target.value);

    video.currentTime = value;
    setCurrentTime(value);

    onSeek?.(value);

    showControls();
  };

  const handleVolumeChange = (event) => {
    const nextVolume = Number(event.target.value);

    setVolume(nextVolume);

    const video = videoRef.current;

    if (!video) {
      return;
    }

    video.volume = nextVolume;

    if (nextVolume > 0) {
      video.muted = false;
      setMuted(false);
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;

    if (!video) {
      return;
    }

    const nextMuted = !video.muted;

    video.muted = nextMuted;
    setMuted(nextMuted);

    showControls();
  };

  const toggleFullscreen = async () => {
    const container = containerRef.current;

    if (!container) {
      return;
    }

    try {
      if (!document.fullscreenElement) {
        await container.requestFullscreen();

        if (window.innerWidth <= 768 && screen.orientation?.lock) {
          try {
            await screen.orientation.lock("landscape");
          } catch {
            // Some mobile browsers do not allow orientation lock.
          }
        }
      } else {
        await document.exitFullscreen();
      }
    } catch (error) {
      console.error("Fullscreen error:", error);
    }

    showControls();
  };

  const handleVideoSurfaceTap = (event) => {
    if (controlInteractionRef.current) {
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();

    const side = event.clientX - rect.left < rect.width / 2 ? "left" : "right";

    // Second tap before the first tap timer finishes = double tap.
    if (lastTapRef.current.side === side && tapTimerRef.current) {
      clearTapTimer();

      const isRewind = side === "left";

      seekBy(isRewind ? -SEEK_SECONDS : SEEK_SECONDS);

      showPlayerFeedback(
        isRewind ? <FiRotateCcw size={30} /> : <FiRotateCw size={30} />,
        "10 seconds",
        isRewind ? "left" : "right",
      );

      lastTapRef.current = {
        time: 0,
        side: null,
      };

      return;
    }

    lastTapRef.current = {
      time: 0,
      side,
    };

    clearTapTimer();

    // Normal tap.
    showControls();

    tapTimerRef.current = window.setTimeout(() => {
      lastTapRef.current = {
        time: 0,
        side: null,
      };
      tapTimerRef.current = null;
    }, DOUBLE_TAP_DELAY);
  };

  const closePlayerAd = async () => {
    setShowPlayerAd(false);

    const video = videoRef.current;

    if (!video) {
      return;
    }

    try {
      await video.play();
    } catch (error) {
      console.error("Unable to resume video:", error);
    }
  };

  useEffect(() => {
    const video = videoRef.current;

    if (!video) {
      return;
    }

    const handleLoadedMetadata = () => {
      setDuration(video.duration || 0);
      setCurrentTime(video.currentTime || 0);
      setVolume(video.volume);
    };

    const handleTimeUpdate = () => {
      const now = performance.now();

      if (now - lastTimeUpdateRef.current < 250) {
        return;
      }

      lastTimeUpdateRef.current = now;
      setCurrentTime(video.currentTime);
    };

    const handlePlay = () => {
      setPlaying(true);
      scheduleHideControls();
    };

    const handlePause = () => {
      setPlaying(false);
      setControlsVisible(true);
      clearHideTimer();
    };

    const handleEnded = () => {
      setPlaying(false);
      setControlsVisible(true);
      clearHideTimer();
    };

    video.addEventListener("loadedmetadata", handleLoadedMetadata);
    video.addEventListener("timeupdate", handleTimeUpdate);
    video.addEventListener("play", handlePlay);
    video.addEventListener("pause", handlePause);
    video.addEventListener("ended", handleEnded);

    return () => {
      video.removeEventListener("loadedmetadata", handleLoadedMetadata);
      video.removeEventListener("timeupdate", handleTimeUpdate);
      video.removeEventListener("play", handlePlay);
      video.removeEventListener("pause", handlePause);
      video.removeEventListener("ended", handleEnded);

      clearHideTimer();
    };
  }, []);

  useEffect(() => {
    const handleFullscreenChange = () => {
      const active = Boolean(document.fullscreenElement);

      setFullscreen(fullscreenEnabled && active);

      if (!active && screen.orientation?.unlock) {
        try {
          screen.orientation.unlock();
        } catch {
          // Browser may not support unlocking.
        }
      }

      showControls();
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, [fullscreenEnabled]);

  useEffect(() => {
    const handleOutsideMenu = (event) => {
      if (!event.target.closest("[data-player-menu]")) {
        setOpenMenu(null);
      }
    };

    document.addEventListener("pointerdown", handleOutsideMenu);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideMenu);
    };
  }, []);

  useEffect(() => {
    const handleKeyboard = (event) => {
      if (!controlsEnabled) {
        return;
      }

      const tagName = event.target?.tagName?.toLowerCase();

      if (
        tagName === "input" ||
        tagName === "textarea" ||
        tagName === "select" ||
        event.target?.isContentEditable
      ) {
        return;
      }

      switch (event.key.toLowerCase()) {
        case " ":
          event.preventDefault();
          togglePlay();
          break;

        case "arrowleft":
          event.preventDefault();
          seekBy(-SEEK_SECONDS);

          showPlayerFeedback(<FiRotateCcw size={28} />, "10 seconds", "left");
          break;

        case "arrowright":
          event.preventDefault();
          seekBy(SEEK_SECONDS);

          showPlayerFeedback(<FiRotateCw size={28} />, "10 seconds", "right");
          break;

        case "arrowup":
          event.preventDefault();

          setVolume((current) => {
            const next = Math.min(current + 0.1, 1);

            if (videoRef.current) {
              videoRef.current.volume = next;
              videoRef.current.muted = false;
            }

            setMuted(false);

            return next;
          });

          showControls();
          break;

        case "arrowdown":
          event.preventDefault();

          setVolume((current) => {
            const next = Math.max(current - 0.1, 0);

            if (videoRef.current) {
              videoRef.current.volume = next;

              if (next === 0) {
                videoRef.current.muted = true;
                setMuted(true);
              }
            }
            return next;
          });

          showControls();
          break;

        case "m":
          event.preventDefault();
          toggleMute();
          break;

        case "f":
          if (!fullscreenEnabled) {
            break;
          }

          event.preventDefault();
          toggleFullscreen();
          break;

        case "escape":
          if (document.fullscreenElement) {
            document.exitFullscreen();
          }
          break;

        case "home":
          event.preventDefault();

          if (videoRef.current) {
            videoRef.current.currentTime = 0;
          }

          break;

        case "end":
          event.preventDefault();

          if (videoRef.current?.duration) {
            videoRef.current.currentTime = videoRef.current.duration;
          }

          break;

        case "0":
          if (videoRef.current) {
            videoRef.current.currentTime = 0;
          }

          break;

        case "5":
          if (videoRef.current?.duration) {
            videoRef.current.currentTime = videoRef.current.duration * 0.5;
          }

          break;

        case "9":
          if (videoRef.current?.duration) {
            videoRef.current.currentTime = videoRef.current.duration * 0.9;
          }

          break;

        default:
          return;
      }

      showControls();
    };

    window.addEventListener("keydown", handleKeyboard);

    return () => {
      window.removeEventListener("keydown", handleKeyboard);
    };
  }, []);

  useEffect(() => {
    let mounted = true;

    const loadUserPlan = async () => {
      try {
        const response = await api.get("/profile/preferences");

        if (!mounted) {
          return;
        }

        const planName = response.data?.preferences?.plans?.name || "Free";

        setAdsEnabled(planName === "Free" || planName === "Bronze");
      } catch (error) {
        console.error("Unable to load user plan:", error);

        // Safe fallback for the ad requirement.
        if (mounted) {
          setShowPlayerAd(true);
        }
      }
    };

    loadUserPlan();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!adsEnabled) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      const video = videoRef.current;

      if (video && !video.paused) {
        video.pause();
      }

      setShowPlayerAd(true);
    }, 30000);

    return () => {
      window.clearTimeout(timer);
    };
  }, [adsEnabled]);

  useEffect(() => {
    const video = videoRef.current;

    if (!video) {
      return;
    }

    if (
      Number.isFinite(syncCurrentTime) &&
      Math.abs(video.currentTime - syncCurrentTime) > 0.3
    ) {
      syncingRef.current = true;
      video.currentTime = syncCurrentTime;
      setCurrentTime(syncCurrentTime);

      window.setTimeout(() => {
        syncingRef.current = false;
      }, 0);
    }

    if (syncPlaying === true && video.paused) {
      if (!playbackUnlocked) {
        return;
      }

      syncingRef.current = true;

      video
        .play()
        .catch((error) => {
          if (error?.name !== "AbortError") {
            console.error("Unable to sync video playback:", error);
          }
        })
        .finally(() => {
          syncingRef.current = false;
        });
    }

    if (
      syncPlaying === false &&
      !video.paused &&
      !localPlayRequestRef.current
    ) {
      syncingRef.current = true;
      video.pause();
      syncingRef.current = false;
    }
  }, [syncPlaying, syncCurrentTime, playbackUnlocked]);

  const containerClasses = fullscreen
    ? `
    fixed
    inset-0
    z-[9999]
    flex
    h-[100dvh]
    w-[100dvw]
    items-center
    justify-center
    overflow-hidden
    rounded-none
    bg-black
  `
    : `
    relative
    w-full
    ${fillContainer ? "h-full" : ""}
    overflow-hidden
    rounded-2xl
    bg-black
    sm:rounded-3xl
  `;
  const videoClasses = fullscreen
    ? `
    h-[100dvh]
    w-[100dvw]
    max-h-full
    max-w-full
    object-contain
    bg-black
  `
    : fillContainer
      ? `
      block
      h-full
      w-full
      object-contain
      bg-black
    `
      : `
      block
      aspect-video
      min-h-64
      w-full
      bg-black
      object-contain
      sm:min-h-72
      md:min-h-80
      lg:min-h-0
    `;
  return (
    <section
      ref={containerRef}
      onMouseEnter={showControls}
      onMouseMove={showControls}
      onTouchStart={showControls}
      className={`
    ${containerClasses}
    ${mouseActive ? "cursor-default" : "cursor-none"}
  `}
    >
      <video
        ref={videoRef}
        src={videoUrl}
        poster={poster}
        playsInline
        autoPlay={autoPlay}
        preload="auto"
        decoding="async"
        onPointerUp={(event) => {
          if (event.pointerType === "touch" || event.pointerType === "mouse") {
            handleVideoSurfaceTap(event);
          }
        }}
        onContextMenu={(event) => event.preventDefault()}
        onDragStart={(event) => event.preventDefault()}
        style={{
          WebkitTouchCallout: "none",
        }}
        className={videoClasses}
      />

      {!controlsEnabled && !playbackUnlocked && (
        <button
          type="button"
          onClick={unlockPlayback}
          className="
      absolute
      inset-0
      z-40
      flex
      items-center
      justify-center
      bg-black/30
      backdrop-blur-[2px]
    "
        >
          <span
            className="
        rounded-full
        bg-white
        px-5
        py-3
        text-sm
        font-semibold
        text-black
        shadow-xl
        transition
        active:scale-95
      "
          >
            Tap to sync playback
          </span>
        </button>
      )}
      {adsEnabled && showPlayerAd && <PlayerAd onClose={closePlayerAd} />}
      {controlsEnabled && controlsVisible && (
        <>
          {/* Top title */}
          <div
            onPointerDown={handleControlInteraction}
            onTouchStart={(event) => {
              event.stopPropagation();
              handleControlInteraction(event);
            }}
            onTouchEnd={(event) => {
              event.stopPropagation();
            }}
            className="
                      pointer-events-none
                      absolute
                      inset-x-0
                      top-0
                      z-30
                      bg-linear-to-b
                    from-black/80
                      to-transparent
                      px-4
                      pb-7
                      pt-3
                      sm:px-6
                      sm:pb-8
                      sm:pt-4
                      "
          >
            <h2
              className="
                truncate
                text-sm
                font-semibold
                text-white
                sm:text-base
              "
            >
              {title}
            </h2>
          </div>

          {/* Center controls */}
          <div
            onPointerDown={handleControlInteraction}
            onTouchStart={(event) => {
              event.stopPropagation();
              handleControlInteraction(event);
            }}
            onTouchEnd={(event) => {
              event.stopPropagation();
            }}
            className="
              pointer-events-none
              absolute
              inset-0
              z-30
              flex
              items-center
              justify-center
              gap-5
              sm:gap-8
            "
          >
            <button
              type="button"
              disabled={!hasPrevious}
              onPointerDown={(event) => {
                event.stopPropagation();
              }}
              onClick={(event) => {
                event.stopPropagation();
                onPrevious?.();
              }}
              className="
                pointer-events-auto
                flex
                h-14
                w-14
                shrink-0
                touch-manipulation
                items-center
                justify-center
                rounded-full
                bg-black/65
                text-white
                transition
                active:scale-95
                disabled:cursor-not-allowed
                disabled:opacity-30
                sm:h-16
                sm:w-16
              "
              aria-label="Previous video"
            >
              <FiChevronLeft size={25} />
            </button>

            <button
              type="button"
              onPointerDown={(event) => {
                event.stopPropagation();
              }}
              onClick={(event) => {
                event.stopPropagation();
                togglePlay();
              }}
              className="
                pointer-events-auto
                flex
                h-18
                w-18
                shrink-0
                touch-manipulation
                items-center
                justify-center
                rounded-full
                bg-white
                text-black
                shadow-xl
                transition
                active:scale-95
                sm:h-20
                sm:w-20
              "
              aria-label={playing ? "Pause" : "Play"}
            >
              {playing ? (
                <FiPause size={27} />
              ) : (
                <FiPlay size={29} className="ml-0.5" />
              )}
            </button>

            <button
              type="button"
              disabled={!hasNext}
              onPointerDown={(event) => {
                event.stopPropagation();
              }}
              onClick={(event) => {
                event.stopPropagation();
                onNext?.();
              }}
              className="
                pointer-events-auto
                flex
                h-14
                w-14
                shrink-0
                touch-manipulation
                items-center
                justify-center
                rounded-full
                bg-black/65
                text-white
                transition
                active:scale-95
                disabled:cursor-not-allowed
                disabled:opacity-30
                sm:h-16
                sm:w-16
              "
              aria-label="Next video"
            >
              <FiChevronRight size={25} />
            </button>
          </div>

          {/* Bottom controls */}
          <div
            onPointerDown={handleControlInteraction}
            onTouchStart={(event) => {
              event.stopPropagation();
              handleControlInteraction(event);
            }}
            onTouchEnd={(event) => {
              event.stopPropagation();
            }}
            className="
                        pointer-events-none
                        absolute
                        inset-x-0
                        bottom-0
                        z-20
                        bg-linear-to-t
                        from-black
                        via-black/80
                        to-transparent
                         px-2.5
                        pb-2.5
                        pt-6
                        sm:px-5
                        sm:pb-4
                        sm:pt-8
                      "
          >
            <div
              className="
                          pointer-events-auto
                          mb-1.5
                          flex
                          items-center
                          gap-1.5
                          sm:mb-2
                          sm:gap-2
                        "
            >
              <span className="w-10 shrink-0 text-[11px] text-white/85">
                {formatTime(currentTime)}
              </span>

              <input
                type="range"
                min="0"
                max={duration || 0}
                step="0.01"
                value={currentTime}
                onInput={handleProgressInput}
                className="
                  min-w-0
                  flex-1
                  cursor-pointer
                  accent-[#155EE4]
                "
                aria-label="Video progress"
              />

              <span className="w-10 shrink-0 text-right text-[11px] text-white/85">
                {formatTime(duration)}
              </span>
            </div>

            <div
              onPointerDown={handleControlInteraction}
              onTouchStart={handleControlInteraction}
              className="
                          pointer-events-auto
                          flex
                          min-w-0
                          items-center
                          gap-0.5
                          sm:gap-2
                        "
            >
              <button
                type="button"
                onClick={() => seekBy(-SEEK_SECONDS)}
                className="
                  flex
                  h-9
                  w-9
                  shrink-0
                  touch-manipulation
                  items-center
                  justify-center
                  rounded-lg
                  text-white
                  transition
                  active:bg-white/15
                  hover:bg-white/10
                "
                aria-label="Rewind 10 seconds"
              >
                <FiRotateCcw size={18} />
              </button>

              <button
                type="button"
                onClick={togglePlay}
                className="
                  flex
                  h-9
                  w-9
                  shrink-0
                  touch-manipulation
                  items-center
                  justify-center
                  rounded-lg
                  text-white
                  transition
                  active:bg-white/15
                  hover:bg-white/10
                "
                aria-label={playing ? "Pause" : "Play"}
              >
                {playing ? <FiPause size={19} /> : <FiPlay size={19} />}
              </button>

              <button
                type="button"
                onClick={() => seekBy(SEEK_SECONDS)}
                className="
                  flex
                  h-9
                  w-9
                  shrink-0
                  touch-manipulation
                  items-center
                  justify-center
                  rounded-lg
                  text-white
                  transition
                  active:bg-white/15
                  hover:bg-white/10
                "
                aria-label="Forward 10 seconds"
              >
                <FiRotateCw size={18} />
              </button>

              <div
                className="
                            group/volume
                            relative
                            hidden
                            items-center
                            md:flex
                          "
              >
                <button
                  type="button"
                  onClick={toggleMute}
                  className="
                              flex
                              h-9
                              w-9
                              shrink-0
                              items-center
                              justify-center
                              rounded-lg
                              text-white
                              transition
                              hover:bg-white/10
                            "
                  aria-label={muted ? "Unmute" : "Mute"}
                >
                  {muted || volume === 0 ? (
                    <FiVolumeX size={19} />
                  ) : (
                    <FiVolume2 size={19} />
                  )}
                </button>

                <div
                  className="
                              grid
                              w-0
                              overflow-hidden
                              transition-all
                              duration-200
                              group-hover/volume:w-20
                              group-hover/volume:ml-1
                            "
                >
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={muted ? 0 : volume}
                    onChange={handleVolumeChange}
                    className="
                                w-20
                                cursor-pointer
                                accent-[#155EE4]
                              "
                    aria-label="Volume"
                  />
                </div>
              </div>

              <div
                className="
                          relative
                          ml-auto
                          flex
                          shrink-0
                          items-center
                          gap-1
                        "
                data-player-menu
              >
                <button
                  type="button"
                  onClick={() => {
                    clearHideTimer();
                    setControlsVisible(true);

                    setOpenMenu((current) =>
                      current === "quality" || current === "speed"
                        ? null
                        : "quality",
                    );
                  }}
                  className="
                              flex
                              h-9
                              w-9
                              shrink-0
                              touch-manipulation
                              items-center
                              justify-center
                              rounded-lg
                              text-white
                              transition
                              active:bg-white/15
                              hover:bg-white/10
                            "
                  aria-label="Video settings"
                >
                  <FiSettings size={18} />
                </button>

                {fullscreenEnabled && (
                  <button
                    type="button"
                    onClick={toggleFullscreen}
                    className="
                                flex
                                h-9
                                w-9
                                shrink-0
                                touch-manipulation
                                items-center
                                justify-center
                                rounded-lg
                                text-white
                                transition
                                active:bg-white/15
                                hover:bg-white/10
                              "
                    aria-label={fullscreen ? "Exit fullscreen" : "Fullscreen"}
                  >
                    {fullscreen ? (
                      <FiMinimize size={19} />
                    ) : (
                      <FiMaximize size={19} />
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>
        </>
      )}
      {playerFeedback && (
        <div
          className={`
                      pointer-events-none
                      absolute
                      inset-y-0
                      z-40
                      flex
                      w-1/3
                      items-center
                      justify-center
                      ${
                        playerFeedback.side === "left"
                          ? "left-0"
                          : playerFeedback.side === "right"
                            ? "right-0"
                            : "left-1/2 -translate-x-1/2"
                      }
                    `}
        >
          <div
            className="
                        flex
                        flex-col
                        items-center
                        justify-center
                        gap-1.5
                        rounded-full
                        bg-black/45
                        px-5
                        py-4
                        text-white
                        shadow-xl
                        backdrop-blur-sm
                      "
          >
            {playerFeedback.icon}

            <span className="text-xs font-semibold">{playerFeedback.text}</span>
          </div>
        </div>
      )}
      {["settings", "quality", "speed"].includes(openMenu) && (
        <div
          className="
                      pointer-events-auto
                      absolute
                      bottom-14
                      right-2
                      z-100
                      w-64
                      max-w-[85vw]
                      overflow-hidden
                      rounded-xl
                      border
                      border-white/10
                      bg-black/95
                      text-white
                      shadow-2xl
                      backdrop-blur-md
                      sm:right-5
                    "
          data-player-menu
        >
          {/* Tabs */}
          <div className="flex border-b border-white/10">
            <button
              type="button"
              onClick={() => setOpenMenu("quality")}
              className={`
                          flex-1
                          px-3
                          py-2.5
                          text-xs
                          font-semibold
                          transition
                          ${
                            openMenu === "quality"
                              ? "border-b-2 border-[#155EE4] text-white"
                              : "text-white/50 hover:text-white"
                          }
                        `}
            >
              Quality
            </button>

            <button
              type="button"
              onClick={() => setOpenMenu("speed")}
              className={`
                          flex-1
                          px-3
                          py-2.5
                          text-xs
                          font-semibold
                          transition
                          ${
                            openMenu === "speed"
                              ? "border-b-2 border-[#155EE4] text-white"
                              : "text-white/50 hover:text-white"
                          }
                        `}
            >
              Speed
            </button>
          </div>

          {/* Quality tab */}
          {openMenu === "quality" && (
            <div
              className="
                          max-h-32
                          overflow-y-auto
                          p-3
                        "
            >
              <p className="text-xs leading-5 text-white/60">
                Quality selection is not available for this video.
              </p>
            </div>
          )}

          {/* Speed tab */}
          {openMenu === "speed" && (
            <div
              className="
                          max-h-32
                          overflow-y-auto
                          p-3
                        "
            >
              <div className="grid grid-cols-3 gap-1.5">
                {[0.5, 0.75, 1, 1.25, 1.5, 1.75, 2].map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => {
                      const video = videoRef.current;

                      setPlaybackRate(rate);
                      setOpenMenu(null);

                      if (video) {
                        video.playbackRate = rate;
                      }

                      showControls();
                    }}
                    className={`
                                rounded-lg
                                px-2
                                py-2
                                text-[11px]
                                font-medium
                                transition
                                ${
                                  playbackRate === rate
                                    ? "bg-[#155EE4] text-white"
                                    : "text-white/70 hover:bg-white/10 hover:text-white"
                                }
                              `}
                  >
                    {rate}×
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};

export default VideoPlayer;
