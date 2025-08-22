import { DataTypes, Model, Optional } from "sequelize";
import { sequelize } from "../config/db";

export interface ContactAttributes {
  id: number;
  phoneNumber?: string | null;   // can be string, null, or undefined
  email?: string | null;
  linkedId?: number | null;
  linkPrecedence: "primary" | "secondary";
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
}

// "id, createdAt, updatedAt, deletedAt" are auto-handled by Sequelize
export type ContactCreationAttributes = Optional<
  ContactAttributes,
  "id" | "createdAt" | "updatedAt" | "deletedAt"
>;

export class Contact
  extends Model<ContactAttributes, ContactCreationAttributes>
  implements ContactAttributes
{
  public id!: number;
  public phoneNumber?: string | null;
  public email?: string | null;
  public linkedId?: number | null;
  public linkPrecedence!: "primary" | "secondary";
  public createdAt?: Date;
  public updatedAt?: Date;
  public deletedAt?: Date | null;
}

Contact.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    phoneNumber: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    linkedId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
      references: {

        model: "Contacts", // Sequelize pluralizes automatically
        key: "id",
      },
    },
    linkPrecedence: {
      type: DataTypes.ENUM("primary", "secondary"),
      allowNull: false,
    },
    createdAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    updatedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    deletedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: "Contacts",
    timestamps: true,
  }
);


