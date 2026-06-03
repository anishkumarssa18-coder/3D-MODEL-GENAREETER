import React, { useState, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { CameraControls, PerspectiveCamera, Environment, ContactShadows } from '@react-three/drei';
import { motion, AnimatePresence } from 'framer-motion';
import { Building2, Layers, Maximize, Activity, ZoomIn, ZoomOut, RotateCcw, Video, Hammer, Download } from 'lucide-react';
import BuildingModel from './components/BuildingModel';
import Blueprint2D from './components/Blueprint2D';
import CustomBuilder from './components/CustomBuilder';

function App() {
  const [formData, setFormData] = useState({
    width: 50,
    length: 50,
    floors: 5
  });
  
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [viewMode, setViewMode] = useState('generator_3d'); 
  
  const cameraControlRef = useRef(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('http://localhost:5000/api/generate-building', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error('Failed to generate building data from backend');
      }

      const data = await response.json();
      setResult(data);
      setViewMode('generator_3d');
    } catch (err) {
      console.error(err);
      setError('Failed to connect to backend. Make sure it is running on port 5000.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      {/* Sidebar UI */}
      <motion.div 
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="sidebar glass"
        style={{ padding: '1.5rem', border: 'none' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '2rem' }}>
          <div style={{ padding: '6px', background: '#111', borderRadius: '6px', border: '1px solid #333' }}>
            <Building2 size={24} color="#ededed" />
          </div>
          <div>
            <h1 className="heading">ArchGen</h1>
            <p className="subheading">Architecture Studio</p>
          </div>
        </div>

        {/* Mode Switcher */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '2rem' }}>
          <button 
            className={`primary-btn ${viewMode.startsWith('generator') ? 'active' : ''}`}
            style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            onClick={() => setViewMode('generator_3d')}
          >
            <Building2 size={16} /> Auto Gen
          </button>
          <button 
            className={`primary-btn ${viewMode === 'builder' ? 'active' : ''}`}
            style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            onClick={() => setViewMode('builder')}
          >
            <Hammer size={16} /> Sandbox
          </button>
        </div>

        <AnimatePresence mode="wait">
          {viewMode.startsWith('generator') ? (
            <motion.div 
              key="generator"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.2 }}
              style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}
            >
              <form onSubmit={handleGenerate} className="panel" style={{ padding: 0, background: 'transparent', border: 'none', boxShadow: 'none' }}>
                <div className="form-group">
                  <label htmlFor="width">Width (m)</label>
                  <input type="number" id="width" name="width" value={formData.width} onChange={handleChange} min="10" required />
                </div>
                <div className="form-group">
                  <label htmlFor="length">Length (m)</label>
                  <input type="number" id="length" name="length" value={formData.length} onChange={handleChange} min="10" required />
                </div>
                <div className="form-group">
                  <label htmlFor="floors">Floors</label>
                  <input type="number" id="floors" name="floors" value={formData.floors} onChange={handleChange} min="1" max="100" required />
                </div>
                <button type="submit" className="primary-btn" disabled={loading} style={{ marginTop: '0.5rem' }}>
                  {loading ? <span className="spinner"></span> : 'Generate'}
                </button>
              </form>

              {error && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} style={{ color: '#ff4d4f', fontSize: '0.8rem', padding: '0.75rem', background: '#1a0505', borderRadius: '6px', border: '1px solid #4a1515' }}>
                  {error}
                </motion.div>
              )}

              {result && (
                <div style={{ display: 'flex', gap: '8px', marginTop: 'auto' }}>
                  <button className={`primary-btn ${viewMode === 'generator_3d' ? 'active' : ''}`} style={{ flex: 1 }} onClick={() => setViewMode('generator_3d')}>3D Render</button>
                  <button className={`primary-btn ${viewMode === 'generator_2d' ? 'active' : ''}`} style={{ flex: 1 }} onClick={() => setViewMode('generator_2d')}>2D Plan</button>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div 
              key="builder"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.2 }}
              className="panel"
              style={{ padding: 0 }}
            >
              <h3 style={{ color: '#ededed', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', fontWeight: 500 }}>
                <Hammer size={16} /> Sandbox Protocol
              </h3>
              <p style={{ fontSize: '0.85rem', color: '#888', lineHeight: '1.5' }}>
                Build custom models using modular components on the 3D grid.
              </p>
              <ul style={{ fontSize: '0.8rem', color: '#666', marginTop: '1rem', paddingLeft: '1.2rem', lineHeight: '1.6' }}>
                <li>Select components from top toolbar</li>
                <li>Click grid to initiate placement</li>
                <li>Stack faces for vertical construction</li>
                <li>Use Eraser tool to rectify mistakes</li>
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Main View */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="main-content"
      >
        <AnimatePresence mode="wait">
          {viewMode === 'builder' && (
            <motion.div key="builder_view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} style={{ width: '100%', height: '100%' }}>
              <CustomBuilder />
            </motion.div>
          )}

          {viewMode === 'generator_3d' && (
            <motion.div key="3d_view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="canvas-container" style={{ position: 'relative' }}>
              <div style={{ position: 'absolute', top: '20px', right: '20px', display: 'flex', gap: '8px', zIndex: 10, background: '#111', padding: '6px', borderRadius: '8px', border: '1px solid #333' }}>
                <button onClick={() => cameraControlRef.current?.dolly(20, true)} title="Zoom In" style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '4px', transition: 'background 0.2s', color: '#888' }} onMouseOver={e=>{e.currentTarget.style.background='#222'; e.currentTarget.style.color='#ededed'}} onMouseOut={e=>{e.currentTarget.style.background='transparent'; e.currentTarget.style.color='#888'}}>
                  <ZoomIn size={18} />
                </button>
                <button onClick={() => cameraControlRef.current?.dolly(-20, true)} title="Zoom Out" style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '4px', transition: 'background 0.2s', color: '#888' }} onMouseOver={e=>{e.currentTarget.style.background='#222'; e.currentTarget.style.color='#ededed'}} onMouseOut={e=>{e.currentTarget.style.background='transparent'; e.currentTarget.style.color='#888'}}>
                  <ZoomOut size={18} />
                </button>
                <button onClick={() => cameraControlRef.current?.rotate(Math.PI / 4, 0, true)} title="Rotate View" style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '4px', transition: 'background 0.2s', color: '#888' }} onMouseOver={e=>{e.currentTarget.style.background='#222'; e.currentTarget.style.color='#ededed'}} onMouseOut={e=>{e.currentTarget.style.background='transparent'; e.currentTarget.style.color='#888'}}>
                  <RotateCcw size={18} />
                </button>
                <button onClick={() => cameraControlRef.current?.setLookAt(150, 100, 150, 0, 0, 0, true)} title="Reset Camera" style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '4px', transition: 'background 0.2s', color: '#888' }} onMouseOver={e=>{e.currentTarget.style.background='#222'; e.currentTarget.style.color='#ededed'}} onMouseOut={e=>{e.currentTarget.style.background='transparent'; e.currentTarget.style.color='#888'}}>
                  <Video size={18} />
                </button>
              </div>

              <Canvas shadows>
                <color attach="background" args={['#0a0a0a']} />
                <PerspectiveCamera makeDefault position={[150, 100, 150]} fov={50} />
                <CameraControls ref={cameraControlRef} maxPolarAngle={Math.PI / 2 - 0.05} makeDefault />
                <ambientLight intensity={0.5} />
                <directionalLight position={[100, 200, 50]} intensity={1.5} castShadow />
                <Environment preset="city" />
                
                {result && result.modelData && (
                  <BuildingModel modelData={result.modelData} />
                )}
                <ContactShadows position={[0, 0.1, 0]} opacity={0.4} scale={200} blur={2} far={50} />
              </Canvas>
            </motion.div>
          )}

          {viewMode === 'generator_2d' && (
            <motion.div key="2d_view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} style={{ position: 'relative', width: '100%', height: '100%' }}>
              {result && result.modelData && <Blueprint2D floor={result.modelData[0]} />}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Overlay Stats */}
        <AnimatePresence>
          {viewMode.startsWith('generator') && result && result.blueprint && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ delay: 0.1, duration: 0.3 }}
              className="overlay-stats glass"
              style={{ background: '#0a0a0a' }}
            >
              <h3 style={{ marginBottom: '1rem', color: '#ededed', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', fontWeight: 500, borderBottom: '1px solid #222', paddingBottom: '0.75rem' }}>
                <Activity size={16} color="#888"/> Telemetry
              </h3>
              <div className="stat-row">
                <span className="stat-label">Total Area</span>
                <span className="stat-value">{result.blueprint.dimensions.width * result.blueprint.dimensions.length} m²</span>
              </div>
              <div className="stat-row">
                <span className="stat-label">Levels</span>
                <span className="stat-value">{result.blueprint.floors}</span>
              </div>
              <div className="stat-row">
                <span className="stat-label">Rooms/Level</span>
                <span className="stat-value">{result.blueprint.roomsPerFloor}</span>
              </div>
              <div className="stat-row">
                <span className="stat-label">Max Height</span>
                <span className="stat-value">{result.blueprint.floors * 10} m</span>
              </div>
              <button className="primary-btn" style={{ width: '100%', marginTop: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                <Download size={14} /> Export
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

export default App;
