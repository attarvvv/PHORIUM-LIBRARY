import mysql from "mysql2/promise";

const connection = await mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "12345",
  database: "pwd_project",
});

export default connection;
