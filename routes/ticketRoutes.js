const express = require("express");
const router = express.Router();

const Ticket = require("../models/Ticket");
const TicketStatusLog = require("../models/TicketStatusLog");

const auth = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");
const { formatTicket } = require("../utils/formatters");

router.post("/", auth, allowRoles("USER", "MANAGER"), async (req, res) => {
  try {
    const ticket = await Ticket.create({
      ...req.body,
      createdBy: req.user.id
    });

    await ticket.populate("createdBy assignedTo");
    return res.status(201).json(formatTicket(ticket));
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
});

router.get("/", auth, async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === "SUPPORT") {
      filter.assignedTo = req.user.id;
    }

    if (req.user.role === "USER") {
      filter.createdBy = req.user.id;
    }

    const tickets = await Ticket.find(filter).populate("createdBy assignedTo");
    return res.json(tickets.map(formatTicket));
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
});

router.patch("/:id/assign", auth, allowRoles("MANAGER", "SUPPORT"), async (req, res) => {
  try {
    const ticket = await Ticket.findByIdAndUpdate(
      req.params.id,
      { assignedTo: req.body.assignedTo },
      { new: true }
    ).populate("createdBy assignedTo");

    if (!ticket) {
      return res.status(404).json({ message: "Ticket not found" });
    }

    return res.json(formatTicket(ticket));
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
});

router.patch("/:id/status", auth, allowRoles("MANAGER", "SUPPORT"), async (req, res) => {
  try {
    const ticket = await Ticket.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    ).populate("createdBy assignedTo");

    if (!ticket) {
      return res.status(404).json({ message: "Ticket not found" });
    }

    return res.json(formatTicket(ticket));
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
});

router.delete("/:id", auth, allowRoles("MANAGER"), async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ message: "Ticket not found" });
    }

    await Ticket.findByIdAndDelete(req.params.id);
    return res.json({ message: "Ticket deleted" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;