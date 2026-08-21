import { FiMoreVertical } from "react-icons/fi";


const CommentMenu = ({
  comment,
  user,
  open,
  deleting,
  onToggle,
  onDelete,
  onReport,
  menuRef,
}) => {
  return (
    <div className="relative shrink-0">
      <button
        type="button"
        aria-label="Comment options"
        onClick={() => onToggle(comment.id)}
        className="
          rounded-lg
          p-2
          theme-text-muted
          transition
          theme-hover-bg
          theme-link
        "
      >
        <FiMoreVertical size={18} />
      </button>

      {open && (
        <div
          ref={menuRef}
          className="
            absolute right-0 top-10 z-20
            min-w-40 overflow-hidden
            rounded-xl border
            theme-border
            theme-surface
            p-1
            shadow-lg
          "
        >
          {user?.id === comment.user?.id ? (
            <button
              type="button"
              disabled={deleting}
              onClick={() => onDelete(comment.id)}
              className="
                flex w-full items-center
                rounded-lg px-3 py-2
                text-left text-sm
                text-[#C50036]
                transition
                hover:bg-[#C50036]/10
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
            >
              {deleting ? "Deleting..." : "Delete comment"}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onReport(comment.id)}
              className="
                flex w-full items-center
                rounded-lg px-3 py-2
                text-left text-sm
                theme-text
                transition
                theme-hover-bg
                theme-link
              "
            >
              Report comment
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default CommentMenu;
