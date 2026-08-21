import { motion } from "framer-motion";

const REPORT_TYPES = [
  { value: "spam", label: "Spam" },
  { value: "harassment", label: "Harassment" },
  { value: "hate", label: "Hate speech" },
  { value: "sexual_content", label: "Sexual content" },
  { value: "misinformation", label: "Misinformation" },
  { value: "other", label: "Other" },
];

const ReportCommentDialog = ({
  open,
  reportType,
  submitting,
  error,
  onChange,
  onSubmit,
  onClose,
}) => {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="
          w-full
          max-w-md
          rounded-2xl
          border
          theme-border
          theme-surface
          p-5
          shadow-2xl
        "
      >
        <h2 className="text-lg font-semibold theme-text">Report comment</h2>

        <p className="mt-1 text-sm theme-text-secondary">
          Why are you reporting this comment?
        </p>

        <div className="mt-4 space-y-2">
          {REPORT_TYPES.map((type) => (
            <label
              key={type.value}
              className="
                flex
                cursor-pointer
                items-center
                gap-3
                rounded-xl
                border
                theme-border
                px-3
                py-2.5
                transition
                hover:bg-black/5
                dark:hover:bg-white/5
              "
            >
              <input
                type="radio"
                name="comment-report-type"
                value={type.value}
                checked={reportType === type.value}
                onChange={(event) => onChange(event.target.value)}
              />

              <span className="text-sm theme-text">{type.label}</span>
            </label>
          ))}
        </div>

        {error && <p className="mt-3 text-sm text-[#C50036]">{error}</p>}

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="
              rounded-lg
              px-4
              py-2
              text-sm
              theme-text-secondary
              transition
              hover:bg-black/5
              dark:hover:bg-white/5
              disabled:opacity-50
            "
          >
            Cancel
          </button>

          <motion.button
            type="button"
            onClick={onSubmit}
            disabled={!reportType || submitting}
            whileHover={!submitting ? { y: -1 } : {}}
            whileTap={!submitting ? { scale: 0.97 } : {}}
            className="
              rounded-lg
              bg-[#C50036]
              px-4
              py-2
              text-sm
              font-semibold
              text-white
              transition
              hover:bg-[#a8002e]
              disabled:cursor-not-allowed
              disabled:opacity-40
            "
          >
            {submitting ? "Reporting..." : "Report"}
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
};

export default ReportCommentDialog;
