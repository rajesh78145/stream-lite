import { motion } from "framer-motion";

import CommentActions from "./CommentActions";
import CommentComposer from "./CommentComposer";

import CommentMenu from "./CommentMenu";

const CommentItem = ({
  comment,
  depth = 0,
  replies,
  isExpanded,
  replyingTo,
  replyText,
  postingReply,
  reactionLoading,
  translationLoading,
  translatedComment,

  user,

  onReaction,
  onReply,
  onTranslate,
  onPostReply,
  onCancelReply,
  onReplyTextChange,
  renderComment,

  openCommentMenu,
  deletingCommentId,
  onToggleMenu,
  onDeleteComment,
  onReport,
  menuRef,
}) => {
  const glowClasses = [
    "",
    "shadow-[0_0_18px_rgba(21,94,228,0.10)]",
    "shadow-[0_0_20px_rgba(21,94,228,0.15)]",
    "shadow-[0_0_22px_rgba(21,94,228,0.20)]",
  ];
  const safeDepth = Math.min(depth, 3);
  const isReply = depth > 0;

  const indentationClass =
    depth === 1
      ? "ml-2 pl-2 sm:ml-3 sm:pl-3"
      : depth === 2
        ? "ml-2 pl-2 sm:ml-3 sm:pl-3"
        : depth === 3
          ? "ml-2 pl-2 sm:ml-3 sm:pl-3"
          : "";
  return (
    <div
      className={`
    min-w-0
    max-w-full
    ${indentationClass}
  `}
    >
      <motion.article
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: 0.25,
          ease: [0.22, 1, 0.36, 1],
        }}
        className={`
          rounded-2xl
          border
          theme-border
          theme-surface
          p-4
          sm:p-5
          ${isReply ? glowClasses[safeDepth] : ""}
        `}
      >
        <div className="flex items-start gap-3">
          <div
            className="
              flex
              h-10
              w-10
              shrink-0
              items-center
              justify-center
              rounded-full
              border
              theme-border
              theme-input
              text-xs
              font-semibold
              theme-text
            "
          >
            {(comment.user?.name || "User")
              .split(" ")
              .map((part) => part[0])
              .slice(0, 2)
              .join("")
              .toUpperCase()}
          </div>

          <div className="min-w-0 flex-1 overflow-hidden">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <p className="text-sm font-semibold">
                    {comment.user?.name || "User"}
                  </p>

                  {comment.user?.showLocation &&
                    comment.user?.city &&
                    comment.user?.state && (
                      <>
                        <span className="text-xs theme-text-muted">•</span>

                        <p className="text-xs theme-text-secondary">
                          {comment.user.city}, {comment.user.state}
                        </p>
                      </>
                    )}

                  <span className="text-xs theme-text-muted">•</span>

                  <p className="text-xs theme-text-muted">
                    {new Date(comment.created_at).toLocaleString()}
                  </p>
                </div>
              </div>

              <CommentMenu
                comment={comment}
                user={user}
                open={openCommentMenu === comment.id}
                deleting={deletingCommentId === comment.id}
                onToggle={onToggleMenu}
                onDelete={onDeleteComment}
                onReport={onReport}
                menuRef={menuRef}
              />
            </div>

            {isReply && (
              <p className="mt-2 text-[11px] font-medium text-[#155EE4]">
                ↳ Replying to{" "}
                <span className="font-semibold">
                  {comment.parentUserName || "comment"}
                </span>
              </p>
            )}

            <p
              className="
                            mt-3
                            min-w-0
                            max-w-full
                            wrap-break-word
                            whitespace-pre-wrap
                            text-sm
                            leading-6
                            theme-text-secondary
                        "
            >
              {comment.text}
            </p>

            {translatedComment && (
              <motion.div
                initial={{
                  opacity: 0,
                  y: -4,
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                className="
                  mt-3
                  rounded-xl
                  border border-[#155EE4]/15
                  bg-[#155EE4]/5
                  px-3
                  py-2.5
                "
              >
                <p
                  className="
                    mb-1
                    text-[10px]
                    font-semibold
                    uppercase
                    tracking-wide
                    text-[#155EE4]
                  "
                >
                  Translation
                </p>

                <p
                  className="
                                min-w-0
                                max-w-full
                                wrap-break-word
                                whitespace-pre-wrap
                                text-sm
                                leading-6
                                theme-text
                            "
                >
                  {translatedComment.text}
                </p>
              </motion.div>
            )}

            <CommentActions
              comment={comment}
              repliesCount={replies.length}
              replyOpen={replyingTo?.id === comment.id}
              reactionLoading={reactionLoading}
              translationLoading={Boolean(translationLoading)}
              translated={Boolean(translatedComment)}
              onReaction={onReaction}
              onReply={onReply}
              onTranslate={onTranslate}
            />
          </div>
        </div>
      </motion.article>

      {isExpanded && (
        <div className="mt-3 space-y-3">
          {replyingTo?.id === comment.id && (
            <CommentComposer
              mode="reply"
              text={replyText}
              onChange={onReplyTextChange}
              onSubmit={onPostReply}
              onCancel={onCancelReply}
              posting={postingReply}
              replyingToName={comment.user?.name || "User"}
            />
          )}

          {replies.map((reply) => renderComment(reply, depth + 1))}
        </div>
      )}
    </div>
  );
};

export default CommentItem;
