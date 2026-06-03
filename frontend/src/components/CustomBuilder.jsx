import React, { useState, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { CameraControls, Grid, Edges } from '@react-three/drei';
import { Box, Layers, Hammer, Droplet, Eraser } from 'lucide-react';
import * as THREE from 'three';

const GRID_SIZE = 100;
const CELL_SIZE = 5;

const MATERIALS = {
  concrete: { color: '#e5e5e5', roughness: 0.8, metalness: 0.1 },
  dark_brick: { color: '#2a2a2a', roughness: 0.9, metalness: 0.1 },
  wood: { color: '#8b5a2b', roughness: 0.8, metalness: 0.0 },
  clear_glass: { color: '#ffffff', roughness: 0.0, metalness: 0.5, transmission: 0.9, ior: 1.5, thickness: 2, transparent: true, opacity: 0.6 },
  roof_slate: { color: '#1a1a1a', roughness: 0.9, metalness: 0.1 }
};

const TOOLS = [
  { id: 'block', name: 'Block', icon: <Box size={18} /> },
  { id: 'wall_x', name: 'Wall (X)', icon: <Layers size={18} /> },
  { id: 'wall_z', name: 'Wall (Z)', icon: <Layers size={18} style={{ transform: 'rotate(90deg)' }} /> },
  { id: 'roof', name: 'Roof', icon: <Hammer size={18} /> },
  { id: 'eraser', name: 'Eraser', icon: <Eraser size={18} /> }
];

function BuilderObject({ obj, onInteract, onPointerMove }) {
  const isRoof = obj.type === 'roof';
  const isWallX = obj.type === 'wall_x';
  const isWallZ = obj.type === 'wall_z';
  
  let args = [CELL_SIZE, CELL_SIZE, CELL_SIZE];
  if (isWallX) args = [CELL_SIZE, CELL_SIZE, CELL_SIZE * 0.2];
  if (isWallZ) args = [CELL_SIZE * 0.2, CELL_SIZE, CELL_SIZE];

  const materialProps = isRoof ? MATERIALS.roof_slate : MATERIALS[obj.material];
  
  // Use Physical material for glass, Standard for others to optimize
  const isGlass = obj.material === 'clear_glass';

  return (
    <mesh 
      position={obj.position} 
      onClick={(e) => onInteract(e, obj)}
      onPointerMove={(e) => onPointerMove(e, obj)}
    >
      {isRoof ? (
        <coneGeometry args={[CELL_SIZE / Math.sqrt(2), CELL_SIZE, 4]} />
      ) : (
        <boxGeometry args={args} />
      )}
      
      {isGlass ? (
        <meshPhysicalMaterial {...materialProps} />
      ) : (
        <meshStandardMaterial {...materialProps} />
      )}
      
      {!isRoof && <Edges scale={1.001} color="#333" />}
    </mesh>
  );
}

function PreviewObject({ position, tool, material }) {
  if (!position || tool === 'eraser') return null;

  const isRoof = tool === 'roof';
  const isWallX = tool === 'wall_x';
  const isWallZ = tool === 'wall_z';
  
  let args = [CELL_SIZE, CELL_SIZE, CELL_SIZE];
  if (isWallX) args = [CELL_SIZE, CELL_SIZE, CELL_SIZE * 0.2];
  if (isWallZ) args = [CELL_SIZE * 0.2, CELL_SIZE, CELL_SIZE];

  const baseProps = isRoof ? MATERIALS.roof_slate : MATERIALS[material];

  return (
    <mesh position={position}>
      {isRoof ? (
        <coneGeometry args={[CELL_SIZE / Math.sqrt(2), CELL_SIZE, 4]} />
      ) : (
        <boxGeometry args={args} />
      )}
      <meshStandardMaterial 
        {...baseProps} 
        transparent={true} 
        opacity={0.3} 
      />
      <Edges scale={1.01} color="#fff" />
    </mesh>
  );
}

export default function CustomBuilder() {
  const [objects, setObjects] = useState([]);
  const [selectedTool, setSelectedTool] = useState('block');
  const [selectedMaterial, setSelectedMaterial] = useState('concrete');
  const [previewPos, setPreviewPos] = useState(null);
  const cameraControlRef = useRef(null);

  const getTargetPosition = (e, targetObj) => {
    let x, y, z;
    if (targetObj) {
      const normal = e.face.normal.clone().transformDirection(e.object.matrixWorld).normalize();
      x = targetObj.position[0] + Math.round(normal.x) * CELL_SIZE;
      y = targetObj.position[1] + Math.round(normal.y) * CELL_SIZE;
      z = targetObj.position[2] + Math.round(normal.z) * CELL_SIZE;
    } else {
      x = Math.round(e.point.x / CELL_SIZE) * CELL_SIZE;
      z = Math.round(e.point.z / CELL_SIZE) * CELL_SIZE;
      y = selectedTool === 'roof' ? CELL_SIZE / 2 : CELL_SIZE / 2;
    }
    return [x, y, z];
  };

  const handlePointerMove = (e, targetObj = null) => {
    e.stopPropagation();
    const pos = getTargetPosition(e, targetObj);
    setPreviewPos(pos);
  };

  const handlePointerDown = (e, targetObj = null) => {
    e.stopPropagation();

    if (selectedTool === 'eraser') {
      if (targetObj) {
        setObjects(objects.filter(o => o.id !== targetObj.id));
      }
      return;
    }

    const pos = getTargetPosition(e, targetObj);

    const newObj = {
      id: Date.now() + Math.random(),
      type: selectedTool,
      material: selectedMaterial,
      position: pos
    };

    setObjects([...objects, newObj]);
  };

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', display: 'flex', flexDirection: 'column', background: '#0a0a0a' }}>
      {/* Top Toolbar */}
      <div style={{
        position: 'absolute',
        top: 20,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 10,
        display: 'flex',
        gap: '20px',
        background: '#111',
        padding: '12px 20px',
        borderRadius: '8px',
        border: '1px solid #333'
      }}>
        {/* Tool Selection */}
        <div style={{ display: 'flex', gap: '8px', borderRight: '1px solid #333', paddingRight: '20px' }}>
          {TOOLS.map(tool => (
            <button
              key={tool.id}
              onClick={() => setSelectedTool(tool.id)}
              style={{
                background: selectedTool === tool.id ? '#ededed' : 'transparent',
                color: selectedTool === tool.id ? '#000' : '#888',
                border: '1px solid',
                borderColor: selectedTool === tool.id ? '#ededed' : 'transparent',
                borderRadius: '6px',
                padding: '6px 12px',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '4px',
                fontSize: '0.75rem',
                fontWeight: '500',
                transition: 'all 0.15s'
              }}
              title={tool.name}
            >
              {tool.icon}
              {tool.name}
            </button>
          ))}
        </div>

        {/* Material Selection */}
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <Droplet size={18} color="#888" style={{ marginRight: '5px' }} />
          {Object.keys(MATERIALS).map(mat => (
            <button
              key={mat}
              onClick={() => setSelectedMaterial(mat)}
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                background: MATERIALS[mat].color,
                border: selectedMaterial === mat ? '2px solid #ededed' : '2px solid #333',
                cursor: 'pointer',
                opacity: selectedMaterial === mat ? 1 : 0.6,
                transition: 'all 0.15s'
              }}
              title={mat.replace('_', ' ').toUpperCase()}
            />
          ))}
        </div>
      </div>

      {/* Clear Button */}
      <button 
        onClick={() => setObjects([])}
        style={{
          position: 'absolute',
          bottom: 20,
          right: 20,
          zIndex: 10,
          background: '#111',
          color: '#ff4d4f',
          border: '1px solid #333',
          padding: '8px 16px',
          borderRadius: '6px',
          fontWeight: '500',
          cursor: 'pointer',
          transition: 'all 0.15s'
        }}
        onMouseOver={(e) => e.target.style.background = '#1a0505'}
        onMouseOut={(e) => e.target.style.background = '#111'}
      >
        Clear Model
      </button>

      {/* 3D Canvas */}
      <Canvas shadows camera={{ position: [50, 50, 50], fov: 50 }} onPointerOut={() => setPreviewPos(null)}>
        <color attach="background" args={['#0a0a0a']} />
        <CameraControls ref={cameraControlRef} makeDefault />
        <ambientLight intensity={0.5} />
        <directionalLight position={[100, 200, 50]} intensity={1.5} castShadow />
        
        {/* Grid and Ground */}
        <Grid 
          position={[0, 0, 0]} 
          args={[GRID_SIZE, GRID_SIZE]} 
          cellSize={CELL_SIZE} 
          cellThickness={1} 
          cellColor="#222" 
          sectionSize={CELL_SIZE * 5} 
          sectionThickness={1.5} 
          sectionColor="#444" 
          fadeDistance={200}
        />
        
        {/* Invisible plane for ground clicks */}
        <mesh 
          rotation={[-Math.PI / 2, 0, 0]} 
          position={[0, -0.1, 0]} 
          onClick={(e) => handlePointerDown(e)}
          onPointerMove={(e) => handlePointerMove(e)}
        >
          <planeGeometry args={[GRID_SIZE * 2, GRID_SIZE * 2]} />
          <meshStandardMaterial color="#0a0a0a" roughness={0.9} metalness={0.1} />
        </mesh>

        {/* Render Built Objects */}
        {objects.map(obj => (
          <BuilderObject 
            key={obj.id} 
            obj={obj} 
            onInteract={handlePointerDown} 
            onPointerMove={handlePointerMove}
          />
        ))}

        {/* Hover Preview Block */}
        <PreviewObject position={previewPos} tool={selectedTool} material={selectedMaterial} />
      </Canvas>
    </div>
  );
}
