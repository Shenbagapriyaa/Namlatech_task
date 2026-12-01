const express = require('express');
const hotelController = require('../controllers/hotelController');
const { upload } = require('../middleware/upload');
const { validateHotelPayload } = require('../middleware/validateHotel');

const router = express.Router();

router.get('/', hotelController.listHotels);
router.get('/:id', hotelController.getHotel);
router.post('/', upload.single('image'), validateHotelPayload(true), hotelController.createHotel);
router.put('/:id', upload.single('image'), validateHotelPayload(false), hotelController.updateHotel);
router.delete('/:id', hotelController.deleteHotel);

module.exports = router;
