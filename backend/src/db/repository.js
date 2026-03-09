export async function findOrCreateTag(client, tagName) {
  const { rows: existing } = await client.query(
    'SELECT id FROM tags WHERE name = $1',
    [tagName]
  );

  if (existing.length > 0) return existing[0].id;

  const { rows: created } = await client.query(
    'INSERT INTO tags (name) VALUES ($1) RETURNING id',
    [tagName]
  );

  return created[0].id;
}

export async function insertProductFilters(client, productId, filterNames) {
  for (const filterName of filterNames) {
    const { rows } = await client.query(
      'SELECT id FROM sustainability_filters WHERE name = $1',
      [filterName]
    );

    if (rows.length > 0) {
      await client.query(
        'INSERT INTO product_filters (product_id, filter_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        [productId, rows[0].id]
      );
    }
  }
}