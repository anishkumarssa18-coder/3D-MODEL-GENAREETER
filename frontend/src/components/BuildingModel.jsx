import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Edges } from '@react-three/drei';

export default function BuildingModel({ modelData }) {
  const group = useRef();

  useFrame((state) => {
    if (group.current) {
      group.current.rotation.y += 0.001;
    }
  });

  if (!modelData || modelData.length === 0) return null;

  return (
    <group ref={group}>
      {modelData.map((floor) => (
        <group key={floor.id} position={[0, floor.yPos, 0]}>
          {/* Floor base/ceiling (Clean Dark Minimal) */}
          <mesh position={[0, -floor.height/2 + 0.5, 0]}>
             <boxGeometry args={[floor.width, 1, floor.length]} />
             <meshStandardMaterial 
                color="#1a1a1a" 
                roughness={0.8} 
                metalness={0.1}
             />
             <Edges scale={1.001} color="#333333" />
          </mesh>

          {/* Rooms (Translucent Minimal) */}
          {floor.rooms && floor.rooms.map((room) => (
            <mesh key={room.id} position={[room.cx, 0, room.cz]}>
              <boxGeometry args={[room.w * 0.95, floor.height * 0.9, room.l * 0.95]} />
              <meshStandardMaterial 
                color="#e5e5e5"
                transparent={true}
                opacity={0.85}
                roughness={0.2}
                metalness={0.1}
              />
              <Edges 
                scale={1.001} 
                color="#888888" 
              />
            </mesh>
          ))}
        </group>
      ))}
      
      {/* Clean Ground Plane */}
      <mesh position={[0, -0.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1000, 1000]} />
        <meshStandardMaterial 
          color="#0a0a0a" 
          roughness={0.9} 
          metalness={0.1} 
        />
      </mesh>
    </group>
  );
}
