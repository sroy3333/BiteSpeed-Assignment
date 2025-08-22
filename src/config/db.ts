import { Sequelize } from "sequelize";

export const sequelize = new Sequelize("identity-reconciliation", "root", "Pgoen201gssbr$", {
  host: "localhost",
  dialect: "mysql",
  logging: false,
});
