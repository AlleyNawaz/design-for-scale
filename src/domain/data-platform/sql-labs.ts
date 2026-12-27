import type { SqlCatalog, SqlRow } from './sql-engine';

export const SQL_FIXTURE: SqlCatalog = {
  customers: [
    { customer_id: 1, name: 'Ada', city: 'London', signup_month: '2026-01' },
    { customer_id: 2, name: 'Ben', city: 'Paris', signup_month: '2026-01' },
    { customer_id: 3, name: 'Cy', city: 'London', signup_month: '2026-02' },
    { customer_id: 4, name: 'Dee', city: 'Berlin', signup_month: '2026-02' },
  ],
  products: [
    { product_id: 10, name: 'Notebook', category: 'office', price: 5 },
    { product_id: 11, name: 'Pen', category: 'office', price: 1.5 },
    { product_id: 12, name: 'Desk', category: 'furniture', price: 80 },
  ],
  orders: [
    { order_id: 100, customer_id: 1, order_date: '2026-01-02', status: 'paid' },
    { order_id: 101, customer_id: 2, order_date: '2026-01-03', status: 'paid' },
    { order_id: 102, customer_id: 1, order_date: '2026-01-04', status: 'cancelled' },
    { order_id: 103, customer_id: 3, order_date: '2026-02-01', status: 'paid' },
    { order_id: 104, customer_id: 1, order_date: '2026-02-02', status: 'paid' },
    { order_id: 105, customer_id: 4, order_date: '2026-02-03', status: 'paid' },
  ],
  order_items: [
    { order_id: 100, product_id: 10, qty: 2, unit_price: 5 },
    { order_id: 100, product_id: 11, qty: 4, unit_price: 1.5 },
    { order_id: 101, product_id: 12, qty: 1, unit_price: 80 },
    { order_id: 102, product_id: 10, qty: 1, unit_price: 5 },
    { order_id: 103, product_id: 11, qty: 2, unit_price: 1.5 },
    { order_id: 104, product_id: 10, qty: 1, unit_price: 5 },
    { order_id: 105, product_id: 12, qty: 1, unit_price: 80 },
  ],
  events: [
    { event_id: 'e1', user_id: 1, event_time: '2026-01-02 09:00:00', event_minute: 0, event_name: 'view' },
    { event_id: 'e2', user_id: 1, event_time: '2026-01-02 09:05:00', event_minute: 5, event_name: 'cart' },
    { event_id: 'e3', user_id: 1, event_time: '2026-01-02 09:40:00', event_minute: 40, event_name: 'view' },
    { event_id: 'e4', user_id: 2, event_time: '2026-01-02 10:00:00', event_minute: 60, event_name: 'view' },
    { event_id: 'e5', user_id: 2, event_time: '2026-01-02 10:02:00', event_minute: 62, event_name: 'purchase' },
    { event_id: 'e1', user_id: 1, event_time: '2026-01-02 09:00:00', event_minute: 0, event_name: 'view' },
    { event_id: 'e6', user_id: 3, event_time: '2026-01-03 11:00:00', event_minute: 1500, event_name: 'view' },
    { event_id: 'e7', user_id: 1, event_time: '2026-01-03 08:00:00', event_minute: 1320, event_name: 'purchase' },
  ],
  payments: [
    { payment_id: 1, order_id: 100, amount: 16, paid_at: '2026-01-02' },
    { payment_id: 2, order_id: 101, amount: 80, paid_at: '2026-01-03' },
    { payment_id: 3, order_id: 103, amount: 3, paid_at: '2026-02-01' },
    { payment_id: 4, order_id: 104, amount: 5, paid_at: '2026-02-02' },
    { payment_id: 5, order_id: 105, amount: 80, paid_at: '2026-02-03' },
  ],
};

export const SQL_FIXTURE_DDL = `
CREATE TABLE customers(customer_id INTEGER, name TEXT, city TEXT, signup_month TEXT);
INSERT INTO customers VALUES (1,'Ada','London','2026-01'),(2,'Ben','Paris','2026-01'),(3,'Cy','London','2026-02'),(4,'Dee','Berlin','2026-02');
CREATE TABLE products(product_id INTEGER, name TEXT, category TEXT, price REAL);
INSERT INTO products VALUES (10,'Notebook','office',5.0),(11,'Pen','office',1.5),(12,'Desk','furniture',80.0);
CREATE TABLE orders(order_id INTEGER, customer_id INTEGER, order_date TEXT, status TEXT);
INSERT INTO orders VALUES (100,1,'2026-01-02','paid'),(101,2,'2026-01-03','paid'),(102,1,'2026-01-04','cancelled'),(103,3,'2026-02-01','paid'),(104,1,'2026-02-02','paid'),(105,4,'2026-02-03','paid');
CREATE TABLE order_items(order_id INTEGER, product_id INTEGER, qty INTEGER, unit_price REAL);
INSERT INTO order_items VALUES (100,10,2,5.0),(100,11,4,1.5),(101,12,1,80.0),(102,10,1,5.0),(103,11,2,1.5),(104,10,1,5.0),(105,12,1,80.0);
CREATE TABLE events(event_id TEXT, user_id INTEGER, event_time TEXT, event_minute INTEGER, event_name TEXT);
INSERT INTO events VALUES ('e1',1,'2026-01-02 09:00:00',0,'view'),('e2',1,'2026-01-02 09:05:00',5,'cart'),('e3',1,'2026-01-02 09:40:00',40,'view'),('e4',2,'2026-01-02 10:00:00',60,'view'),('e5',2,'2026-01-02 10:02:00',62,'purchase'),('e1',1,'2026-01-02 09:00:00',0,'view'),('e6',3,'2026-01-03 11:00:00',1500,'view'),('e7',1,'2026-01-03 08:00:00',1320,'purchase');
CREATE TABLE payments(payment_id INTEGER, order_id INTEGER, amount REAL, paid_at TEXT);
INSERT INTO payments VALUES (1,100,16.0,'2026-01-02'),(2,101,80.0,'2026-01-03'),(3,103,3.0,'2026-02-01'),(4,104,5.0,'2026-02-02'),(5,105,80.0,'2026-02-03');
`;

export interface SqlLab {
  id: string;
  title: string;
  problem: string;
  schemaNote: string;
  solution: string;
  columns: string[];
  expected: SqlRow[];
  explanation: string;
  mistakes: string[];
  challenge: string;
  sqliteOnly?: boolean;
}

export const SQL_LABS: SqlLab[] = [
  {
    id: 'sql-dau',
    title: 'Daily active users',
    problem: 'Count distinct users per event day. Duplicate event ids must not inflate the user count.',
    schemaNote: 'events(event_id, user_id, event_time, event_minute, event_name)',
    solution: "SELECT substr(event_time,1,10) AS day, COUNT(DISTINCT user_id) AS dau FROM events GROUP BY day ORDER BY day",
    columns: ['day', 'dau'],
    expected: [
      { day: '2026-01-02', dau: 2 },
      { day: '2026-01-03', dau: 2 },
    ],
    explanation: 'substr takes the calendar day. COUNT DISTINCT ignores repeated rows for the same user.',
    mistakes: ['Counting events instead of distinct users.', 'Grouping by the full timestamp.'],
    challenge: 'Return DAU only for users who also purchased that day.',
  },
  {
    id: 'sql-revenue',
    title: 'Monthly revenue',
    problem: 'Sum paid order-line revenue by month. Cancelled orders must not count.',
    schemaNote: 'orders join order_items on order_id',
    solution: "SELECT substr(o.order_date,1,7) AS month, ROUND(SUM(i.qty * i.unit_price),2) AS revenue FROM orders o JOIN order_items i ON i.order_id = o.order_id WHERE o.status = 'paid' GROUP BY month ORDER BY month",
    columns: ['month', 'revenue'],
    expected: [
      { month: '2026-01', revenue: 96 },
      { month: '2026-02', revenue: 88 },
    ],
    explanation: 'The grain is the order line. Filter paid orders before aggregating.',
    mistakes: ['Including cancelled order 102.', 'Summing payments and order lines together.'],
    challenge: 'Break revenue down by product category as well as month.',
  },
  {
    id: 'sql-retention',
    title: 'Customer retention',
    problem: 'Of customers with a paid order in January, how many also paid in February?',
    schemaNote: 'orders(customer_id, order_date, status)',
    solution: "WITH jan AS (SELECT DISTINCT customer_id FROM orders WHERE status = 'paid' AND order_date LIKE '2026-01%'), feb AS (SELECT DISTINCT customer_id FROM orders WHERE status = 'paid' AND order_date LIKE '2026-02%') SELECT COUNT(*) AS jan_buyers, SUM(CASE WHEN feb.customer_id IS NOT NULL THEN 1 ELSE 0 END) AS retained FROM jan LEFT JOIN feb ON feb.customer_id = jan.customer_id",
    columns: ['jan_buyers', 'retained'],
    expected: [{ jan_buyers: 2, retained: 1 }],
    explanation: 'January paid buyers are Ada and Ben. Only Ada pays again in February.',
    mistakes: ['Counting February buyers who never bought in January.', 'Using an inner join and losing non-retained January buyers from the denominator.'],
    challenge: 'Return the retention rate as retained divided by jan_buyers.',
  },
  {
    id: 'sql-running',
    title: 'Running totals',
    problem: 'Show daily paid revenue and the running total across days.',
    schemaNote: 'paid orders and order_items',
    solution: "WITH daily AS (SELECT o.order_date AS day, SUM(i.qty * i.unit_price) AS revenue FROM orders o JOIN order_items i ON i.order_id = o.order_id WHERE o.status = 'paid' GROUP BY o.order_date) SELECT day, revenue, SUM(revenue) OVER (ORDER BY day) AS running_revenue FROM daily ORDER BY day",
    columns: ['day', 'revenue', 'running_revenue'],
    expected: [
      { day: '2026-01-02', revenue: 16, running_revenue: 16 },
      { day: '2026-01-03', revenue: 80, running_revenue: 96 },
      { day: '2026-02-01', revenue: 3, running_revenue: 99 },
      { day: '2026-02-02', revenue: 5, running_revenue: 104 },
      { day: '2026-02-03', revenue: 80, running_revenue: 184 },
    ],
    explanation: 'Aggregate to day first, then apply a running SUM ordered by day.',
    mistakes: ['Running the window over raw order lines.', 'Forgetting to exclude cancelled orders.'],
    challenge: 'Add a running total partitioned by month.',
  },
  {
    id: 'sql-session',
    title: 'Sessionization',
    problem: 'Assign session numbers per user. A new session starts after more than 30 minutes of inactivity. Deduplicate repeated event ids first.',
    schemaNote: 'events.event_minute is minutes from 2026-01-02 09:00',
    solution: "WITH dedup AS (SELECT DISTINCT event_id, user_id, event_minute FROM events), ordered AS (SELECT event_id, user_id, event_minute, LAG(event_minute) OVER (PARTITION BY user_id ORDER BY event_minute, event_id) AS prev_minute FROM dedup) SELECT user_id, event_id, event_minute, SUM(CASE WHEN prev_minute IS NULL OR event_minute - prev_minute > 30 THEN 1 ELSE 0 END) OVER (PARTITION BY user_id ORDER BY event_minute, event_id) AS session_n FROM ordered ORDER BY user_id, event_minute, event_id",
    columns: ['user_id', 'event_id', 'event_minute', 'session_n'],
    expected: [
      { user_id: 1, event_id: 'e1', event_minute: 0, session_n: 1 },
      { user_id: 1, event_id: 'e2', event_minute: 5, session_n: 1 },
      { user_id: 1, event_id: 'e3', event_minute: 40, session_n: 2 },
      { user_id: 1, event_id: 'e7', event_minute: 1320, session_n: 3 },
      { user_id: 2, event_id: 'e4', event_minute: 60, session_n: 1 },
      { user_id: 2, event_id: 'e5', event_minute: 62, session_n: 1 },
      { user_id: 3, event_id: 'e6', event_minute: 1500, session_n: 1 },
    ],
    explanation: 'LAG finds the previous event for the same user. A gap over 30 minutes increments the session number.',
    mistakes: ['Sessionizing before removing the duplicate e1 row.', 'Using processing order instead of event time.'],
    challenge: 'Emit one row per session with start, end, and event count.',
  },
  {
    id: 'sql-dedup',
    title: 'Duplicate event removal',
    problem: 'Keep one row per event_id.',
    schemaNote: 'events contains a repeated e1 row',
    solution: "SELECT event_id, user_id, event_time, event_name FROM (SELECT event_id, user_id, event_time, event_name, ROW_NUMBER() OVER (PARTITION BY event_id ORDER BY event_time) AS rn FROM events) numbered WHERE rn = 1 ORDER BY event_id",
    columns: ['event_id', 'user_id', 'event_time', 'event_name'],
    expected: [
      { event_id: 'e1', user_id: 1, event_time: '2026-01-02 09:00:00', event_name: 'view' },
      { event_id: 'e2', user_id: 1, event_time: '2026-01-02 09:05:00', event_name: 'cart' },
      { event_id: 'e3', user_id: 1, event_time: '2026-01-02 09:40:00', event_name: 'view' },
      { event_id: 'e4', user_id: 2, event_time: '2026-01-02 10:00:00', event_name: 'view' },
      { event_id: 'e5', user_id: 2, event_time: '2026-01-02 10:02:00', event_name: 'purchase' },
      { event_id: 'e6', user_id: 3, event_time: '2026-01-03 11:00:00', event_name: 'view' },
      { event_id: 'e7', user_id: 1, event_time: '2026-01-03 08:00:00', event_name: 'purchase' },
    ],
    explanation: 'ROW_NUMBER partitions by event_id and keeps the first ordered row.',
    mistakes: ['Using DISTINCT on the whole row when later duplicates can carry a corrected payload.', 'Deleting duplicates without a deterministic order.'],
    challenge: 'Keep the latest row when a corrected payload arrives later.',
  },
  {
    id: 'sql-funnel',
    title: 'Funnel analysis',
    problem: 'Count distinct users who viewed, added to cart, and purchased.',
    schemaNote: 'events.event_name is view, cart, or purchase',
    solution: "SELECT COUNT(DISTINCT CASE WHEN event_name = 'view' THEN user_id END) AS viewers, COUNT(DISTINCT CASE WHEN event_name = 'cart' THEN user_id END) AS carters, COUNT(DISTINCT CASE WHEN event_name = 'purchase' THEN user_id END) AS buyers FROM events",
    columns: ['viewers', 'carters', 'buyers'],
    expected: [{ viewers: 3, carters: 1, buyers: 2 }],
    explanation: 'Conditional distinct counts measure each funnel step without forcing every user through every step.',
    mistakes: ['Counting events instead of users.', 'Requiring a cart event before counting a purchase.'],
    challenge: 'Compute view-to-purchase conversion.',
  },
  {
    id: 'sql-cohort',
    title: 'Cohort analysis',
    problem: 'Count distinct paid buyers by customer signup month.',
    schemaNote: 'customers.signup_month and orders',
    solution: "SELECT c.signup_month, COUNT(DISTINCT o.customer_id) AS buyers FROM customers c LEFT JOIN orders o ON o.customer_id = c.customer_id AND o.status = 'paid' GROUP BY c.signup_month ORDER BY c.signup_month",
    columns: ['signup_month', 'buyers'],
    expected: [
      { signup_month: '2026-01', buyers: 2 },
      { signup_month: '2026-02', buyers: 2 },
    ],
    explanation: 'The cohort is the signup month. COUNT DISTINCT ignores customers with no paid order because NULL does not count.',
    mistakes: ['Counting orders instead of customers.', 'Dropping customers with no orders by using an inner join when the question asks for cohort size rather than buyers.'],
    challenge: 'Also return cohort size and buyer conversion.',
  },
  {
    id: 'sql-rolling',
    title: 'Rolling averages',
    problem: 'Show daily paid revenue and a 3-day rolling average.',
    schemaNote: 'paid daily revenue',
    solution: "WITH daily AS (SELECT o.order_date AS day, SUM(i.qty * i.unit_price) AS revenue FROM orders o JOIN order_items i ON i.order_id = o.order_id WHERE o.status = 'paid' GROUP BY o.order_date), rolled AS (SELECT day, revenue, AVG(revenue) OVER (ORDER BY day ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS rolling_avg FROM daily) SELECT day, revenue, ROUND(rolling_avg, 2) AS rolling_avg FROM rolled ORDER BY day",
    columns: ['day', 'revenue', 'rolling_avg'],
    expected: [
      { day: '2026-01-02', revenue: 16, rolling_avg: 16 },
      { day: '2026-01-03', revenue: 80, rolling_avg: 48 },
      { day: '2026-02-01', revenue: 3, rolling_avg: 33 },
      { day: '2026-02-02', revenue: 5, rolling_avg: 29.33 },
      { day: '2026-02-03', revenue: 80, rolling_avg: 29.33 },
    ],
    explanation: 'Aggregate to one revenue value per day, then average the current day and the two preceding observed days.',
    mistakes: ['Averaging order lines instead of daily totals.', 'Using a calendar window when some days have no paid orders and the question asked for the last three observed days.'],
    challenge: 'Compute a 3-calendar-day average that inserts missing days as zero.',
  },
  {
    id: 'sql-rank',
    title: 'Product ranking',
    problem: 'Rank products by paid revenue.',
    schemaNote: 'products, orders, order_items',
    solution: "WITH revenue AS (SELECT p.name AS name, SUM(i.qty * i.unit_price) AS revenue FROM order_items i JOIN orders o ON o.order_id = i.order_id AND o.status = 'paid' JOIN products p ON p.product_id = i.product_id GROUP BY p.name) SELECT name, revenue, RANK() OVER (ORDER BY revenue DESC) AS rnk FROM revenue ORDER BY rnk, name",
    columns: ['name', 'revenue', 'rnk'],
    expected: [
      { name: 'Desk', revenue: 160, rnk: 1 },
      { name: 'Notebook', revenue: 15, rnk: 2 },
      { name: 'Pen', revenue: 9, rnk: 3 },
    ],
    explanation: 'Aggregate first, then rank the grouped revenue.',
    mistakes: ['Ranking order lines instead of products.', 'Including cancelled lines.'],
    challenge: 'Use DENSE_RANK and explain the difference if two products tie. DENSE_RANK is outside the browser subset.',
    sqliteOnly: false,
  },
  {
    id: 'sql-recursive',
    title: 'Recursive date spine',
    problem: 'Generate every calendar day from 2026-01-02 through 2026-01-04.',
    schemaNote: 'No source table is required.',
    solution: "WITH RECURSIVE days(day) AS (SELECT '2026-01-02' UNION ALL SELECT date(day, '+1 day') FROM days WHERE day < '2026-01-04') SELECT day FROM days",
    columns: ['day'],
    expected: [{ day: '2026-01-02' }, { day: '2026-01-03' }, { day: '2026-01-04' }],
    explanation: 'A recursive CTE seeds the first day and adds one day until the stop condition.',
    mistakes: ['Omitting the stop condition and creating an unbounded recursion.', 'Using UNION instead of UNION ALL when duplicates cannot appear and the extra distinct work is unnecessary.'],
    challenge: 'Left join the date spine to daily revenue so missing days appear as zero.',
    sqliteOnly: true,
  },
];
