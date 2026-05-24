const { Client } = require("pg");

const client = new Client({
  host: "localhost",
  port: 5432,
  user: "postgres",
  password: "user123",
  database: "orders_db",
});

async function clearDatabase() {

  try {

    await client.connect();

    console.log("Connected to database");

    const result = await client.query(
      `
      DELETE FROM orders;
      `
    );

    console.log(
      "All orders deleted successfully"
    );

  } catch (error) {

    console.error(
      "Error clearing database:",
      error
    );

  } finally {

    await client.end();

    console.log("Database connection closed");

  }

}

clearDatabase();