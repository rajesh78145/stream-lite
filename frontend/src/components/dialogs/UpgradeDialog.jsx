import { FiArrowUpCircle } from "react-icons/fi";

import Dialog from "./Dialog";

const REASON_CONTENT = {
  download: {
    title: "Download limit reached",
    message:
      "You have reached your current download limit. Upgrade your plan to get more downloads.",
  },

  upload: {
    title: "Premium feature",
    message:
      "Uploading or playing your own video is available with a premium plan.",
  },

  watchParty: {
    title: "Watch Party is premium",
    message: "Upgrade your plan to create and host a Watch Party.",
  },

  default: {
    title: "Premium feature",
    message:
      "This feature is available with a premium plan. Upgrade to unlock it.",
  },
};

const UpgradeDialog = ({ open, onClose, onUpgrade, reason = "default" }) => {
  const content = REASON_CONTENT[reason] || REASON_CONTENT.default;

  return (
    <Dialog open={open} onClose={onClose} title={content.title}>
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
            bg-[#C50036]/10
            text-[#C50036]
          "
        >
          <FiArrowUpCircle size={22} />
        </div>

        <p className="mt-4 text-sm leading-6 theme-text-secondary">
          {content.message}
        </p>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <button
          type="button"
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
            dark:hover:bg-white/5
          "
        >
          Cancel
        </button>

        <button
          type="button"
          onClick={onUpgrade}
          className="
            h-10
            rounded-xl
            bg-[#C50036]
            px-4
            text-sm
            font-semibold
            text-white
            transition
            hover:bg-[#a8002d]
          "
        >
          Upgrade
        </button>
      </div>
    </Dialog>
  );
};

export default UpgradeDialog;
