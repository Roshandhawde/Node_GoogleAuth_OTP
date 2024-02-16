import { DataTypes } from "sequelize";

import { sequelize } from "./index.js";

export const employee = sequelize.define("employee", {
  //model attribute are defined here,
  EmployeeId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    autoIncrement: true,
    primaryKey: true,
  },
  FirstName: {
    type: DataTypes.STRING(50),
    allowNull: false,
  },
  LastName: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  Designation: {
    type: DataTypes.STRING(30),
    allowNull: true,
  },
  ReportsTo: {
    type: DataTypes.INTEGER,
    // references: {
    //   model: "employee",
    //   key: "employeeId",
    // },
    allowNull: true,
  },
  joiningDate: {
    type: DataTypes.DATEONLY,
    defaultValue: DataTypes.NOW,
  },
  refreshToken: {
    type: DataTypes.STRING(225),
    allowNull: true,
    unique: true,
  },
});

export const customer = sequelize.define("customer", {
  customerId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    autoIncrement: true,
    primaryKey: true,
  },
  phoneNumber: {
    type: DataTypes.FLOAT,
    allowNull: false,
    unique: true,
  },
  emailId: {
    type: DataTypes.STRING(225),
    allowNull: true,
    unique: true,
  },
  firstName: {
    type: DataTypes.STRING(225),
    allowNull: false,
    unique: false,
  },
  lastName: {
    type: DataTypes.STRING(225),
    allowNull: false,
    unique: false,
  },
  loginToken: {
    type: DataTypes.STRING(225),
    allowNull: true,
  },
  refreshToken: {
    type: DataTypes.STRING(225),
    allowNull: true,
  },
  otp: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  password: {
    type: DataTypes.STRING(225),
    allowNull: false,
  },
});
