export const buildCommentTree = (comments) => {
  const commentMap = new Map();
  const roots = [];

  comments.forEach((comment) => {
    commentMap.set(comment.id, {
      ...comment,
      replies: [],
    });
  });

  comments.forEach((comment) => {
    const currentComment = commentMap.get(comment.id);

    if (!comment.parent_comment_id) {
      roots.push(currentComment);
      return;
    }

    const parentComment = commentMap.get(comment.parent_comment_id);

    if (parentComment) {
      currentComment.parentUserName = parentComment.user?.name || "User";

      parentComment.replies.push(currentComment);
    } else {
      currentComment.parentUserName = "User";
      roots.push(currentComment);
    }
  });

  return roots;
};
