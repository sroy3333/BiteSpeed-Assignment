// src/services/contactService.ts
import { Op } from "sequelize";
import { sequelize } from "../config/db";
import { Contact } from "../models/contactModel";

type IdentifyResult = {
  primaryContactId: number;
  emails: string[];
  phoneNumbers: string[];
  secondaryContactIds: number[];
};

export class ContactService {
  static async identify(email?: string | null, phoneNumber?: string | null): Promise<IdentifyResult> {
    email = email?.trim() || null;
    phoneNumber = phoneNumber?.trim() || null;

    return await sequelize.transaction(async (t) => {
      const ors: any[] = [];
      if (email) ors.push({ email });
      if (phoneNumber) ors.push({ phoneNumber });

      const directMatches = ors.length
        ? await Contact.findAll({ where: { [Op.or]: ors }, transaction: t })
        : [];

      if (!directMatches.length) {
        const primary = await Contact.create(
          {
            email: email ?? null,
            phoneNumber: phoneNumber ?? null,
            linkPrecedence: "primary",
          },
          { transaction: t }
        );
        return {
          primaryContactId: primary.id,
          emails: primary.email ? [primary.email] : [],
          phoneNumbers: primary.phoneNumber ? [primary.phoneNumber] : [],
          secondaryContactIds: [],
        };
      }

      const rootIds = Array.from(
        new Set(directMatches.map((c) => c.linkedId ?? c.id))
      );

      const cluster = await Contact.findAll({
        where: {
          [Op.or]: [{ id: rootIds }, { linkedId: rootIds }],
        },
        transaction: t,
      });

      let primaries = cluster.filter(
        (c) => c.linkPrecedence === "primary" || c.linkedId == null
      );

      if (primaries.length === 0) {
        primaries = cluster.filter((c) => rootIds.includes(c.id));
      }

      if (primaries.length === 0) {
        // Defensive fallback — shouldn't happen with valid data
        const fallback = await Contact.create(
          {
            email: email ?? null,
            phoneNumber: phoneNumber ?? null,
            linkPrecedence: "primary",
          },
          { transaction: t }
        );
        return {
          primaryContactId: fallback.id,
          emails: fallback.email ? [fallback.email] : [],
          phoneNumbers: fallback.phoneNumber ? [fallback.phoneNumber] : [],
          secondaryContactIds: [],
        };
      }

      primaries.sort((a, b) => {
        const ta = new Date(a.createdAt!).getTime();
        const tb = new Date(b.createdAt!).getTime();
        if (ta !== tb) return ta - tb;
        return a.id - b.id;
      });

      const oldestPrimary = primaries[0]!; // now guaranteed to exist

      const demoteIds = primaries.slice(1).map((p) => p.id);
      if (demoteIds.length) {
        await Contact.update(
          { linkPrecedence: "secondary", linkedId: oldestPrimary.id },
          { where: { id: demoteIds }, transaction: t }
        );
        await Contact.update(
          { linkedId: oldestPrimary.id },
          { where: { linkedId: demoteIds }, transaction: t }
        );
      }

      const mergedCluster = await Contact.findAll({
        where: { [Op.or]: [{ id: oldestPrimary.id }, { linkedId: oldestPrimary.id }] },
        transaction: t,
      });

      const emailsInCluster = new Set(
        mergedCluster.map((c) => c.email).filter((v): v is string => !!v)
      );
      const phonesInCluster = new Set(
        mergedCluster.map((c) => c.phoneNumber).filter((v): v is string => !!v)
      );

      const needsNewSecondary =
        (!!email && !emailsInCluster.has(email)) ||
        (!!phoneNumber && !phonesInCluster.has(phoneNumber));

      if (needsNewSecondary) {
        const newSec = await Contact.create(
          {
            email: email ?? null,
            phoneNumber: phoneNumber ?? null,
            linkPrecedence: "secondary",
            linkedId: oldestPrimary.id,
          },
          { transaction: t }
        );
        mergedCluster.push(newSec);
        if (newSec.email) emailsInCluster.add(newSec.email);
        if (newSec.phoneNumber) phonesInCluster.add(newSec.phoneNumber);
      }

      const emailList: string[] = [];
      if (oldestPrimary.email) emailList.push(oldestPrimary.email);
      for (const c of mergedCluster) {
        if (c.email && c.email !== oldestPrimary.email && !emailList.includes(c.email)) {
          emailList.push(c.email);
        }
      }

      const phoneList: string[] = [];
      if (oldestPrimary.phoneNumber) phoneList.push(oldestPrimary.phoneNumber);
      for (const c of mergedCluster) {
        if (c.phoneNumber && c.phoneNumber !== oldestPrimary.phoneNumber && !phoneList.includes(c.phoneNumber)) {
          phoneList.push(c.phoneNumber);
        }
      }

      const secondaryIds = mergedCluster
        .filter((c) => c.linkPrecedence === "secondary")
        .map((c) => c.id)
        .sort((a, b) => a - b);

      return {
        primaryContactId: oldestPrimary.id,
        emails: emailList,
        phoneNumbers: phoneList,
        secondaryContactIds: secondaryIds,
      };
    });
  }

  // ✅ Updated delete method
  static async delete(id: number): Promise<boolean> {
    try {
      const contact = await Contact.findByPk(id, { paranoid: false });
      if (!contact) return false;

      // ✅ Reassign or unlink secondaries first
      await Contact.update(
        { linkedId: null }, // unlink secondaries
        { where: { linkedId: id } }
      );

      await contact.destroy({ force: true }); // hard delete
       const count = await Contact.count({ paranoid: false });
      if (count === 0) {
        await sequelize.query("ALTER TABLE Contacts AUTO_INCREMENT = 1;");
      }
      return true;
    } catch (err) {
      console.error("Error deleting contact:", err);
      throw err;
    }
  }
}