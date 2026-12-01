const fs = require('fs');
const path = require('path');
const hotelModel = require('../models/hotelModel');
const { uploadsDir } = require('../middleware/upload');
const { cleanupUploadedFile } = require('../middleware/validateHotel');

function deleteFileFromUploads(imagePath) {
  if (!imagePath || !imagePath.startsWith('/uploads/')) return;
  const filename = path.basename(imagePath);
  const fullPath = path.join(uploadsDir, filename);

  if (fs.existsSync(fullPath)) {
    fs.unlink(fullPath, (err) => {
      if (err) {
        console.warn(`Could not delete image ${filename}:`, err.message);
      }
    });
  }
}

async function listHotels(req, res, next) {
  try {
    const title = req.query.title || '';
    const minPrice = req.query.minPrice !== undefined && req.query.minPrice !== '' ? Number(req.query.minPrice) : null;
    const maxPrice = req.query.maxPrice !== undefined && req.query.maxPrice !== '' ? Number(req.query.maxPrice) : null;

    const rawLimit = Number(req.query.limit);
    const rawOffset = Number(req.query.offset);
    const limit = !Number.isNaN(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 50) : 5;
    const offset = !Number.isNaN(rawOffset) && rawOffset >= 0 ? rawOffset : 0;

    if (minPrice !== null && Number.isNaN(minPrice)) {
      return res.status(400).json({ message: 'minPrice must be a valid number.' });
    }
    if (maxPrice !== null && Number.isNaN(maxPrice)) {
      return res.status(400).json({ message: 'maxPrice must be a valid number.' });
    }

    const { rows, total } = await hotelModel.getHotels({
      title,
      minPrice,
      maxPrice,
      limit,
      offset,
    });

    res.json({
      data: rows,
      pagination: {
        total,
        limit,
        offset,
        totalPages: Math.ceil(total / limit) || 1,
        currentPage: Math.floor(offset / limit) + 1,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function getHotel(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id) || id <= 0) {
      return res.status(400).json({ message: 'Invalid hotel ID.' });
    }

    const hotel = await hotelModel.getHotelById(id);
    if (!hotel) {
      return res.status(404).json({ message: 'Hotel not found.' });
    }

    res.json({ data: hotel });
  } catch (err) {
    next(err);
  }
}

async function createHotel(req, res, next) {
  try {
    const imagePath = `/uploads/${req.file.filename}`;
    const created = await hotelModel.createHotel({
      ...req.validatedHotel,
      imagePath,
    });

    res.status(201).json({
      message: 'Hotel created successfully.',
      data: created,
    });
  } catch (err) {
    cleanupUploadedFile(req.file);
    next(err);
  }
}

async function updateHotel(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id) || id <= 0) {
      cleanupUploadedFile(req.file);
      return res.status(400).json({ message: 'Invalid hotel ID.' });
    }

    const existing = await hotelModel.getHotelById(id);
    if (!existing) {
      cleanupUploadedFile(req.file);
      return res.status(404).json({ message: 'Hotel not found.' });
    }

    const newImagePath = req.file ? `/uploads/${req.file.filename}` : null;
    const updated = await hotelModel.updateHotel(id, {
      ...req.validatedHotel,
      imagePath: newImagePath,
    });

    if (newImagePath && existing.image_path) {
      deleteFileFromUploads(existing.image_path);
    }

    res.json({
      message: 'Hotel updated successfully.',
      data: updated,
    });
  } catch (err) {
    cleanupUploadedFile(req.file);
    next(err);
  }
}

async function deleteHotel(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id) || id <= 0) {
      return res.status(400).json({ message: 'Invalid hotel ID.' });
    }

    const deleted = await hotelModel.deleteHotel(id);
    if (!deleted) {
      return res.status(404).json({ message: 'Hotel not found.' });
    }

    // By default delete the associated image from disk unless ?deleteImage=false is explicitly passed
    const shouldDeleteImage = req.query.deleteImage !== 'false';
    if (shouldDeleteImage && deleted.image_path) {
      deleteFileFromUploads(deleted.image_path);
    }

    res.json({
      message: 'Hotel deleted successfully.',
      data: deleted,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listHotels,
  getHotel,
  createHotel,
  updateHotel,
  deleteHotel,
};
