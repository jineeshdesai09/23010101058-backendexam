const formatUser = (user) => {
  if (!user) return null;
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: {
      id: user.role === "MANAGER" ? 1 : user.role === "SUPPORT" ? 2 : 3,
      name: typeof user.role === "string" ? user.role : user.role?.name || "USER"
    },
    created_at: user.createdAt
  };
};

const formatTicket = (ticket) => {
  if (!ticket) return null;
  return {
    id: ticket._id,
    title: ticket.title,
    description: ticket.description,
    status: ticket.status,
    priority: ticket.priority,
    created_by: formatUser(ticket.createdBy),
    assigned_to: ticket.assignedTo ? formatUser(ticket.assignedTo) : null,
    created_at: ticket.createdAt
  };
};

const formatComment = (comment) => {
  if (!comment) return null;
  return {
    id: comment._id,
    comment: comment.comment,
    user: formatUser(comment.user),
    created_at: comment.createdAt
  };
};

module.exports = { formatUser, formatTicket, formatComment };
