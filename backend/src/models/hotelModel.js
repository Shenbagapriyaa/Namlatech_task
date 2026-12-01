const { pool, useDummyDb } = require('../config/db');
const dummyStore = require('./dummyHotelStore');

async function getHotels({ title = '', minPrice = null, maxPrice = null, limit = 5, offset = 0 }) {
  if (useDummyDb) {
    return dummyStore.findAll({ title, minPrice, maxPrice, limit, offset });
  }

  const conditions = [];
  const params = [];

  if (title && title.trim() !== '') {
    params.push(`%${title.trim()}%`);
    conditions.push(`title ILIKE $${params.length}`);
  }

  if (minPrice !== null && !Number.isNaN(minPrice)) {
    params.push(minPrice);
    conditions.push(`price >= $${params.length}`);
  }

  if (maxPrice !== null && !Number.isNaN(maxPrice)) {
    params.push(maxPrice);
    conditions.push(`price <= $${params.length}`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const countSql = `SELECT COUNT(*)::int AS total FROM hotels ${whereClause}`;
  const countResult = await pool.query(countSql, params);
  const total = countResult.rows[0].total;

  const dataParams = [...params, limit, offset];
  const dataSql = `
    SELECT id, title, description, image_path, latitude::float, longitude::float, price::float, created_at, updated_at
    FROM hotels
    ${whereClause}
    ORDER BY id DESC
    LIMIT $${params.length + 1} OFFSET $${params.length + 2}
  `;

  const dataResult = await pool.query(dataSql, dataParams);
  return { rows: dataResult.rows, total };
}

async function getHotelById(id) {
  if (useDummyDb) {
    return dummyStore.findById(id);
  }

  const sql = `
    SELECT id, title, description, image_path, latitude::float, longitude::float, price::float, created_at, updated_at
    FROM hotels
    WHERE id = $1
  `;
  const result = await pool.query(sql, [id]);
  return result.rows[0] || null;
}

async function createHotel({ title, description, imagePath, latitude, longitude, price }) {
  if (useDummyDb) {
    return dummyStore.create({
      title,
      description,
      image_path: imagePath,
      latitude,
      longitude,
      price,
    });
  }

  const sql = `
    INSERT INTO hotels (title, description, image_path, latitude, longitude, price)
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING id, title, description, image_path, latitude::float, longitude::float, price::float, created_at, updated_at
  `;
  const values = [title, description, imagePath, latitude, longitude, price];
  const result = await pool.query(sql, values);
  return result.rows[0];
}

async function updateHotel(id, { title, description, imagePath, latitude, longitude, price }) {
  if (useDummyDb) {
    const patch = { title, description, latitude, longitude, price };
    if (imagePath) {
      patch.image_path = imagePath;
    }
    return dummyStore.update(id, patch);
  }

  const fields = ['title = $1', 'description = $2', 'latitude = $3', 'longitude = $4', 'price = $5', 'updated_at = CURRENT_TIMESTAMP'];
  const values = [title, description, latitude, longitude, price];

  if (imagePath) {
    values.push(imagePath);
    fields.push(`image_path = $${values.length}`);
  }

  values.push(id);
  const sql = `
    UPDATE hotels
    SET ${fields.join(', ')}
    WHERE id = $${values.length}
    RETURNING id, title, description, image_path, latitude::float, longitude::float, price::float, created_at, updated_at
  `;

  const result = await pool.query(sql, values);
  return result.rows[0] || null;
}

async function deleteHotel(id) {
  if (useDummyDb) {
    return dummyStore.remove(id);
  }

  const sql = `
    DELETE FROM hotels
    WHERE id = $1
    RETURNING id, title, description, image_path, latitude::float, longitude::float, price::float
  `;
  const result = await pool.query(sql, [id]);
  return result.rows[0] || null;
}

module.exports = {
  getHotels,
  getHotelById,
  createHotel,
  updateHotel,
  deleteHotel,
};
