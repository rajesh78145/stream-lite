import { FiDownload } from "react-icons/fi";

import Dialog from "./Dialog";

const DownloadConfirmDialog = ({
  open,
  onClose,
  onConfirm,
  loading = false,
  videoTitle,
}) => {
  return (
    <Dialog
      open={open}
      onClose={loading ? undefined : onClose}
      title="Download video"
    >
      <div className="text-center">
        <div
          className="
            mx-auto
            flex
            h-12
            w-12
            items-center
            justify-center
            rounded-full
            bg-[#155EE4]/10
            text-[#155EE4]
          "
        >
          <FiDownload size={21} />
        </div>

        <h3 className="mt-4 text-sm font-semibold theme-text">
          Download this video?
        </h3>

        <p className="mt-2 text-sm leading-6 theme-text-secondary">
          {videoTitle
            ? `"${videoTitle}" will be downloaded to your device.`
            : "This video will be downloaded to your device."}
        </p>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <button
          type="button"
          disabled={loading}
          onClick={onClose}
          className="
            h-10
            rounded-xl
            border
            theme-border
            theme-input
            px-4
            text-sm
            font-semibold
            theme-text
            transition
            hover:bg-black/5
            disabled:cursor-not-allowed
            disabled:opacity-50
            dark:hover:bg-white/5
          "
        >
          Cancel
        </button>

        <button
          type="button"
          disabled={loading}
          onClick={onConfirm}
          className="
            flex
            h-10
            items-center
            justify-center
            gap-2
            rounded-xl
            bg-[#155EE4]
            px-4
            text-sm
            font-semibold
            text-white
            transition
            hover:bg-[#0f4fc7]
            disabled:cursor-not-allowed
            disabled:opacity-50
          "
        >
          <FiDownload size={16} />

          {loading ? "Checking..." : "Download"}
        </button>
      </div>
    </Dialog>
  );
};

export default DownloadConfirmDialog;
