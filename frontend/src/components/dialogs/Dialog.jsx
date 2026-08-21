import { FiX } from "react-icons/fi";

const Dialog = ({ open, onClose, title, children, size = "sm" }) => {
  if (!open) {
    return null;
  }

  const sizeClass =
    size === "md" ? "max-w-md" : size === "lg" ? "max-w-lg" : "max-w-sm";

  return (
    <div
      className="
        fixed
        inset-0
        z-10000
        flex
        items-center
        justify-center
        bg-black/60
        p-4
        backdrop-blur-sm
      "
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose?.();
        }
      }}
    >
      <div
        className={`
          relative
          w-full
          ${sizeClass}
          rounded-2xl
          border
          theme-border
          theme-surface
          shadow-2xl
        `}
      >
        <div
          className="
            flex
            items-center
            justify-between
            border-b
            theme-border
            px-5
            py-4
          "
        >
          <h2 className="text-base font-semibold theme-text">{title}</h2>

          <button
            type="button"
            onClick={onClose}
            className="
              flex
              h-8
              w-8
              items-center
              justify-center
              rounded-lg
              theme-text-muted
              transition
              hover:bg-black/5
              hover:text-[#155EE4]
              dark:hover:bg-white/5
            "
            aria-label="Close dialog"
          >
            <FiX size={18} />
          </button>
        </div>

        <div className="p-5">{children}</div>
      </div>
    </div>
  );
};

export default Dialog;
