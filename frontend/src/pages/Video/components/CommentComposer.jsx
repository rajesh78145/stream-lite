import { motion } from "framer-motion";

const CommentComposer = ({
  mode = "comment",
  text,
  onChange,
  onSubmit,
  onCancel,
  posting,
  replyingToName,
}) => {
  const isReply = mode === "reply";

  return (
    <motion.div
      initial={isReply ? { opacity: 0, y: -8 } : false}
      animate={isReply ? { opacity: 1, y: 0 } : false}
      className={
        isReply
          ? `
            ml-2
            rounded-2xl
            border border-[#155EE4]/20
            bg-[#155EE4]/5
            p-3
            shadow-[0_0_18px_rgba(21,94,228,0.10)]
            sm:ml-3
          `
          : "rounded-2xl border theme-border theme-surface p-3"
      }
    >
      {isReply && (
        <div className="mb-2 flex items-center justify-between">
          <div className="min-w-0">
            <p className="text-[11px] theme-text-muted">Replying to</p>

            <p className="truncate text-xs font-semibold text-[#155EE4]">
              {replyingToName || "User"}
            </p>
          </div>

          <button
            type="button"
            onClick={onCancel}
            className="
              ml-3
              shrink-0
              rounded-md
              px-2
              py-1
              text-xs
              theme-text-muted
              transition
              hover:text-[#C50036]
            "
          >
            Cancel
          </button>
        </div>
      )}

      <textarea
        value={text}
        onChange={(event) => onChange(event.target.value)}
        rows={3}
        maxLength={1000}
        autoFocus={isReply}
        placeholder={isReply ? "Write a reply..." : "Write a comment..."}
        className="
          w-full
          resize-none
          bg-transparent
          text-sm
          theme-text
          outline-none
          placeholder:theme-text-muted
        "
      />

      <div className="mt-2 flex items-center justify-between">
        <span className="text-[11px] theme-text-muted">{text.length}/1000</span>

        <motion.button
          type="button"
          disabled={!text.trim() || posting}
          onClick={onSubmit}
          whileHover={!posting ? { y: -1 } : {}}
          whileTap={!posting ? { scale: 0.97 } : {}}
          className="
            rounded-lg
            bg-[#155EE4]
            px-4
            py-2
            text-xs
            font-semibold
            text-white
            transition
            hover:bg-[#0f4fc7]
            disabled:cursor-not-allowed
            disabled:opacity-40
          "
        >
          {posting
            ? isReply
              ? "Replying..."
              : "Posting..."
            : isReply
              ? "Reply"
              : "Post"}
        </motion.button>
      </div>
    </motion.div>
  );
};

export default CommentComposer;
