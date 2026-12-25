PRAGMA foreign_keys = ON;
CREATE TABLE users (id INTEGER PRIMARY KEY, email TEXT UNIQUE NOT NULL);
CREATE TABLE products (id INTEGER PRIMARY KEY, sku TEXT UNIQUE NOT NULL, stock INTEGER NOT NULL CHECK (stock >= 0), price_cents INTEGER NOT NULL CHECK (price_cents >= 0));
CREATE TABLE orders (id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id), status TEXT NOT NULL CHECK (status IN ('DRAFT','PAID','CANCELLED')), total_cents INTEGER NOT NULL CHECK (total_cents >= 0));
CREATE TABLE order_items (order_id INTEGER NOT NULL REFERENCES orders(id), product_id INTEGER NOT NULL REFERENCES products(id), qty INTEGER NOT NULL CHECK (qty > 0), unit_cents INTEGER NOT NULL, PRIMARY KEY (order_id, product_id));
CREATE INDEX idx_orders_user_status ON orders(user_id, status);

INSERT INTO users VALUES (1, 'amina@example.com');
INSERT INTO products VALUES (10, 'KB-1', 2, 5000);

BEGIN;
UPDATE products SET stock = stock - 2 WHERE id = 10 AND stock >= 2;
INSERT INTO orders VALUES (100, 1, 'PAID', 10000);
INSERT INTO order_items VALUES (100, 10, 2, 5000);
COMMIT;

-- Attempt oversell: affects 0 rows safely
UPDATE products SET stock = stock - 1 WHERE id = 10 AND stock >= 1;
SELECT 'oversell_rows', changes(), stock FROM products WHERE id = 10;
