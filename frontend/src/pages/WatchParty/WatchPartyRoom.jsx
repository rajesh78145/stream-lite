import { useEffect, useRef, useState, useCallback } from "react";
import {
  FiCamera,
  FiCameraOff,
  FiChevronLeft,
  FiChevronRight,
  FiCopy,
  FiMaximize,
  FiMessageCircle,
  FiMic,
  FiMicOff,
  FiMinimize,
  FiMonitor,
  FiPhoneOff,
  FiUsers,
  FiVideo,
} from "react-icons/fi";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import { useWatchPartySocket } from "./hooks/useWatchPartySocket";
import { useWatchPartyWebRTC } from "./hooks/useWatchPartyWebRTC";

import api from "../../services/api";
import VideoPlayer from "../Video/VideoPlayer";

import "./WatchPartyRoom.css";

const WatchPartyRoom = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const { roomId } = useParams();
  const { user } = useAuth();

  const [browseOpen, setBrowseOpen] = useState(false);
  const [videos, setVideos] = useState([]);
  const [videosLoading, setVideosLoading] = useState(false);
  const [videosError, setVideosError] = useState("");
  const [panel, setPanel] = useState(null);
  const [micEnabled, setMicEnabled] = useState(false);
  const [cameraEnabled, setCameraEnabled] = useState(false);
  const [sidePanelOpen, setSidePanelOpen] = useState(false);
  const [chromeVisible, setChromeVisible] = useState(true);
  const [fullscreenMode, setFullscreenMode] = useState(false);
  const [isPortrait, setIsPortrait] = useState(
    () => window.matchMedia?.("(orientation: portrait)")?.matches ?? false,
  );

  const roomCanvasRef = useRef(null);
  const chromeTimerRef = useRef(null);
  const lastSentVideoRef = useRef(null);
  const [selectedVideo, setSelectedVideo] = useState(
    location.state?.initialVideo || null,
  );
  const [videoRenderKey, setVideoRenderKey] = useState(
    () =>
      location.state?.initialVideo?.id ||
      location.state?.initialVideo?.video_url ||
      "empty",
  );

  const {
    socket,
    connected,
    participants,
    joinedRoom,
    isHost,
    roomVideo,
    roomPlaying,
    roomCurrentTime,
    chatMessages,
    roomClosed,
    roomClosedReason,
    playRoom,
    pauseRoom,
    seekRoom,
    sendChatMessage,
    leaveRoom,
  } = useWatchPartySocket(roomId, user);

  const {
    localStream,
    remoteStreams,
    screenStream,
    remoteScreenStreams,
    enableMediaTrack,
    disableMediaTrack,
    startScreenShare,
    stopScreenShare,
  } = useWatchPartyWebRTC({
    socket,
    participants,
    roomId,
  });
  const sharedVideo = isHost
    ? selectedVideo || roomVideo
    : roomVideo || selectedVideo;

  const activeVideo = sharedVideo;

  const watchPartyFullscreenStyle =
    fullscreenMode && isPortrait
      ? {
          position: "fixed",
          inset: 0,
          width: "100vw",
          height: "100dvh",
          maxWidth: "none",
          maxHeight: "none",
          transform: "none",
          transformOrigin: "initial",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "black",
        }
      : undefined;
  const remoteScreenStream = Object.values(remoteScreenStreams)[0] || null;

  const activeScreenStream = screenStream || remoteScreenStream;

  useEffect(() => {
    const mediaQuery = window.matchMedia?.("(orientation: portrait)");

    if (!mediaQuery) {
      return undefined;
    }

    const updateOrientation = () => {
      setIsPortrait(mediaQuery.matches);
    };

    updateOrientation();
    mediaQuery.addEventListener?.("change", updateOrientation);

    // Also listen to orientation change event as a backup
    const handleOrientationChange = () => {
      updateOrientation();
    };
    window.addEventListener("orientationchange", handleOrientationChange);

    return () => {
      mediaQuery.removeEventListener?.("change", updateOrientation);
      window.removeEventListener("orientationchange", handleOrientationChange);
    };
  }, []);

  useEffect(() => {
    if (!isHost || !selectedVideo || !socket?.connected) {
      return;
    }

    // Never wait for roomVideo to change before sending a new host selection.
    // roomVideo can still contain the previous video for one render.
    const selectionKey = `${selectedVideo.id || ""}:${selectedVideo.video_url || ""}`;

    if (lastSentVideoRef.current === selectionKey) {
      return;
    }

    lastSentVideoRef.current = selectionKey;
    socket.emit("watch-party:video-select", {
      roomId,
      video: selectedVideo,
    });
  }, [isHost, selectedVideo, socket, roomId]);

  const handleLeave = () => {
    leaveRoom(() => {
      navigate("/watch-party");
    });
  };

  const handleCopyRoom = async () => {
    try {
      await navigator.clipboard.writeText(roomId);
    } catch (error) {
      console.error("Unable to copy room code:", error);
    }
  };

  const clearChromeTimer = () => {
    if (chromeTimerRef.current) {
      window.clearTimeout(chromeTimerRef.current);
      chromeTimerRef.current = null;
    }
  };

  const showChrome = useCallback(() => {
    setChromeVisible(true);

    clearChromeTimer();

    chromeTimerRef.current = window.setTimeout(() => {
      setChromeVisible(false);
    }, 3000);
  }, []);

  const handleRoomInteraction = () => {
    showChrome();
  };

  const toggleSidePanel = () => {
    setSidePanelOpen((current) => !current);
    showChrome();
  };

  const toggleFullscreenMode = async () => {
    const element = roomCanvasRef.current;

    if (!element) {
      return;
    }

    try {
      if (!document.fullscreenElement) {
        // Request fullscreen first
        await element.requestFullscreen();
        setFullscreenMode(true);

        // Then try to lock screen orientation to landscape
        try {
          // @ts-ignore - screen.orientation might not be available in all browsers
          if (screen.orientation && screen.orientation.lock) {
            await screen.orientation.lock("landscape");
          }
        } catch (orientationError) {
          // Some browsers don't support orientation lock or may require user gesture
          console.warn("Unable to lock screen orientation:", orientationError);
        }
      } else {
        // Exit fullscreen
        await document.exitFullscreen();
        setFullscreenMode(false);

        // Unlock orientation when exiting fullscreen
        try {
          // @ts-ignore
          if (screen.orientation && screen.orientation.unlock) {
            screen.orientation.unlock();
          }
        } catch (orientationError) {
          console.warn(
            "Unable to unlock screen orientation:",
            orientationError,
          );
        }
      }
    } catch (error) {
      console.error("Watch Party fullscreen error:", error);
    }

    showChrome();
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      const isFullscreen = Boolean(document.fullscreenElement);
      setFullscreenMode(isFullscreen);

      // If exiting fullscreen, unlock orientation
      if (!isFullscreen) {
        try {
          // @ts-ignore
          if (screen.orientation && screen.orientation.unlock) {
            screen.orientation.unlock();
          }
        } catch (orientationError) {
          console.warn(
            "Unable to unlock screen orientation:",
            orientationError,
          );
        }
      }

      showChrome();
    };

    const handleOrientationChange = () => {
      // Update the isPortrait state when orientation changes
      const mediaQuery = window.matchMedia?.("(orientation: portrait)");
      if (mediaQuery) {
        setIsPortrait(mediaQuery.matches);
      }
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    window.addEventListener("orientationchange", handleOrientationChange);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      window.removeEventListener("orientationchange", handleOrientationChange);
      clearChromeTimer();
    };
  }, [showChrome]);

  const handleBrowseVideos = async () => {
    setBrowseOpen(true);

    if (videos.length > 0) {
      return;
    }

    try {
      setVideosLoading(true);
      setVideosError("");

      const response = await api.get("/videos");

      setVideos(response.data.videos || []);
    } catch (error) {
      console.error("Unable to load watch party videos:", error);

      setVideosError(
        error?.response?.data?.message ||
          error?.message ||
          "Unable to load videos.",
      );
    } finally {
      setVideosLoading(false);
    }
  };

  const handleSelectBrowseVideo = async (video) => {
    if (!isHost || !video?.id) {
      return;
    }

    try {
      setVideosError("");

      // Browse returns metadata. Fetch the detail endpoint for a fresh signed
      // playback URL, exactly like the Video Detail page does.
      const response = await api.get(`/videos/${video.id}`);
      const fullVideo = response.data?.video;

      if (!fullVideo?.id || !fullVideo?.video_url) {
        throw new Error("Video URL is unavailable.");
      }

      // Clear local playback, replace the source, and force a fresh HTML5
      // video element so the previous source cannot remain attached.

      setSelectedVideo(fullVideo);
      setVideoRenderKey(`${fullVideo.id}-${fullVideo.video_url}`);

      // Send immediately instead of waiting for the selection effect.
      if (socket?.connected) {
        lastSentVideoRef.current = `${fullVideo.id || ""}:${fullVideo.video_url || ""}`;
        socket.emit("watch-party:video-select", {
          roomId,
          video: fullVideo,
        });
      }

      setBrowseOpen(false);
    } catch (error) {
      console.error("Unable to load selected watch party video:", error);

      setVideosError(
        error?.response?.data?.message ||
          error?.message ||
          "Unable to load the selected video.",
      );
    }
  };

  const handleToggleMic = async () => {
    try {
      if (micEnabled) {
        disableMediaTrack("audio");
        setMicEnabled(false);
        return;
      }

      const track = await enableMediaTrack("audio");

      if (track?.readyState === "live") {
        setMicEnabled(true);
      }
    } catch (error) {
      console.error("Unable to access microphone:", error);
      setMicEnabled(false);
    }
  };

  const handleToggleCamera = async () => {
    try {
      if (cameraEnabled) {
        disableMediaTrack("video");
        setCameraEnabled(false);
        return;
      }

      const track = await enableMediaTrack("video");

      if (track?.readyState === "live") {
        setCameraEnabled(true);
      }
    } catch (error) {
      console.error("Unable to access camera:", error);
      setCameraEnabled(false);
    }
  };

  return (
    <>
      <div className="watch-party-viewport">
        <main
          ref={roomCanvasRef}
          onPointerMove={handleRoomInteraction}
          onPointerDown={handleRoomInteraction}
          onTouchStart={handleRoomInteraction}
          style={watchPartyFullscreenStyle}
          className="watch-party-root relative z-10 h-screen w-full overflow-hidden bg-black text-white"
        >
          <div className="flex h-full min-h-0 w-full">
            {/* LEFT ROOM */}
            <section className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-black">
              {/* TOP BAR */}
              <header
                className={`
                            absolute
                            inset-x-0
                            top-0
                            z-50
                            ${isHost ? "h-auto min-h-18 sm:min-h-19" : "h-12 sm:h-14"}
                            border-b
                            border-white/10
                            bg-black/75
                            backdrop-blur-xl
                            transition-all
                            duration-300
                            ease-in-out
                            ${
                              chromeVisible
                                ? "translate-y-0 opacity-100"
                                : "-translate-y-full opacity-0"
                            }
                            ${fullscreenMode ? "hidden sm:flex" : "flex"}
                            flex-col
                          `}
              >
                {/* TOP ROW */}
                <div className="flex h-12 items-center justify-between gap-3 px-3 sm:h-14 sm:px-5 shrink-0">
                  <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#155EE4]/10 text-[#155EE4] sm:h-9 sm:w-9">
                      <FiUsers size={17} />
                    </div>

                    <div className="min-w-0">
                      <h1 className="truncate text-sm font-semibold sm:text-base">
                        Stream-Lite Watch Party
                      </h1>

                      <div className="mt-0.5 flex items-center gap-1.5">
                        <span className="text-[10px] text-white/45">Code</span>

                        <span className="text-[10px] font-medium tracking-wide text-white/75">
                          {roomId}
                        </span>

                        <button
                          type="button"
                          onClick={handleCopyRoom}
                          className="flex h-5 w-5 items-center justify-center rounded-md text-white/45 transition hover:bg-white/10 hover:text-white"
                          aria-label="Copy room code"
                        >
                          <FiCopy size={10} />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <div className="flex items-center gap-2 rounded-full border border-white/10 bg-black/40 px-2.5 py-1.5 text-[10px] text-white/65 sm:px-3 sm:text-xs">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          connected ? "bg-emerald-500" : "bg-[#C50036]"
                        }`}
                      />

                      <span>{participants.length} online</span>
                    </div>

                    <button
                      type="button"
                      onClick={handleLeave}
                      className="flex h-8 items-center gap-1.5 rounded-xl border border-[#C50036]/30 bg-[#C50036]/10 px-3 text-xs font-medium text-[#C50036] transition hover:bg-[#C50036]/20 sm:h-9"
                    >
                      <FiPhoneOff size={14} />
                      <span className="hidden sm:inline">Leave</span>
                    </button>
                  </div>
                </div>

                {/* HOST ACTION ROW - SECOND LINE */}
                {isHost && (
                  <div className="flex h-6 items-center gap-1 overflow-x-auto border-t border-white/5 px-2 scrollbar-none sm:px-4 shrink-0">
                    <ToolbarButton
                      icon={<FiMonitor size={13} />}
                      label={screenStream ? "Stop Share" : "Screen Share"}
                      active={Boolean(screenStream)}
                      onClick={() => {
                        if (screenStream) {
                          stopScreenShare();
                          return;
                        }

                        startScreenShare().catch((error) => {
                          console.error(
                            "Unable to start screen sharing:",
                            error,
                          );
                        });
                      }}
                    />

                    <ToolbarButton
                      icon={<FiVideo size={13} />}
                      label="Browse Videos"
                      onClick={handleBrowseVideos}
                    />
                  </div>
                )}
              </header>

              {/* VIDEO AREA */}
              <div className="relative min-h-0 flex-1 overflow-visible">
                {activeScreenStream ? (
                  <div className="flex h-full w-full items-center justify-center bg-black">
                    <video
                      autoPlay
                      playsInline
                      muted={Boolean(screenStream)}
                      ref={(element) => {
                        if (
                          element &&
                          element.srcObject !== activeScreenStream
                        ) {
                          element.srcObject = activeScreenStream;
                        }
                      }}
                      className="h-full w-full object-contain"
                    />
                  </div>
                ) : activeVideo ? (
                  <div className="flex h-full w-full items-center justify-center bg-black">
                    <div className="h-full w-full">
                      <VideoPlayer
                        key={`${videoRenderKey}-${activeVideo.id || activeVideo.video_url}`}
                        videoUrl={activeVideo.video_url}
                        title={activeVideo.title}
                        poster={activeVideo.thumbnail_url}
                        controlsEnabled={isHost}
                        fullscreenEnabled={false}
                        fillContainer
                        autoPlay={false}
                        syncPlaying={isHost ? null : roomPlaying}
                        syncCurrentTime={isHost ? null : roomCurrentTime}
                        onPlayStateChange={(playing, currentTime) => {
                          if (!isHost) {
                            return;
                          }

                          if (playing) {
                            playRoom(currentTime);
                          } else {
                            pauseRoom(currentTime);
                          }
                        }}
                        onSeek={(currentTime) => {
                          if (isHost) {
                            seekRoom(currentTime);
                          }
                        }}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="flex h-full items-center justify-center px-4">
                    <div className="text-center text-white/45">
                      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/5">
                        <FiVideo size={24} />
                      </div>

                      <p className="mt-4 text-sm text-white/65">
                        {joinedRoom
                          ? "Choose a video to watch together"
                          : "Connecting to room..."}
                      </p>
                    </div>
                  </div>
                )}

                {/* RIGHT PANEL ARROW */}
                <button
                  type="button"
                  onClick={toggleSidePanel}
                  className={`
                              absolute
                              right-0
                              top-1/2
                              z-60
                              flex
                              h-12
                              w-7
                              -translate-y-1/2
                              items-center
                              justify-center
                              rounded-l-xl
                              border
                              border-white/15
                              bg-black/90
                              text-white/80
                              shadow-lg
                              backdrop-blur-xl
                              transition-all
                              duration-300
                              ease-out
                              hover:w-8
                              hover:bg-black
                              hover:text-white
                              active:scale-95
                              ${
                                chromeVisible
                                  ? "translate-x-0 opacity-100"
                                  : "translate-x-full opacity-0"
                              }
                            `}
                  aria-label={
                    sidePanelOpen ? "Close side panel" : "Open side panel"
                  }
                >
                  <span
                    className={`
                                flex
                                items-center
                                justify-center
                                transition-transform
                                duration-300
                                ease-out
                                ${sidePanelOpen ? "translate-x-0" : "translate-x-0"}
                              `}
                  >
                    {sidePanelOpen ? (
                      <FiChevronRight size={18} />
                    ) : (
                      <FiChevronLeft size={18} />
                    )}
                  </span>
                </button>
              </div>

              {/* BOTTOM BAR */}
              <div
                className={`
                            absolute
                            inset-x-0
                            bottom-0
                            z-40
                            flex
                            justify-center
                            px-2
                            pb-2
                            transition-all
                            duration-300
                            ease-in-out
                            sm:pb-3
                            ${
                              chromeVisible
                                ? "translate-y-0 opacity-100"
                                : "translate-y-full opacity-0"
                            }
                            ${
                              // Hide on mobile when in fullscreen, show on desktop
                              fullscreenMode ? "hidden sm:flex" : "flex"
                            }
                          `}
              >
                <div className="flex items-center gap-1 rounded-2xl border border-white/10 bg-black/80 p-1.5 shadow-2xl backdrop-blur-xl">
                  <ControlButton
                    icon={
                      micEnabled ? <FiMic size={17} /> : <FiMicOff size={17} />
                    }
                    label="Mic"
                    active={micEnabled}
                    onClick={handleToggleMic}
                  />

                  <ControlButton
                    icon={
                      cameraEnabled ? (
                        <FiCamera size={17} />
                      ) : (
                        <FiCameraOff size={17} />
                      )
                    }
                    label="Camera"
                    active={cameraEnabled}
                    onClick={handleToggleCamera}
                  />

                  <ControlButton
                    icon={
                      fullscreenMode ? (
                        <FiMinimize size={17} />
                      ) : (
                        <FiMaximize size={17} />
                      )
                    }
                    label={fullscreenMode ? "Exit" : "Fullscreen"}
                    active={fullscreenMode}
                    onClick={toggleFullscreenMode}
                  />

                  <button
                    type="button"
                    onClick={handleLeave}
                    className="ml-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#C50036] text-white transition hover:bg-[#a9002f]"
                    aria-label="Leave Watch Party"
                  >
                    <FiPhoneOff size={18} />
                  </button>
                </div>
              </div>
            </section>

            {/* RIGHT PANEL */}
            {sidePanelOpen && (
              <aside className="w-60 shrink-0 min-h-0 overflow-hidden border-l border-white/10 bg-black/95 sm:w-70 lg:w-[30vw] lg:max-w-90">
                <PanelContent
                  panel={panel || "people"}
                  participants={participants}
                  user={user}
                  localStream={localStream}
                  remoteStreams={remoteStreams}
                  chatMessages={chatMessages}
                  onSendChatMessage={sendChatMessage}
                  onTabChange={(nextPanel) => {
                    setPanel(nextPanel);
                    showChrome();
                  }}
                />
              </aside>
            )}
          </div>
        </main>
      </div>

      {browseOpen && (
        <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="flex max-h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-neutral-950 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <div>
                <h2 className="text-sm font-semibold text-white">
                  Browse Videos
                </h2>
                <p className="mt-0.5 text-[10px] text-white/40">
                  Select a video to watch together
                </p>
              </div>

              <button
                type="button"
                onClick={() => setBrowseOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-white/50 transition hover:bg-white/10 hover:text-white"
                aria-label="Close video browser"
              >
                ×
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-4">
              {videosLoading ? (
                <div className="flex min-h-40 items-center justify-center text-sm text-white/50">
                  Loading videos...
                </div>
              ) : videosError ? (
                <div className="flex min-h-40 items-center justify-center text-sm text-[#C50036]">
                  {videosError}
                </div>
              ) : videos.length === 0 ? (
                <div className="flex min-h-40 items-center justify-center text-sm text-white/45">
                  No videos available.
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {videos.map((video) => (
                    <button
                      key={video.id}
                      type="button"
                      onClick={() => handleSelectBrowseVideo(video)}
                      className="overflow-hidden rounded-xl border border-white/10 bg-white/5 text-left transition hover:border-[#155EE4]/50 hover:bg-white/10"
                    >
                      <div className="aspect-video overflow-hidden bg-black">
                        {video.thumbnail_url ? (
                          <img
                            src={video.thumbnail_url}
                            alt={video.title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-white/30">
                            <FiVideo size={24} />
                          </div>
                        )}
                      </div>

                      <div className="p-2.5">
                        <p className="truncate text-xs font-medium text-white">
                          {video.title}
                        </p>

                        <p className="mt-1 text-[10px] text-white/40">
                          {video.duration
                            ? `${Math.floor(video.duration / 60)}:${String(
                                video.duration % 60,
                              ).padStart(2, "0")}`
                            : "Video"}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {roomClosed && (
        <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-neutral-950 p-6 text-center shadow-2xl">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#C50036]/10 text-[#C50036]">
              <FiPhoneOff size={22} />
            </div>

            <h2 className="mt-4 text-base font-semibold text-white">
              Watch Party Ended
            </h2>

            <p className="mt-2 text-sm text-white/50">
              {roomClosedReason || "The host ended the Watch Party."}
            </p>

            <button
              type="button"
              onClick={() => navigate("/watch-party")}
              className="mt-5 rounded-xl bg-[#155EE4] px-4 py-2.5 text-xs font-medium text-white transition hover:bg-[#104fbe]"
            >
              Back to Watch Parties
            </button>
          </div>
        </div>
      )}
    </>
  );
};
const ToolbarButton = ({
  icon,
  label,
  active = false,
  onClick,
  disabled = false,
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={disabled ? `${label} — Not available` : label}
      className={`
        flex
        h-6
        shrink-0
        items-center
        justify-center
        gap-1
        rounded-lg
        px-2
        text-[10px]
        font-medium
        whitespace-nowrap
        transition
        ${
          disabled
            ? "cursor-not-allowed text-white/25"
            : active
              ? "bg-[#155EE4]/15 text-[#155EE4]"
              : "text-white/65 hover:bg-white/10 hover:text-white"
        }
      `}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
};

const ControlButton = ({ icon, label, active, onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="
        flex
        h-11
        min-w-11
        landscape:h-8
        landscape:min-w-8
        shrink-0
        flex-col
        items-center
        justify-center
        gap-0.5
        rounded-xl
        px-2.5
        landscape:px-1.5
        text-white
        transition
        hover:bg-white/10
      "
    >
      <span className={active ? "text-white" : "text-white/35"}>{icon}</span>

      <span className="text-[9px] text-white/55">{label}</span>
    </button>
  );
};

const ParticipantTile = ({ participant, isYou, stream }) => {
  const cameraTrack = stream?.getVideoTracks?.()[0];
  const micTrack = stream?.getAudioTracks?.()[0];

  const cameraOn = cameraTrack?.readyState === "live" && cameraTrack.enabled;

  const micOn = micTrack?.readyState === "live" && micTrack.enabled;

  return (
    <div
      className="
                  relative
                  h-28
                  w-full
                  overflow-hidden
                  rounded-xl
                  border
                  border-white/10
                  bg-neutral-900
                  shadow-lg
                  sm:h-32
                "
    >
      {stream && cameraOn ? (
        <video
          autoPlay
          playsInline
          muted={isYou}
          ref={(element) => {
            if (element) {
              element.srcObject = stream;
            }
          }}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full items-center justify-center">
          <div
            className="
              flex
              h-12
              w-12
              items-center
              justify-center
              rounded-full
              bg-[#155EE4]/15
              text-lg
              font-semibold
              text-[#155EE4]
            "
          >
            {(participant.name || "U").charAt(0).toUpperCase()}
          </div>
        </div>
      )}

      {/* Bottom info bar */}
      <div
        className="
          absolute
          inset-x-1.5
          bottom-1.5
          flex
          items-center
          justify-between
          gap-2
          rounded-lg
          bg-black/70
          px-2
          py-1.5
          text-[10px]
          text-white
          backdrop-blur-sm
        "
      >
        <span className="min-w-0 truncate font-medium">
          {participant.name || "Guest"}
          {isYou ? " · You" : ""}
        </span>

        <div className="flex shrink-0 items-center gap-1">
          <span
            className={`flex h-6 w-6 landscape:h-5 landscape:w-5 items-center justify-center rounded-md ${
              micOn
                ? "bg-white/10 text-white"
                : "bg-[#C50036]/20 text-[#C50036]"
            }`}
          >
            {micOn ? <FiMic size={10} /> : <FiMicOff size={10} />}
          </span>

          <span
            className={`flex h-6 w-6 items-center justify-center rounded-md ${
              cameraOn
                ? "bg-white/10 text-white"
                : "bg-[#C50036]/20 text-[#C50036]"
            }`}
          >
            {cameraOn ? <FiCamera size={10} /> : <FiCameraOff size={10} />}
          </span>
        </div>

        {participant.isHost && (
          <span className="shrink-0 text-[#FFEA66]">Host</span>
        )}
      </div>
    </div>
  );
};
const PanelContent = ({
  panel,
  participants,
  user,
  localStream,
  remoteStreams,
  chatMessages,
  onSendChatMessage,
  onTabChange,
}) => {
  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* PANEL TABS */}
      <div className="grid grid-cols-3 border-b border-white/10">
        <PanelTab
          active={panel === "chat"}
          icon={<FiMessageCircle size={14} />}
          label="Chat"
          onClick={() => onTabChange("chat")}
        />

        <PanelTab
          active={panel === "camera"}
          icon={<FiCamera size={14} />}
          label="Camera"
          onClick={() => onTabChange("camera")}
        />

        <PanelTab
          active={panel === "people"}
          icon={<FiUsers size={14} />}
          label="People"
          onClick={() => onTabChange("people")}
        />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        {/* CAMERA */}
        {panel === "camera" && (
          <div className="grid grid-cols-2 gap-2">
            {participants.map((participant) => (
              <ParticipantTile
                key={participant.socketId}
                participant={participant}
                isYou={participant.userId === user?.id}
                stream={
                  participant.userId === user?.id
                    ? localStream
                    : remoteStreams[participant.socketId] || null
                }
              />
            ))}
          </div>
        )}

        {/* PEOPLE */}
        {panel === "people" && (
          <div className="space-y-2">
            {participants.map((participant) => (
              <div
                key={participant.socketId}
                className="flex items-center gap-3 rounded-xl border border-white/10 px-3 py-3"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#155EE4]/10 text-xs font-semibold text-[#155EE4]">
                  {(participant.name || "U").charAt(0).toUpperCase()}
                </div>

                <div className="min-w-0">
                  <div className="flex min-w-0 items-center gap-2">
                    <p className="truncate text-sm text-white">
                      {participant.name || "Guest"}
                    </p>

                    {participant.isHost && (
                      <span className="shrink-0 text-[10px] font-medium text-[#FFEA66]">
                        Host
                      </span>
                    )}
                  </div>

                  <p className="mt-0.5 text-[10px] text-white/40">Connected</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* CHAT */}
        {panel === "chat" && (
          <ChatPanel messages={chatMessages} onSend={onSendChatMessage} />
        )}
      </div>
    </div>
  );
};

const ChatPanel = ({ messages = [], onSend }) => {
  const [text, setText] = useState("");

  const submit = (event) => {
    event.preventDefault();
    event.stopPropagation();

    const message = text.trim();

    if (!message) {
      return;
    }

    const sent = onSend?.(message);

    if (sent !== false) {
      setText("");
    }
  };

  return (
    <div
      className="flex h-full min-h-0 flex-col"
      onPointerDown={(event) => event.stopPropagation()}
      onTouchStart={(event) => event.stopPropagation()}
    >
      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
        {messages.length === 0 ? (
          <div className="flex h-full items-center justify-center text-center text-xs text-white/40">
            No messages yet.
            <br />
            Say hello 👋
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className="rounded-xl border border-white/10 bg-white/5 p-2.5"
            >
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className="truncate text-[10px] font-semibold text-[#155EE4]">
                  {message.name || "Guest"}
                </span>

                <span className="shrink-0 text-[9px] text-white/30">
                  {new Date(message.createdAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>

              <p className="wrap-break-words text-xs text-white/75">
                {message.text}
              </p>
            </div>
          ))
        )}
      </div>

      <form onSubmit={submit} className="flex gap-2 pt-3">
        <input
          onPointerDown={(event) => event.stopPropagation()}
          onTouchStart={(event) => event.stopPropagation()}
          value={text}
          onChange={(event) => setText(event.target.value)}
          maxLength={500}
          placeholder="Type a message..."
          className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-xs text-white outline-none"
        />

        <button
          type="submit"
          onPointerDown={(event) => event.stopPropagation()}
          onTouchStart={(event) => event.stopPropagation()}
          className="rounded-xl bg-[#155EE4] px-3 text-xs font-medium text-white"
        >
          Send
        </button>
      </form>
    </div>
  );
};

const PanelTab = ({ active, icon, label, onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        flex
        items-center
        justify-center
        gap-1.5
        border-b-2
        px-2
        py-3
        text-xs
        font-medium
        transition
        ${
          active
            ? "border-[#155EE4] text-[#155EE4]"
            : "border-transparent theme-text-secondary"
        }
      `}
    >
      {icon}
      <span className="truncate">{label}</span>
    </button>
  );
};

export default WatchPartyRoom;
