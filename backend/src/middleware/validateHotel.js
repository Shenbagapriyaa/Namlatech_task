const fs = require('fs');

function cleanupUploadedFile(file) {
  if (file && file.path && fs.existsSync(file.path)) {
    fs.unlink(file.path, () => {});
  }
}

function validateHotelPayload(requireImage = true) {
  return (req, res, next) => {
    const errors = {};
    const { title, description, latitude, longitude, price } = req.body;

    if (!title || typeof title !== 'string' || title.trim().length < 3) {
      errors.title = 'Title is required and must be at least 3 characters.';
    } else if (title.trim().length > 150) {
      errors.title = 'Title must not exceed 150 characters.';
    }

    if (!description || typeof description !== 'string' || description.trim().length < 10) {
      errors.description = 'Description is required and must be at least 10 characters.';
    }

    const latNum = Number(latitude);
    if (latitude === undefined || latitude === '' || Number.isNaN(latNum) || latNum < -90 || latNum > 90) {
      errors.latitude = 'Latitude must be a valid number between -90 and 90.';
    }

    const lngNum = Number(longitude);
    if (longitude === undefined || longitude === '' || Number.isNaN(lngNum) || lngNum < -180 || lngNum > 180) {
      errors.longitude = 'Longitude must be a valid number between -180 and 180.';
    }

    const priceNum = Number(price);
    if (price === undefined || price === '' || Number.isNaN(priceNum) || priceNum <= 0) {
      errors.price = 'Price must be a valid number greater than 0.';
    }

    if (requireImage && !req.file) {
      errors.image = 'Hotel image is required.';
    }

    if (Object.keys(errors).length > 0) {
      cleanupUploadedFile(req.file);
      return res.status(400).json({
        message: 'Validation failed.',
        errors,
      });
    }

    req.validatedHotel = {
      title: title.trim(),
      description: description.trim(),
      latitude: Number(latNum.toFixed(6)),
      longitude: Number(lngNum.toFixed(6)),
      price: Number(priceNum.toFixed(2)),
    };

    next();
  };
}

module.exports = {
  validateHotelPayload,
  cleanupUploadedFile,
};
