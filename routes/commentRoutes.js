const express = require("express");
const router = express.Router();

const Ticket = require("../models/Ticket");
const Comment = require("../models/TicketComment");

const auth = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");
const { formatComment } = require("../utils/formatters");


router.post(
  "/tickets/:id/comments",
  auth,
  allowRoles("MANAGER", "SUPPORT", "USER"),
  async (req, res) => {
    try {
      const ticket = await Ticket.findById(req.params.id);
      if (!ticket) {
        return res.status(404).json({ message: "Ticket not found" });
      }

      const isManager = req.user.role === "MANAGER";
      const isOwner = ticket.createdBy.toString() === req.user.id;
      const isAssignedSupport =
        req.user.role === "SUPPORT" &&
        ticket.assignedTo?.toString() === req.user.id;

      if (!isManager && !isOwner && !isAssignedSupport) {
        return res.status(403).json({ message: "Access denied" });
      }

      const comment = await Comment.create({
        ticket: ticket._id,
        user: req.user.id,
        comment: req.body.comment
      });

      await comment.populate("user");
      return res.status(201).json(formatComment(comment));
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Server error" });
    }
  }
);

router.get("/tickets/:id/comments", auth, async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ message: "Ticket not found" });
    }

    const isManager = req.user.role === "MANAGER";
    const isOwner = ticket.createdBy.toString() === req.user.id;
    const isAssignedSupport =
      req.user.role === "SUPPORT" &&
      ticket.assignedTo?.toString() === req.user.id;

    if (!isManager && !isOwner && !isAssignedSupport) {
      return res.status(403).json({ message: "Access denied" });
    }

    const comments = await Comment.find({ ticket: ticket._id }).populate("user");
    return res.json(comments.map(formatComment));
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
});

router.patch("/comments/:id", auth, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    if (
      req.user.role !== "MANAGER" &&
      comment.user.toString() !== req.user.id
    ) {
      return res.status(403).json({ message: "Access denied" });
    }

    comment.comment = req.body.comment;
    await comment.save();
    await comment.populate("user");

    return res.json(formatComment(comment));
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
});

router.delete("/comments/:id", auth, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    if (
      req.user.role !== "MANAGER" &&
      comment.user.toString() !== req.user.id
    ) {
      return res.status(403).json({ message: "Access denied" });
    }

    await comment.deleteOne();
    return res.json({ message: "Comment deleted" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;