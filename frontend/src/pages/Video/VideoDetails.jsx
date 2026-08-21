import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { FiDownload, FiGlobe, FiPlay, FiUsers } from "react-icons/fi";
import { useNavigate, useParams } from "react-router-dom";

import { useComments } from "./hooks/useComments";
import VideoPlayer from "./VideoPlayer";

import AppShell from "../../components/layout/AppShell";
import PageContainer from "../../components/layout/PageContainer";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

import CommentsSection from "./components/CommentsSection";
import CommentItem from "./components/CommentItem";
import ReportCommentDialog from "./components/ReportCommentDialog";
import DownloadConfirmDialog from "../../components/dialogs/DownloadConfirmDialog";
import UpgradeDialog from "../../components/dialogs/UpgradeDialog";
const formatDuration = (seconds) => {
  const totalSeconds = Number(seconds) || 0;

  const minutes = Math.floor(totalSeconds / 60);
  const remainingSeconds = totalSeconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(
    remainingSeconds,
  ).padStart(2, "0")}`;
};

const VideoDetails = () => {
  const navigate = useNavigate();
  const commentMenuRef = useRef(null);

  const { id } = useParams();
  const { user } = useAuth();

  const commentData = useComments(id);

  const [video, setVideo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [videoList, setVideoList] = useState([]);
  const [isWatching, setIsWatching] = useState(false);

  const [downloadDialogOpen, setDownloadDialogOpen] = useState(false);
  const [upgradeDialogOpen, setUpgradeDialogOpen] = useState(false);
  const [downloadLoading, setDownloadLoading] = useState(false);
  const [downloadToast, setDownloadToast] = useState(false);

  const currentVideoIndex = videoList.findIndex((item) => item.id === id);

  const previousVideo =
    currentVideoIndex > 0 ? videoList[currentVideoIndex - 1] : null;

  const nextVideo =
    currentVideoIndex >= 0 && currentVideoIndex < videoList.length - 1
      ? videoList[currentVideoIndex + 1]
      : null;

  useEffect(() => {
    let mounted = true;

    const loadVideo = async () => {
      if (!id) {
        setError("Video ID is missing.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/videos/${id}`);

        if (!mounted) {
          return;
        }

        setVideo(response.data.video);
      } catch (error) {
        if (!mounted) {
          return;
        }

        setError(
          error?.response?.data?.message ||
            error?.message ||
            "Unable to load video.",
        );
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadVideo();

    return () => {
      mounted = false;
    };
  }, [id]);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        commentMenuRef.current &&
        !commentMenuRef.current.contains(event.target)
      ) {
        commentData.toggleCommentMenu(null);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [commentData]);

  useEffect(() => {
    let mounted = true;

    const loadVideoList = async () => {
      try {
        const response = await api.get("/videos");

        if (!mounted) {
          return;
        }

        setVideoList(response.data.videos || []);
      } catch (error) {
        console.error("Unable to load video list:", error);
      }
    };

    loadVideoList();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!downloadToast) {
      return;
    }

    const timer = window.setTimeout(() => {
      setDownloadToast(false);
    }, 3000);

    return () => {
      window.clearTimeout(timer);
    };
  }, [downloadToast]);

  const renderComment = (comment, depth = 0) => {
    const replies = comment.replies || [];

    const isExpanded = commentData.expandedReplies?.[comment.id] === true;

    return (
      <CommentItem
        key={comment.id}
        comment={comment}
        depth={depth}
        replies={replies}
        isExpanded={isExpanded}
        replyingTo={commentData.replyingTo}
        replyText={commentData.replyText}
        postingReply={commentData.postingReply}
        reactionLoading={commentData.reactionLoading?.[comment.id]}
        translationLoading={Boolean(
          commentData.translationLoading?.[comment.id],
        )}
        translatedComment={commentData.commentTranslations?.[comment.id]}
        user={user}
        onReaction={commentData.handleToggleCommentReaction}
        onReply={commentData.handleReplyClick}
        onTranslate={commentData.handleTranslateComment}
        onPostReply={commentData.handlePostReply}
        onCancelReply={() => {
          commentData.setReplyingTo(null);
          commentData.setReplyText("");
        }}
        onReplyTextChange={commentData.setReplyText}
        renderComment={renderComment}
        openCommentMenu={commentData.openCommentMenu}
        deletingCommentId={commentData.deletingCommentId}
        onToggleMenu={commentData.toggleCommentMenu}
        onDeleteComment={commentData.handleDeleteComment}
        onReport={commentData.openReportDialog}
        menuRef={commentMenuRef}
      />
    );
  };

  const handleDownload = () => {
    setDownloadDialogOpen(true);
  };

  const handleConfirmDownload = async () => {
    if (downloadLoading) {
      return;
    }

    try {
      setDownloadLoading(true);

      const response = await api.post(`/videos/${video.id}/download`);

      if (response.data?.downloadUrl) {
        const link = document.createElement("a");

        link.href = response.data.downloadUrl;
        link.download = response.data.title || video.title;
        link.rel = "noopener";

        document.body.appendChild(link);
        link.click();
        link.remove();

        setDownloadDialogOpen(false);
        setDownloadToast(true);
      }
    } catch (error) {
      const status = error?.response?.status;
      const data = error?.response?.data;

      if (status === 403 && data?.code === "DOWNLOAD_LIMIT_REACHED") {
        setDownloadDialogOpen(false);
        setUpgradeDialogOpen(true);
        return;
      }

      console.error("Download error:", error);
    } finally {
      setDownloadLoading(false);
    }
  };

  const handleWatchParty = () => {
    if (!video?.id) {
      return;
    }

    navigate(
      `/watch-party/${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      {
        state: {
          initialVideo: video,
        },
      },
    );
  };

  const handlePreviousVideo = () => {
    if (!previousVideo) {
      return;
    }

    navigate(`/video/${previousVideo.id}`);
  };

  const handleNextVideo = () => {
    if (!nextVideo) {
      return;
    }

    navigate(`/video/${nextVideo.id}`);
  };

  if (loading) {
    return (
      <AppShell>
        <PageContainer className="pb-28 md:pb-10">
          <div
            className="
              overflow-hidden
              rounded-3xl
              border
              theme-border
              theme-surface
            "
          >
            <div
              className="
                animate-pulse
                aspect-video
                theme-input
              "
            />

            <div
              className="
                space-y-4
                p-6
                sm:p-8
                lg:p-10
              "
            >
              <div
                className="
                  h-3
                  w-20
                  animate-pulse
                  rounded
                  theme-input
                "
              />

              <div
                className="
                  h-8
                  w-3/4
                  animate-pulse
                  rounded
                  theme-input
                "
              />

              <div
                className="
                  h-4
                  w-48
                  animate-pulse
                  rounded
                  theme-input
                "
              />

              <div className="flex gap-3 pt-4">
                <div
                  className="
                    h-12
                    w-28
                    animate-pulse
                    rounded-xl
                    theme-input
                  "
                />

                <div
                  className="
                    h-12
                    w-28
                    animate-pulse
                    rounded-xl
                    theme-input
                  "
                />

                <div
                  className="
                    h-12
                    w-32
                    animate-pulse
                    rounded-xl
                    theme-input
                  "
                />
              </div>
            </div>
          </div>
        </PageContainer>
      </AppShell>
    );
  }

  if (error || !video) {
    return (
      <AppShell>
        <PageContainer className="pb-28 md:pb-10">
          <div
            className="
              rounded-2xl
              border
              theme-border
              theme-surface
              p-8
              text-center
            "
          >
            <h1 className="text-xl font-semibold">Video unavailable</h1>

            <p
              className="
                mt-2
                text-sm
                theme-text-secondary
              "
            >
              {error || "This video could not be found."}
            </p>

            <button
              type="button"
              onClick={() => navigate("/")}
              className="
                mt-6
                rounded-xl
                bg-black
                px-5
                py-2.5
                text-sm
                font-semibold
                text-white
                transition
                hover:bg-[#151515]
              "
            >
              Back to Home
            </button>
          </div>
        </PageContainer>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <PageContainer className="pb-28 md:pb-10">
        <motion.section
          initial={{
            opacity: 0,
            y: 14,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: 0.35,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="
            grid
            overflow-hidden
            rounded-3xl
            border
            theme-border
            theme-surface
            lg:grid-cols-[1.25fr_0.75fr]
          "
        >
          <div className="min-w-0">
            {isWatching ? (
              <VideoPlayer
                videoUrl={video.video_url}
                title={video.title}
                poster={video.thumbnail_url}
                hasPrevious={Boolean(previousVideo)}
                hasNext={Boolean(nextVideo)}
                onPrevious={handlePreviousVideo}
                onNext={handleNextVideo}
              />
            ) : (
              <button
                type="button"
                onClick={() => setIsWatching(true)}
                className="
                            group
                            relative
                            block
                            aspect-video
                            w-full
                            overflow-hidden
                            bg-black
                            text-left
                          "
                aria-label={`Watch ${video.title}`}
              >
                {video.thumbnail_url ? (
                  <img
                    src={video.thumbnail_url}
                    alt={video.title}
                    className="
                                h-full
                                w-full
                                object-cover
                                transition-transform
                                duration-300
                                group-hover:scale-[1.02]
                              "
                  />
                ) : (
                  <div className="h-full w-full bg-black" />
                )}

                <div
                  className="
                              absolute
                              inset-0
                              flex
                              items-center
                              justify-center
                              bg-black/20
                              transition
                              group-hover:bg-black/30
                            "
                >
                  <span
                    className="
                                flex
                                h-16
                                w-16
                                items-center
                                justify-center
                                rounded-full
                                bg-white
                                text-black
                                shadow-xl
                                transition-transform
                                group-hover:scale-105
                              "
                  >
                    <FiPlay size={25} className="ml-0.5" />
                  </span>
                </div>

                <div
                  className="
                              absolute
                              bottom-4
                              right-4
                              rounded-md
                              bg-black/75
                              px-2
                              py-1
                              text-xs
                              font-medium
                              text-white
                            "
                >
                  {formatDuration(video.duration)}
                </div>
              </button>
            )}
          </div>

          <div
            className="
              flex
              flex-col
              justify-between
              p-6
              sm:p-8
              lg:p-10
            "
          >
            <div>
              <p
                className="
                  text-xs
                  font-semibold
                  uppercase
                  tracking-[0.2em]
                  text-[#155EE4]
                "
              >
                VIDEO
              </p>

              <h1
                className="
                  mt-3
                  max-w-2xl
                  text-2xl
                  font-semibold
                  leading-tight
                  tracking-tight
                  sm:text-3xl
                "
              >
                {video.title}
              </h1>

              <p
                className="
                  mt-3
                  text-sm
                  theme-text-secondary
                "
              >
                Uploaded by{" "}
                <span className="font-medium theme-text">
                  {video.uploader_name}
                </span>
              </p>

              <div
                className="
                  mt-6
                  flex
                  flex-wrap
                  items-center
                  gap-x-4
                  gap-y-2
                  text-sm
                "
              >
                <div
                  className="
                    flex
                    items-center
                    gap-2
                    theme-text-secondary
                  "
                >
                  <FiGlobe size={15} />
                  <span>{video.platform}</span>
                </div>

                <span className="theme-text-muted">•</span>

                <div className="theme-text-secondary">
                  {formatDuration(video.duration)}
                </div>

                <span className="theme-text-muted">•</span>

                <div className="theme-text-secondary">{video.addedAt}</div>
              </div>
            </div>

            <div
              className="
                          mt-8
                          grid
                          grid-cols-1
                          gap-3
                          sm:grid-cols-2
                        "
            >
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                whileHover={{ y: -1 }}
                onClick={handleDownload}
                className="
                  flex
                  h-12
                  items-center
                  justify-center
                  gap-2
                  rounded-xl
                  border
                  px-4
                  text-sm
                  font-semibold
                  theme-border
                  theme-input
                  theme-text
                  transition
                  hover:shadow-(--nav-active-shadow)
                "
              >
                <FiDownload size={17} />
                Download
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                whileHover={{ y: -1 }}
                onClick={handleWatchParty}
                className="
                  flex
                  h-12
                  items-center
                  justify-center
                  gap-2
                  rounded-xl
                  border
                  border-[#C50036]/25
                  bg-[#C50036]/6
                  px-4
                  text-sm
                  font-semibold
                  text-[#C50036]
                  transition
                  hover:bg-[#C50036]/10
                "
              >
                <FiUsers size={17} />
                Watch Party
              </motion.button>
            </div>
          </div>
        </motion.section>

        <CommentsSection
          comments={commentData.comments}
          commentsLoading={commentData.commentsLoading}
          commentsError={commentData.commentsError}
          commentText={commentData.commentText}
          postingComment={commentData.postingComment}
          commentTree={commentData.commentTree}
          onCommentTextChange={commentData.setCommentText}
          onPostComment={commentData.handlePostComment}
          renderComment={renderComment}
        />
        <ReportCommentDialog
          open={commentData.reportOpen}
          reportType={commentData.reportType}
          submitting={commentData.reportSubmitting}
          error={commentData.reportError}
          onChange={commentData.setReportType}
          onSubmit={commentData.handleReportComment}
          onClose={() => {
            commentData.setReportOpen(false);
            commentData.setReportType("");
          }}
        />
        <DownloadConfirmDialog
          open={downloadDialogOpen}
          onClose={() => setDownloadDialogOpen(false)}
          onConfirm={handleConfirmDownload}
          loading={downloadLoading}
          videoTitle={video.title}
        />

        <UpgradeDialog
          open={upgradeDialogOpen}
          reason="download"
          onClose={() => setUpgradeDialogOpen(false)}
          onUpgrade={() => {
            setUpgradeDialogOpen(false);
            navigate("/plans");
          }}
        />
        {downloadToast && (
          <div
            className="
                        fixed
                        bottom-5
                        left-1/2
                        z-11000
                        -translate-x-1/2
                        sm:left-auto
                        sm:right-5
                        sm:translate-x-0
                      "
          >
            <div className="download-toast-border">
              <div className="download-toast-content">
                <FiDownload size={16} />

                <span>Download started</span>
              </div>
            </div>
          </div>
        )}
      </PageContainer>
    </AppShell>
  );
};

export default VideoDetails;
