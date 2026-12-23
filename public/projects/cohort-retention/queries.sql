-- 1_reconcile: does the cleaned table still add up to the source?
SELECT COUNT(*) AS lines, COUNT(DISTINCT invoice) AS orders, ROUND(SUM(qty * price), 2) AS revenue,
       ROUND(100.0 * SUM(CASE WHEN customer IS NULL THEN qty * price ELSE 0 END) / SUM(qty * price), 1) AS pct_revenue_without_customer
FROM sales;

-- 2_cohorts: of the customers who first bought in month M, how many bought again k months later?
WITH first AS (SELECT customer, MIN(month_no) AS m0 FROM sales WHERE customer IS NOT NULL GROUP BY customer),
     active AS (SELECT DISTINCT s.customer, f.m0, s.month_no - f.m0 AS k FROM sales s JOIN first f USING (customer))
SELECT m0, k, COUNT(*) AS customers, ROUND(100.0 * COUNT(*) / FIRST_VALUE(COUNT(*)) OVER (PARTITION BY m0 ORDER BY k), 1) AS pct
FROM active GROUP BY m0, k ORDER BY m0, k;

-- 3_ladder: how many customers go from order 1 to 2, 2 to 3 and so on within 90 days? Only orders with 90 full days after them count.
-- Customers seen in the first 90 days are left out: their real first order may be older than the data.
WITH new AS (SELECT customer FROM sales WHERE customer IS NOT NULL GROUP BY customer HAVING MIN(day) >= 90),
     days AS (SELECT DISTINCT customer, day FROM sales JOIN new USING (customer)),
     steps AS (SELECT customer, day, ROW_NUMBER() OVER w AS n, LEAD(day) OVER w - day AS gap FROM days WINDOW w AS (PARTITION BY customer ORDER BY day))
SELECT n AS from_order, COUNT(*) AS customers, SUM(CASE WHEN gap <= 90 THEN 1 ELSE 0 END) AS came_back,
       ROUND(100.0 * SUM(CASE WHEN gap <= 90 THEN 1 ELSE 0 END) / COUNT(*), 1) AS pct
FROM steps WHERE day <= (SELECT MAX(day) FROM sales) - 90 AND n <= 6 GROUP BY n ORDER BY n;

-- 4_first_order: does the size of the first order go with coming back? Four equal groups by value.
WITH new AS (SELECT customer FROM sales WHERE customer IS NOT NULL GROUP BY customer HAVING MIN(day) >= 90),
     orders AS (SELECT customer, day, SUM(qty * price) AS value FROM sales JOIN new USING (customer) GROUP BY customer, day),
     steps AS (SELECT *, ROW_NUMBER() OVER w AS n, LEAD(day) OVER w - day AS gap FROM orders WINDOW w AS (PARTITION BY customer ORDER BY day)),
     firsts AS (SELECT *, NTILE(4) OVER (ORDER BY value) AS quarter FROM steps WHERE n = 1 AND day <= (SELECT MAX(day) FROM sales) - 90)
SELECT quarter, COUNT(*) AS customers, ROUND(MIN(value), 0) AS from_value, ROUND(MAX(value), 0) AS to_value,
       ROUND(100.0 * SUM(CASE WHEN gap <= 90 THEN 1 ELSE 0 END) / COUNT(*), 1) AS pct_back
FROM firsts GROUP BY quarter ORDER BY quarter;

-- 5_concentration: what share of revenue comes from the top tenth of customers?
WITH v AS (SELECT customer, SUM(qty * price) AS value FROM sales WHERE customer IS NOT NULL GROUP BY customer),
     t AS (SELECT *, NTILE(10) OVER (ORDER BY value DESC) AS tenth FROM v)
SELECT tenth, COUNT(*) AS customers, ROUND(100.0 * SUM(value) / SUM(SUM(value)) OVER (), 1) AS pct_revenue FROM t GROUP BY tenth ORDER BY tenth;

-- 6_new_or_old: revenue each month from first-month customers and from earlier ones
WITH first AS (SELECT customer, MIN(month_no) AS m0 FROM sales WHERE customer IS NOT NULL GROUP BY customer)
SELECT month_no, COUNT(DISTINCT CASE WHEN month_no = m0 THEN customer END) AS new_customers, ROUND(SUM(CASE WHEN month_no = m0 THEN qty * price ELSE 0 END), 0) AS new_revenue,
       ROUND(SUM(CASE WHEN month_no > m0 THEN qty * price ELSE 0 END), 0) AS old_revenue
FROM sales JOIN first USING (customer) GROUP BY month_no ORDER BY month_no;
