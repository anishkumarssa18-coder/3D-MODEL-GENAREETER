const express = require('express');
const cors = require('cors');
const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

function generateFloorPlan(width, length) {
  const w2 = width / 2;
  const l2 = length / 2;
  const w3 = width / 3;

  return [
    { name: 'Living Hall', x: 0, z: 0, w: w2 * 1.5, l: l2, color: '#fef08a' }, 
    { name: 'Kitchen', x: w2 * 1.5, z: 0, w: width - (w2 * 1.5), l: l2, color: '#fca5a5' }, 
    { name: 'Bedroom 1', x: 0, z: l2, w: w2, l: l2, color: '#bfdbfe' }, 
    { name: 'Bathroom', x: w2, z: l2, w: w3, l: l2, color: '#bbf7d0' }, 
    { name: 'Bedroom 2', x: w2 + w3, z: l2, w: width - w2 - w3, l: l2, color: '#e9d5ff' }, 
  ].map((room, idx) => ({
    ...room,
    id: `room_${idx}`,
    cx: room.x + (room.w / 2) - (width / 2),
    cz: room.z + (room.l / 2) - (length / 2)
  }));
}

// API route to generate 3D building data based on simple parameters
app.post('/api/generate-building', (req, res) => {
  const { width, length, floors } = req.body;
  
  if (!width || !length || !floors) {
    return res.status(400).json({ error: 'Missing parameters (width, length, floors)' });
  }

  const blueprint = {
    dimensions: { width: parseFloat(width), length: parseFloat(length) },
    floors: parseInt(floors),
    roomsPerFloor: 5,
  };

  const modelData = [];
  const floorHeight = 10;
  
  for (let i = 0; i < blueprint.floors; i++) {
    modelData.push({
      id: `floor_${i+1}`,
      level: i + 1,
      yPos: i * floorHeight + (floorHeight / 2),
      width: blueprint.dimensions.width,
      length: blueprint.dimensions.length,
      height: floorHeight,
      rooms: generateFloorPlan(blueprint.dimensions.width, blueprint.dimensions.length)
    });
  }

  res.json({
    message: 'Building generated successfully',
    blueprint,
    modelData
  });
});

app.listen(port, () => {
  console.log(`Backend server running on http://localhost:${port}`);
});
