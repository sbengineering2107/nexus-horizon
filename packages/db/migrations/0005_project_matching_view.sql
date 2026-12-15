-- One row per project in the shape the CRM's lead-to-project matching reads
-- (see nexus-horizon-crm/docs/projects-table.md). Read-only; the website owns the tables behind it.
CREATE OR REPLACE VIEW "public"."project_matching" AS
WITH latest_sheet AS (
  SELECT DISTINCT ON (project_id) project_id, as_of
  FROM project_prices
  ORDER BY project_id, as_of DESC
),
sheet AS (
  SELECT pp.* FROM project_prices pp
  JOIN latest_sheet l ON l.project_id = pp.project_id AND l.as_of = pp.as_of
),
prices AS (
  SELECT
    project_id,
    min(price) FILTER (WHERE NOT sold_out) AS price_min,
    max(coalesce(price_max, price)) FILTER (WHERE NOT sold_out) AS price_max,
    min(price) AS price_min_all,
    max(coalesce(price_max, price)) AS price_max_all,
    jsonb_agg(
      jsonb_build_object(
        'label', label,
        'carpetSqftMin', carpet_sqft,
        'carpetSqftMax', coalesce(carpet_sqft_max, carpet_sqft),
        'priceMin', price,
        'priceMax', coalesce(price_max, price)
      ) ORDER BY price
    ) FILTER (WHERE NOT sold_out) AS configurations
  FROM sheet
  GROUP BY project_id
),
latest_check AS (
  SELECT DISTINCT ON (project_id) project_id, current_completion
  FROM project_rera_checks
  ORDER BY project_id, checked_on DESC
)
SELECT
  p.slug,
  p.name,
  d.name AS developer,
  initcap(replace(p.area, '-', ' ')) AS area,
  p.type AS project_type,
  CASE p.status WHEN 'new-launch' THEN 'under-construction' ELSE p.status::text END AS status,
  CASE WHEN p.status = 'ready' THEN NULL ELSE to_date(
    coalesce(
      c.current_completion,
      (SELECT min(t->>'possession') FROM jsonb_array_elements(p.towers) t
        WHERE t->>'possession' IS NOT NULL AND t->>'status' <> 'sold-out'),
      p.developer_possession
    ) || '-01', 'YYYY-MM-DD')
  END AS possession_date,
  coalesce(pr.price_min, pr.price_min_all) AS price_min,
  coalesce(pr.price_max, pr.price_max_all) AS price_max,
  coalesce(pr.configurations, '[]'::jsonb) AS configurations,
  coalesce(
    p.rera_numbers->>0,
    (SELECT t->>'reraNumber' FROM jsonb_array_elements(p.towers) t WHERE t->>'reraNumber' IS NOT NULL LIMIT 1)
  ) AS rera_number,
  'https://www.nexushorizonadvisors.com/projects/' || p.slug AS url,
  (p.published AND NOT p.sample) AS is_active,
  p.updated_at
FROM projects p
JOIN developers d ON d.id = p.developer_id
LEFT JOIN prices pr ON pr.project_id = p.id
LEFT JOIN latest_check c ON c.project_id = p.id;
