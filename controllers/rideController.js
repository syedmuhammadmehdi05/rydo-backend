// backend/controllers/rideController.js
const supabase = require('../config/supabase');

// 1. Passenger requests a ride with multiple pickups
// We pack distance, duration, optimized_route INTO the destination jsonb
// because the DB table doesn't have separate columns for them yet.
exports.createRide = async (req, res) => {
    const { pickup_points, destination, passenger_id, fare, distance, duration, optimized_route } = req.body;

    try {
        // Bundle extra data inside destination jsonb
        const enrichedDestination = {
            ...destination,
            _distance: distance,
            _duration: duration,
            _optimized_route: optimized_route
        };

        const { data, error } = await supabase
            .from('rides')
            .insert([{
                passenger_id,
                pickup_points,
                destination: enrichedDestination,
                fare,
                status: 'pending'
            }])
            .select();

        if (error) throw error;
        
        // Unpack for the response
        const ride = unpackRide(data[0]);
        res.status(201).json(ride);
    } catch (err) {
        console.error('createRide error:', err);
        res.status(500).json({ error: "Failed to initialize ride optimization mission.", detail: err.message });
    }
};

// 2. Driver fetches all nearby pending rides
exports.getAvailableRides = async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('rides')
            .select('*')
            .eq('status', 'pending');

        if (error) throw error;
        
        // Unpack the bundled data for each ride
        const rides = (data || []).map(unpackRide);
        res.json(rides);
    } catch (err) {
        console.error('getAvailableRides error:', err);
        res.status(500).json({ error: "Could not sync with fleet network." });
    }
};

// 3. Driver accepts a ride
exports.acceptRide = async (req, res) => {
    const { rideId, driverId } = req.body;
    try {
        const { data, error } = await supabase
            .from('rides')
            .update({ status: 'accepted' })
            .eq('id', rideId)
            .select();

        if (error) throw error;
        const ride = unpackRide(data[0]);
        res.json({ message: "Mission Accepted", ride });
    } catch (err) {
        res.status(500).json({ error: "Failed to establish link with passenger." });
    }
};

// Helper: unpack _distance, _duration, _optimized_route from destination blob
function unpackRide(row) {
    if (!row || !row.destination) return row;
    const dest = row.destination;
    return {
        ...row,
        distance: dest._distance || 0,
        duration: dest._duration || 0,
        optimized_route: dest._optimized_route || null,
        destination: {
            lat: dest.lat,
            lng: dest.lng,
            address: dest.address
        }
    };
}