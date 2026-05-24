const { Client } = require("pg");

const client = new Client({
  host: "localhost",
  port: 5432,
  user: "postgres",
  password: "user123",
  database: "orders_db",
});

const customers = [
  "Alice",
  "Bob",
  "Charlie",
  "David",
  "Emma",
  "Sophia",
  "Liam",
  "Noah",
];

const products = [
  "Keyboard",
  "Mouse",
  "Monitor",
  "Laptop",
  "Phone",
  "Headphones",
];

const statuses = [
  "pending",
  "shipped",
  "delivered",
];

function randomItem(array) {

  return array[
    Math.floor(Math.random() * array.length)
  ];

}

async function insertOrder() {

  const customer =
    randomItem(customers);

  const product =
    randomItem(products);

  const status =
    randomItem(statuses);

  const result = await client.query(

    `
    INSERT INTO orders
    (customer_name, product_name, status)
    VALUES
    ($1, $2, $3)
    RETURNING *;
    `,

    [customer, product, status]

  );

  console.log(
    "[INSERT]",
    result.rows[0]
  );

}

async function updateOrder() {

  const result = await client.query(

    `
    UPDATE orders
    SET status = $1,
        updated_at = NOW()
    WHERE id = (

      SELECT id
      FROM orders
      ORDER BY RANDOM()
      LIMIT 1

    )
    RETURNING *;
    `,

    [randomItem(statuses)]

  );

  if (result.rows.length > 0) {

    console.log(
      "[UPDATE]",
      result.rows[0]
    );

  }

}

async function deleteOrder() {

  const result = await client.query(

    `
    DELETE FROM orders
    WHERE id = (

      SELECT id
      FROM orders
      ORDER BY RANDOM()
      LIMIT 1

    )
    RETURNING *;
    `

  );

  if (result.rows.length > 0) {

    console.log(
      "[DELETE]",
      result.rows[0]
    );

  }

}

async function startTraffic() {

  await client.connect();

  console.log(
    "Traffic generator started..."
  );

  setInterval(async () => {

    try {

      const random =
        Math.random();

      if (random < 0.4) {

        await insertOrder();

      } else if (random < 0.8) {

        await updateOrder();

      } else {

        await deleteOrder();

      }

    } catch (error) {

      console.error(
        "Traffic generation error:",
        error
      );

    }

  }, 2000);

}

startTraffic();