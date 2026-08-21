import CommentComposer from "./CommentComposer";

const CommentsSection = ({
  comments,
  commentsLoading,
  commentsError,
  commentText,
  postingComment,
  commentTree,
  onCommentTextChange,
  onPostComment,
  renderComment,
}) => {
  return (
    <section className="mt-10">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Comments</h2>

          <p className="mt-1 text-sm theme-text-secondary">
            Share your thoughts about this video.
          </p>
        </div>

        <span className="text-sm theme-text-muted">{comments.length}</span>
      </div>

      <CommentComposer
        mode="comment"
        text={commentText}
        onChange={onCommentTextChange}
        onSubmit={onPostComment}
        posting={postingComment}
      />

      {commentsError && (
        <p className="mt-3 text-sm text-[#C50036]">{commentsError}</p>
      )}

      <div className="mt-5 space-y-4">
        {commentsLoading ? (
          Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="
                rounded-2xl
                border
                theme-border
                theme-surface
                p-5
              "
            >
              <div className="flex gap-3">
                <div
                  className="
                    h-10
                    w-10
                    rounded-full
                    animate-pulse
                    theme-input
                  "
                />

                <div className="flex-1 space-y-3">
                  <div
                    className="
                      h-4
                      w-40
                      animate-pulse
                      rounded
                      theme-input
                    "
                  />

                  <div
                    className="
                      h-4
                      w-full
                      animate-pulse
                      rounded
                      theme-input
                    "
                  />

                  <div
                    className="
                      h-4
                      w-2/3
                      animate-pulse
                      rounded
                      theme-input
                    "
                  />
                </div>
              </div>
            </div>
          ))
        ) : comments.length === 0 ? (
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
            <p className="text-sm theme-text-secondary">
              No comments yet. Be the first to comment.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {commentTree.map((comment) => renderComment(comment))}
          </div>
        )}
      </div>
    </section>
  );
};

export default CommentsSection;
