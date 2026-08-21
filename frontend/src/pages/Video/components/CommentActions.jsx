import { motion } from "framer-motion";
import { FiThumbsDown, FiThumbsUp } from "react-icons/fi";
import { FaReply } from "react-icons/fa";
import { PiTranslateBold } from "react-icons/pi";

const CommentActions = ({
  comment,
  repliesCount,
  replyOpen,
  reactionLoading,
  translationLoading,
  translated,
  onReaction,
  onReply,
  onTranslate,
}) => {
  const isReactionLoading = Boolean(reactionLoading);
  const isLikeLoading = reactionLoading === "like";
  const isDislikeLoading = reactionLoading === "dislike";
  return (
    <div className="mt-4 flex min-w-0 flex-wrap items-center gap-1.5">
      {/* Like */}
      <motion.button
        type="button"
        onClick={() => onReaction(comment.id, "like")}
        disabled={isReactionLoading}
        whileHover={!reactionLoading ? { y: -1, scale: 1.02 } : {}}
        whileTap={!reactionLoading ? { scale: 0.94 } : {}}
        transition={{
          type: "spring",
          stiffness: 400,
          damping: 20,
        }}
        className={`
          inline-flex
          h-8
          min-w-20
          shrink-0
          items-center
          justify-center
          gap-1.5
          rounded-lg
          px-2.5
          py-1.5
          text-xs
          transition-colors
          focus:outline-none
          disabled:cursor-wait
          disabled:opacity-60
          ${
            comment.liked
              ? "bg-[#155EE4]/10 text-[#155EE4]"
              : "theme-text-secondary hover:bg-[#155EE4]/10 hover:text-[#155EE4]"
          }
        `}
      >
        {isLikeLoading ? (
          <span
            className="
      h-3.5
      w-3.5
      animate-spin
      rounded-full
      border-2
      border-current/25
      border-t-current
    "
          />
        ) : (
          <FiThumbsUp
            size={14}
            className={comment.liked ? "fill-current" : ""}
          />
        )}

        <span>Like</span>

        <span
          className={`
    min-w-4.5
    text-right
    ${comment.liked ? "font-semibold" : "theme-text-muted"}
  `}
        >
          {comment.likes}
        </span>
      </motion.button>

      {/* Dislike */}
      <motion.button
        type="button"
        onClick={() => onReaction(comment.id, "dislike")}
        disabled={isReactionLoading}
        whileHover={!reactionLoading ? { y: -1, scale: 1.02 } : {}}
        whileTap={!reactionLoading ? { scale: 0.94 } : {}}
        transition={{
          type: "spring",
          stiffness: 400,
          damping: 20,
        }}
        className={`
          inline-flex
          h-8
          min-w-20
          shrink-0
          items-center
          justify-center
          gap-1.5
          rounded-lg
          px-2.5
          py-1.5
          text-xs
          transition-colors
          focus:outline-none
          disabled:cursor-wait
          disabled:opacity-60
          ${
            comment.disliked
              ? "bg-[#C50036]/10 text-[#C50036]"
              : "theme-text-secondary hover:bg-[#C50036]/10 hover:text-[#C50036]"
          }
        `}
      >
        {isDislikeLoading ? (
          <span
            className="
      h-3.5
      w-3.5
      animate-spin
      rounded-full
      border-2
      border-current/25
      border-t-current
    "
          />
        ) : (
          <FiThumbsDown
            size={14}
            className={comment.disliked ? "fill-current" : ""}
          />
        )}

        <span>Dislike</span>

        <span
          className={`
    min-w-4.5
    text-right
    ${comment.disliked ? "font-semibold" : "theme-text-muted"}
  `}
        >
          {comment.dislikes}
        </span>
      </motion.button>

      {/* Reply */}
      <motion.button
        type="button"
        onClick={() => onReply(comment)}
        whileHover={{ y: -1, scale: 1.02 }}
        whileTap={{ scale: 0.94 }}
        transition={{
          type: "spring",
          stiffness: 400,
          damping: 20,
        }}
        className="
          inline-flex
          shrink-0
          items-center
          gap-1.5
          whitespace-nowrap
          rounded-lg
          px-2
          py-1.5
          text-xs
          theme-text-secondary
          transition-colors
          hover:bg-black/5
          dark:hover:bg-white/5
          hover:text-[#155EE4]
          focus:outline-none
        "
      >
        <FaReply size={14} />

        <span>
          {replyOpen
            ? "Close"
            : repliesCount > 0
              ? `Reply ${repliesCount}`
              : "Reply"}
        </span>
      </motion.button>

      {/* Translate */}
      <motion.button
        type="button"
        aria-label={translated ? "Show original" : "Translate comment"}
        title={translated ? "Show original" : "Translate"}
        onClick={() => onTranslate(comment.id)}
        disabled={translationLoading}
        whileHover={!translationLoading ? { y: -1, scale: 1.05 } : {}}
        whileTap={!translationLoading ? { scale: 0.92 } : {}}
        className="
          relative
          z-10
          ml-auto
          inline-flex
          h-8
          w-8
          shrink-0
          touch-manipulation
          items-center
          justify-center
          rounded-lg
          theme-text-secondary
          transition-colors
          hover:bg-black/5
          dark:hover:bg-white/5
          hover:text-[#155EE4]
          disabled:cursor-wait
          disabled:opacity-60
        "
      >
        {translationLoading ? (
          <span
            className="
              h-4
              w-4
              animate-spin
              rounded-full
              border-2
              border-current/25
              border-t-current
            "
          />
        ) : (
          <PiTranslateBold size={16} />
        )}
      </motion.button>
    </div>
  );
};

export default CommentActions;
