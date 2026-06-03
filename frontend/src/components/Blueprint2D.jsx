import React from 'react';
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";
import { ZoomIn, ZoomOut, Maximize, Move } from 'lucide-react';

export default function Blueprint2D({ floor }) {
  if (!floor || !floor.rooms) return null;

  // Calculate base dimensions for the blueprint
  // We make it reasonably large so zooming in has detail
  const baseScale = 20; // 20px per meter
  const widthPx = floor.width * baseScale;
  const lengthPx = floor.length * baseScale;

  return (
    <div style={{
      width: '100%',
      height: '100%',
      background: '#020617', 
      position: 'absolute',
      top: 0,
      left: 0,
      zIndex: 5,
      overflow: 'hidden'
    }}>
      <TransformWrapper
        initialScale={1}
        minScale={0.1}
        maxScale={10}
        centerOnInit={true}
        wheel={{ step: 0.1 }}
      >
        {({ zoomIn, zoomOut, resetTransform, centerView }) => (
          <>
            <div style={{
                position: 'absolute',
                top: '20px',
                right: '20px',
                display: 'flex',
                gap: '10px',
                zIndex: 10,
                background: 'rgba(30, 41, 59, 0.8)',
                padding: '10px',
                borderRadius: '8px',
                backdropFilter: 'blur(10px)',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                border: '1px solid #334155'
            }}>
              <button 
                onClick={() => zoomIn()} 
                title="Zoom In"
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: '5px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <ZoomIn size={20} color="#38bdf8" />
              </button>
              <button 
                onClick={() => zoomOut()} 
                title="Zoom Out"
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: '5px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <ZoomOut size={20} color="#38bdf8" />
              </button>
              <button 
                onClick={() => resetTransform()} 
                title="Reset View"
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: '5px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <Maximize size={20} color="#38bdf8" />
              </button>
              <button 
                onClick={() => centerView()} 
                title="Center View"
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: '5px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <Move size={20} color="#38bdf8" />
              </button>
            </div>
            
            <TransformComponent wrapperStyle={{ width: '100%', height: '100%' }}>
              <div style={{
                position: 'relative',
                width: `${widthPx}px`,
                height: `${lengthPx}px`,
                border: '4px solid #94a3b8',
                backgroundColor: '#1e293b',
                boxShadow: '0 0 40px rgba(0,0,0,0.5)'
              }}>
                {/* Render Grid overlay */}
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  backgroundImage: 'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)',
                  backgroundSize: `${baseScale}px ${baseScale}px`, // 1m grid
                  pointerEvents: 'none'
                }} />

                {/* Render Rooms */}
                {floor.rooms.map(room => {
                   const left = ((room.cx - room.w / 2 + floor.width / 2) / floor.width) * 100;
                   const top = ((room.cz - room.l / 2 + floor.length / 2) / floor.length) * 100;
                   const width = (room.w / floor.width) * 100;
                   const height = (room.l / floor.length) * 100;

                   return (
                     <div key={room.id} style={{
                       position: 'absolute',
                       left: `${left}%`,
                       top: `${top}%`,
                       width: `${width}%`,
                       height: `${height}%`,
                       border: '2px solid #cbd5e1',
                       backgroundColor: room.color,
                       opacity: 0.8,
                       display: 'flex',
                       flexDirection: 'column',
                       alignItems: 'center',
                       justifyContent: 'center',
                       color: '#0f172a',
                       fontWeight: 'bold',
                       fontSize: '14px',
                       textAlign: 'center',
                       boxShadow: 'inset 0 0 10px rgba(0,0,0,0.1)'
                     }}>
                       <span>{room.name}</span>
                       <span style={{ fontSize: '0.8em', opacity: 0.8 }}>
                         {Math.round(room.w)}x{Math.round(room.l)}m
                       </span>
                     </div>
                   )
                })}
              </div>
            </TransformComponent>
          </>
        )}
      </TransformWrapper>
    </div>
  );
}
