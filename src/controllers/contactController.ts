// src/controllers/contactController.ts

import { Request, Response } from "express";
import { ContactService } from "../services/contactService";
import { Contact } from "../models/contactModel"; // ✅ import model so we can query with paranoid: false

// Identify Contact
export const identifyContact = async (req: Request, res: Response) => {
  const { email, phoneNumber } = req.body;

  if (!email && !phoneNumber) {
    return res
      .status(400)
      .json({ error: "At least one of email or phoneNumber is required" });
  }

  try {
    const contact = await ContactService.identify(email, phoneNumber);
    res.status(200).json({ contact });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

// Delete Contact
export const deleteContact = async (req: Request, res: Response) => {
  const { id } = req.params;

  if (!id) {
    return res.status(400).json({ error: "Contact ID is required" });
  }

  try {
    // ✅ Check if contact exists (even if soft-deleted)
    const contact = await Contact.findByPk(Number(id), { paranoid: false });
    if (!contact) {
      return res.status(404).json({ error: "Contact not found" });
    }

    // ✅ Call service to handle deletion (soft or hard)
    const deleted = await ContactService.delete(Number(id));
    if (!deleted) {
      return res.status(404).json({ error: "Contact not found" });
    }

    res.status(200).json({ message: "Contact deleted successfully" });
  } catch (err) {
    console.error("Delete contact failed:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
};
