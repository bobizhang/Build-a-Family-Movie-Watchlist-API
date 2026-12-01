export function authorizeModification(req, res, next) {
  const user = req.user;
  const targetUserId = req.params.userId;

  if (!user) {
    return res.status(403).json({ error: "Access denied" });
  }

  const isParent = user.role === "parent";
  const isSameChild =
    user.role === "child" && String(targetUserId) === String(user.id);

  if (!isParent && !isSameChild) {
    return res.status(403).json({ error: "Access denied" });
  }

  return next();
}