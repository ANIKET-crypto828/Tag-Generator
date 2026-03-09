import { Router } from 'express';
import pool from '../db/pool.js';
import { categorizeProduct } from '../ai.js';
import { findOrCreateTag, insertProductFilters } from '../db/repository.js';

const router = Router();

router.post('/categorize-product', async (req, res) => {
  const { name, description } = req.body;

  if (!name) {
    return res.status(400).json({ error: 'Product name is required' });
  }

  const client = await pool.connect();

  try {
    // 1. Fetch categories and sustainability filters from DB
    const { rows: categories } = await client.query('SELECT name FROM categories');
    const { rows: filters } = await client.query('SELECT name FROM sustainability_filters');

    const categoryList = categories.map((c) => c.name).join(', ');
    const filterList = filters.map((f) => f.name).join(', ');

    // 2. Call Mistral AI
    const categorization = await categorizeProduct(name, description, categoryList, filterList);

    // 3. Validate the returned primary category exists in DB
    const { rows: categoryRows } = await client.query(
      'SELECT id FROM categories WHERE name = $1',
      [categorization.primaryCategory]
    );

    if (categoryRows.length === 0) {
      return res.status(500).json({
        error: 'Invalid category returned by AI',
        category: categorization.primaryCategory,
      });
    }

    const categoryId = categoryRows[0].id;

    // 4. Insert product
    const { rows: productRows } = await client.query(
      `INSERT INTO products (name, description, primary_category_id, sub_category)
       VALUES ($1, $2, $3, $4)
       RETURNING id`,
      [name, description || '', categoryId, categorization.subCategory]
    );

    const productId = productRows[0].id;

    // 5. Upsert tags and link to product
    for (const tagName of categorization.tags) {
      const tagId = await findOrCreateTag(client, tagName);
      await client.query(
        'INSERT INTO product_tags (product_id, tag_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        [productId, tagId]
      );
    }

    // 6. Link sustainability filters to product
    await insertProductFilters(client, productId, categorization.sustainabilityFilters);

    return res.json({
      success: true,
      productId,
      categorization: {
        primaryCategory: categorization.primaryCategory,
        subCategory: categorization.subCategory,
        tags: categorization.tags,
        sustainabilityFilters: categorization.sustainabilityFilters,
      },
    });
  } catch (err) {
    console.error('Error in /categorize-product:', err);
    return res.status(500).json({ error: 'Internal server error', details: err.message });
  } finally {
    client.release();
  }
});

export default router;