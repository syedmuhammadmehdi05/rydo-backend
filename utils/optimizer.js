// utils/optimizer.js
const axios = require('axios');

exports.calculateMultiSourceRoute = async (pickups, destination) => {
  // logic: 
  // 1. Sort pickups based on proximity (Greedy) or use a BST for node-mapping
  // 2. Call OSRM API for the actual geometry
  // 3. Return the optimized sequence
  
  const coordinates = [...pickups, destination].map(p => `${p.lng},${p.lat}`).join(';');
  const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${coordinates}?overview=full&geometries=geojson`;
  
  const response = await axios.get(osrmUrl);
  return response.data.routes[0]; 
};