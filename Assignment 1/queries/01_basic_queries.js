// RetailKart — Assignment 1
// Basic document counts and retrieval commands.

// Q1. Count customers
db.customers.aggregate([{ $count: "total_customers" }]);

// Q2. Count products
db.products.aggregate([{ $count: "total_products" }]);

// Q3. Count orders
db.orders.aggregate([{ $count: "total_orders" }]);

// Q4. Retrieve all customers
db.customers.find({});

// Q5. Find one customer by identifier
db.customers.find({ _id: "C001" });
