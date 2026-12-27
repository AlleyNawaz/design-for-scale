import type { SqlRow } from '@/domain/data-platform/sql-engine';

export interface DatabaseSqlLab {
  id: string;
  title: string;
  problem: string;
  schema: string;
  sample: string;
  solution: string;
  columns: string[];
  expected: SqlRow[];
  hints: string[];
  explanation: string;
  mistakes: string[];
  performance: string;
  sqliteOnly?: boolean;
}

const SCHEMA =
  'Shared fixture: customers, products, orders, order_items, events, payments. Names and ids are synthetic.';

export const DATABASE_SQL_LABS: DatabaseSqlLab[] = [
  {
    id: 'db-sql-filter',
    title: 'Filter and sort customers',
    problem: 'Return London customers ordered by name.',
    schema: SCHEMA,
    sample: 'customers includes Ada and Cy in London, Ben in Paris, and Dee in Berlin.',
    solution: "SELECT name, city FROM customers WHERE city = 'London' ORDER BY name",
    columns: ['name', 'city'],
    expected: [
      { name: 'Ada', city: 'London' },
      { name: 'Cy', city: 'London' },
    ],
    hints: ['Filter with WHERE before ORDER BY.', 'ORDER BY name is ascending by default.'],
    explanation: 'The predicate keeps only London rows. Sorting by name puts Ada before Cy.',
    mistakes: ['Filtering after the client receives every row.', 'Sorting by city when the request asked for name order.'],
    performance: 'On a large table, an index on city can help only if the predicate is selective enough.',
  },
  {
    id: 'db-sql-paid-join',
    title: 'Join paid orders to customers',
    problem: 'Return customer name and order id for every paid order, ordered by order id.',
    schema: SCHEMA,
    sample: 'Order 102 is cancelled and must not appear.',
    solution:
      "SELECT c.name, o.order_id FROM customers c JOIN orders o ON o.customer_id = c.customer_id WHERE o.status = 'paid' ORDER BY o.order_id",
    columns: ['name', 'order_id'],
    expected: [
      { name: 'Ada', order_id: 100 },
      { name: 'Ben', order_id: 101 },
      { name: 'Cy', order_id: 103 },
      { name: 'Ada', order_id: 104 },
      { name: 'Dee', order_id: 105 },
    ],
    hints: ['Join on customer_id.', 'Filter status after the join or in WHERE.'],
    explanation: 'The inner join keeps only orders with a matching customer. The status filter drops the cancelled order.',
    mistakes: ['Joining without the customer key.', 'Leaving cancelled orders in a paid-order report.'],
    performance: 'An index on orders.customer_id or a primary key on customers.id usually supports this join.',
  },
  {
    id: 'db-sql-city-count',
    title: 'Count customers by city',
    problem: 'Return each city and the number of customers, ordered by city.',
    schema: SCHEMA,
    sample: 'London has two customers. Paris and Berlin have one each.',
    solution: 'SELECT city, COUNT(*) AS n FROM customers GROUP BY city ORDER BY city',
    columns: ['city', 'n'],
    expected: [
      { city: 'Berlin', n: 1 },
      { city: 'London', n: 2 },
      { city: 'Paris', n: 1 },
    ],
    hints: ['GROUP BY city.', 'COUNT(*) counts rows in each group.'],
    explanation: 'Grouping collapses customer rows into one row per city.',
    mistakes: ['Selecting name without grouping it.', 'Using HAVING when a WHERE filter on city would do.'],
    performance: 'A sequential aggregate is fine on a small table. Large tables may hash or sort the grouping keys.',
  },
  {
    id: 'db-sql-having',
    title: 'Keep cities with more than one customer',
    problem: 'Return cities that have more than one customer.',
    schema: SCHEMA,
    sample: 'Only London has two customers.',
    solution: 'SELECT city, COUNT(*) AS n FROM customers GROUP BY city HAVING COUNT(*) > 1 ORDER BY city',
    columns: ['city', 'n'],
    expected: [{ city: 'London', n: 2 }],
    hints: ['HAVING filters groups.', 'WHERE cannot use COUNT(*).'],
    explanation: 'HAVING runs after grouping, so it can keep only cities whose count is greater than 1.',
    mistakes: ['Putting COUNT(*) in WHERE.', 'Forgetting GROUP BY city.'],
    performance: 'The engine still has to form the groups before HAVING can drop them.',
  },
  {
    id: 'db-sql-left-cancelled',
    title: 'Keep customers when joining cancelled orders',
    problem: 'Return every customer name and the cancelled order id if one exists. Customers without a cancelled order must still appear.',
    schema: SCHEMA,
    sample: 'Only Ada has cancelled order 102.',
    solution:
      "SELECT c.name, o.order_id FROM customers c LEFT JOIN orders o ON o.customer_id = c.customer_id AND o.status = 'cancelled' ORDER BY c.name",
    columns: ['name', 'order_id'],
    expected: [
      { name: 'Ada', order_id: 102 },
      { name: 'Ben', order_id: null },
      { name: 'Cy', order_id: null },
      { name: 'Dee', order_id: null },
    ],
    hints: ['Put the cancelled filter in ON, not WHERE.', 'LEFT JOIN keeps unmatched customers.'],
    explanation: 'A WHERE filter on the right table would drop customers whose cancelled order id is NULL.',
    mistakes: ['Writing WHERE o.status = cancelled after a LEFT JOIN.', 'Using INNER JOIN and losing Ben, Cy, and Dee.'],
    performance: 'The join still needs a customer_id access path on orders for large tables.',
  },
  {
    id: 'db-sql-cte',
    title: 'Count paid orders with a CTE',
    problem: 'Using a CTE of paid orders, return each customer name and paid order count, including customers with zero.',
    schema: SCHEMA,
    sample: 'Ada has two paid orders. Ben, Cy, and Dee have one each.',
    solution:
      "WITH paid AS (SELECT customer_id, order_id FROM orders WHERE status = 'paid') SELECT c.name, COUNT(p.order_id) AS paid_orders FROM customers c LEFT JOIN paid p ON p.customer_id = c.customer_id GROUP BY c.name ORDER BY c.name",
    columns: ['name', 'paid_orders'],
    expected: [
      { name: 'Ada', paid_orders: 2 },
      { name: 'Ben', paid_orders: 1 },
      { name: 'Cy', paid_orders: 1 },
      { name: 'Dee', paid_orders: 1 },
    ],
    hints: ['The CTE filters paid orders first.', 'COUNT the order id, not *.'],
    explanation: 'The CTE names the paid-order set. The left join and COUNT(order_id) keep a zero only when no paid order matches.',
    mistakes: ['COUNT(*) after a left join, which counts the unmatched customer row as 1.', 'Dropping the CTE filter and counting cancelled orders.'],
    performance: 'A CTE is a readability tool here. Some engines inline it. Do not assume it is always materialized.',
  },
  {
    id: 'db-sql-page',
    title: 'Return the two cheapest products',
    problem: 'Return the two cheapest products, ordered by price and then name.',
    schema: SCHEMA,
    sample: 'Prices are Pen 1.5, Notebook 5, and Desk 80.',
    solution: 'SELECT name, price FROM products ORDER BY price, name LIMIT 2',
    columns: ['name', 'price'],
    expected: [
      { name: 'Pen', price: 1.5 },
      { name: 'Notebook', price: 5 },
    ],
    hints: ['ORDER BY price, name.', 'LIMIT 2 keeps the first two ordered rows.'],
    explanation: 'LIMIT pagination returns the first page of an ordered result. Deep OFFSET pages are outside this browser evaluator and still walk skipped rows on a real engine.',
    mistakes: ['Using LIMIT without ORDER BY.', 'Skipping the price sort.'],
    performance: 'Keyset pagination is usually better than a large OFFSET for deep pages. This evaluator supports LIMIT and does not support OFFSET.',
  },
  {
    id: 'db-sql-recursive',
    title: 'Recursive customer id walk',
    problem: 'Use a recursive CTE to list customer ids from 1 through 4.',
    schema: 'This example does not need the shop fixture. It teaches recursion.',
    sample: 'Start at 1 and add 1 until 4.',
    solution:
      'WITH RECURSIVE nums(n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM nums WHERE n < 4) SELECT n FROM nums ORDER BY n',
    columns: ['n'],
    expected: [{ n: 1 }, { n: 2 }, { n: 3 }, { n: 4 }],
    hints: ['The anchor is SELECT 1.', 'The recursive arm stops at n < 4.'],
    explanation: 'The recursive CTE starts with 1 and appends the next integer until the stop condition fails.',
    mistakes: ['Omitting the stop condition.', 'Expecting the browser evaluator to run recursive CTEs.'],
    performance: 'Unbounded recursion can run until a configured limit. Always set a stop condition.',
    sqliteOnly: true,
  },
];
