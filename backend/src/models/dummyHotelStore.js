const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, '..', '..', 'data', 'hotels.json');

function readStore() {
  const raw = fs.readFileSync(DATA_FILE, 'utf-8');
  return JSON.parse(raw);
}

function writeStore(hotels) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(hotels, null, 2), 'utf-8');
}

function findAll({ title = '', minPrice = null, maxPrice = null, limit = 5, offset = 0 }) {
  const hotels = readStore();
  const normalizedTitle = title.trim().toLowerCase();

  const filtered = hotels
    .filter((hotel) => {
      if (normalizedTitle && !hotel.title.toLowerCase().includes(normalizedTitle)) {
        return false;
      }
      const price = Number(hotel.price);
      if (minPrice !== null && price < minPrice) {
        return false;
      }
      if (maxPrice !== null && price > maxPrice) {
        return false;
      }
      return true;
    })
    .sort((a, b) => b.id - a.id);

  const total = filtered.length;
  const rows = filtered.slice(offset, offset + limit);

  return { rows, total };
}

function findById(id) {
  const hotels = readStore();
  return hotels.find((hotel) => hotel.id === Number(id)) || null;
}

function create({ title, description, image_path, latitude, longitude, price }) {
  const hotels = readStore();
  const nextId = hotels.length > 0 ? Math.max(...hotels.map((h) => h.id)) + 1 : 1;
  const now = new Date().toISOString();

  const newHotel = {
    id: nextId,
    title,
    description,
    image_path,
    latitude: Number(latitude),
    longitude: Number(longitude),
    price: Number(price),
    created_at: now,
    updated_at: now,
  };

  hotels.push(newHotel);
  writeStore(hotels);
  return newHotel;
}

function update(id, fields) {
  const hotels = readStore();
  const index = hotels.findIndex((hotel) => hotel.id === Number(id));
  if (index === -1) {
    return null;
  }

  const existing = hotels[index];
  const updated = {
    ...existing,
    ...fields,
    latitude: fields.latitude !== undefined ? Number(fields.latitude) : existing.latitude,
    longitude: fields.longitude !== undefined ? Number(fields.longitude) : existing.longitude,
    price: fields.price !== undefined ? Number(fields.price) : existing.price,
    updated_at: new Date().toISOString(),
  };

  hotels[index] = updated;
  writeStore(hotels);
  return updated;
}

function remove(id) {
  const hotels = readStore();
  const index = hotels.findIndex((hotel) => hotel.id === Number(id));
  if (index === -1) {
    return null;
  }

  const [deleted] = hotels.splice(index, 1);
  writeStore(hotels);
  return deleted;
}

module.exports = {
  findAll,
  findById,
  create,
  update,
  remove,
};
