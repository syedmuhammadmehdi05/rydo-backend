const express = require('express');
const router = express.Router();
const rideController = require('../controllers/rideController');

// GET all pending rides (for drivers to poll)
router.get('/', rideController.getAvailableRides);

// POST create a new ride request (from passenger)
router.post('/', rideController.createRide);

// PATCH accept a ride (from driver)
router.patch('/:id/accept', async (req, res) => {
    req.body.rideId = req.params.id;
    return rideController.acceptRide(req, res);
});

module.exports = router;