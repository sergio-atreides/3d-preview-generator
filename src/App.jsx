import React, { useState, useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import STLViewer from './components/STLViewer'
import FileUploader from './components/FileUploader'
import Controls from './components/Controls'
import gifshot from 'gifshot'

function App() {
  const [stlFile, setStlFile] = useState(null)
  const [rotationSpeed, setRotationSpeed] = useState(0.01)
  const [isRotating, setIsRotating] = useState(true)
  const [modelColor, setModelColor] = useState('#3b82f6')
  const [videoDuration, setVideoDuration] = useState(5)
  const [videoResolution, setVideoResolution] = useState('1080p')
  const [videoFormat, setVideoFormat] = useState('webm')
  const [exportMode, setExportMode] = useState('time')
  const [gifQuality, setGifQuality] = useState(20)
  const [gifFps, setGifFps] = useState(15)
  const canvasRef = useRef()
  const meshRef = useRef()

  const handleFileLoad = (file) => {
    setStlFile(file)
  }

  const getResolutionDimensions = (resolution) => {
    switch (resolution) {
      case '720p':
        return { width: 1280, height: 720 }
      case '1080p':
        return { width: 1920, height: 1080 }
      case '4k':
        return { width: 3840, height: 2160 }
      default:
        return { width: 1920, height: 1080 }
    }
  }

  const getMimeType = (format) => {
    return format === 'mp4' ? 'video/mp4' : 'video/webm'
  }

  const getFileExtension = (format) => {
    return format === 'mp4' ? '.mp4' : '.webm'
  }

  const getExportDuration = () => {
    if (exportMode === 'rotation') {
      return (Math.PI * 2) / rotationSpeed // Tiempo para 360°
    }
    return videoDuration
  }

  const exportVideo = () => {
    if (!canvasRef.current) return
    
    const canvas = canvasRef.current
    const { width, height } = getResolutionDimensions(videoResolution)
    const mimeType = getMimeType(videoFormat)
    const duration = getExportDuration()
    
    // Create a temporary canvas with the target resolution
    const tempCanvas = document.createElement('canvas')
    tempCanvas.width = width
    tempCanvas.height = height
    const tempCtx = tempCanvas.getContext('2d')
    
    const stream = tempCanvas.captureStream(30)
    const mediaRecorder = new MediaRecorder(stream, {
      mimeType: mimeType
    })
    
    const chunks = []
    mediaRecorder.ondataavailable = (e) => chunks.push(e.data)
    mediaRecorder.onstop = () => {
      const blob = new Blob(chunks, { type: mimeType })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `3d-preview${getFileExtension(videoFormat)}`
      a.click()
      URL.revokeObjectURL(url)
    }
    
    // Draw the current canvas content to the temp canvas
    const drawFrame = () => {
      tempCtx.drawImage(canvas, 0, 0, width, height)
    }
    
    mediaRecorder.start()
    
    // Start drawing frames
    const interval = setInterval(drawFrame, 1000/30)
    
    setTimeout(() => {
      clearInterval(interval)
      mediaRecorder.stop()
    }, duration * 1000)
  }

  const exportGif = () => {
    if (!canvasRef.current || !meshRef.current) {
      console.error('No se encontró el canvas o el mesh')
      alert('Error: No se encontró el modelo 3D o el canvas')
      return
    }
    
    const canvas = canvasRef.current
    const mesh = meshRef.current
    const { width, height } = getResolutionDimensions(videoResolution)
    const duration = getExportDuration()
    const frameCount = Math.min(Math.floor(duration * gifFps), 60) // Limitar a 60 frames máximo
    
    console.log('Iniciando exportación GIF optimizada:', { width, height, duration, frameCount, gifFps })
    
    try {
      // Detener rotación automática durante la exportación
      const wasRotating = isRotating
      setIsRotating(false)
      
      // Create temporary canvas for frames
      const tempCanvas = document.createElement('canvas')
      tempCanvas.width = width
      tempCanvas.height = height
      const tempCtx = tempCanvas.getContext('2d')
      
      // Store original rotation
      const originalRotation = mesh.rotation.y
      
      // Pre-capture all frames first
      const captureAllFrames = async () => {
        const frames = []
        
        for (let frameIndex = 0; frameIndex < frameCount; frameIndex++) {
          // Calculate rotation for this frame
          const rotationStep = (Math.PI * 2) / frameCount
          mesh.rotation.y = originalRotation + (rotationStep * frameIndex)
          
          // Wait for render to complete
          await new Promise(resolve => setTimeout(resolve, 50))
          
          // Draw current frame with solid background
          tempCtx.fillStyle = '#f3f4f6' // Same as page background
          tempCtx.fillRect(0, 0, width, height)
          tempCtx.drawImage(canvas, 0, 0, width, height)
          
          // Convert to data URL
          const dataUrl = tempCanvas.toDataURL('image/png', 0.8)
          frames.push(dataUrl)
          
          // Show progress
          console.log(`Frame ${frameIndex + 1}/${frameCount} capturado`)
        }
        
        return frames
      }
      
      // Create GIF from captured frames
      const createGifFromFrames = (imageFrames) => {
        console.log('Creando GIF con', imageFrames.length, 'frames')
        
        // Show loading indicator
        const loadingDiv = document.createElement('div')
        loadingDiv.style.cssText = `
          position: fixed;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          background: rgba(0,0,0,0.8);
          color: white;
          padding: 20px;
          border-radius: 10px;
          z-index: 10000;
          font-family: Arial, sans-serif;
        `
        loadingDiv.innerHTML = '🎬 Creando GIF... Por favor espera...'
        document.body.appendChild(loadingDiv)
        
        gifshot.createGIF({
          'gifWidth': width,
          'gifHeight': height,
          'images': imageFrames,
          'interval': 1.0 / gifFps,
          'numWorkers': 2,
          'sampleInterval': 5, // Better quality
          'saveGif': false,
          'progress': function(capture) {
            if (capture > 0) {
              loadingDiv.innerHTML = `🎬 Creando GIF... ${Math.round(capture * 100)}%`
            }
          }
        }, function(obj) {
          // Remove loading indicator
          document.body.removeChild(loadingDiv)
          
          // Restore original rotation and rotation state
          mesh.rotation.y = originalRotation
          setIsRotating(wasRotating)
          
          if (!obj.error) {
            console.log('GIF creado exitosamente:', obj.image.length, 'bytes')
            
            // Create download link
            const a = document.createElement('a')
            a.href = obj.image
            a.download = `3d-preview-${Date.now()}.gif`
            document.body.appendChild(a)
            a.click()
            document.body.removeChild(a)
            
            // Show success message
            const successDiv = document.createElement('div')
            successDiv.style.cssText = `
              position: fixed;
              top: 20px;
              right: 20px;
              background: #10b981;
              color: white;
              padding: 15px 20px;
              border-radius: 8px;
              z-index: 10000;
              font-family: Arial, sans-serif;
              box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            `
            successDiv.innerHTML = '✅ GIF descargado exitosamente'
            document.body.appendChild(successDiv)
            
            setTimeout(() => {
              document.body.removeChild(successDiv)
            }, 3000)
            
          } else {
            console.error('Error al crear GIF:', obj.error)
            alert('Error al crear GIF: ' + obj.error)
          }
        })
      }
      
      // Start the process
      captureAllFrames().then(frames => {
        createGifFromFrames(frames)
      }).catch(error => {
        console.error('Error al capturar frames:', error)
        alert('Error al capturar frames: ' + error.message)
        
        // Restore rotation state
        mesh.rotation.y = originalRotation
        setIsRotating(wasRotating)
      })
      
    } catch (error) {
      console.error('Error al crear GIF:', error)
      alert('Error al crear GIF: ' + error.message)
    }
  }

  const exportImageSequence = () => {
    if (!canvasRef.current || !meshRef.current) {
      console.error('No se encontró el canvas o el mesh')
      alert('Error: No se encontró el modelo 3D o el canvas')
      return
    }
    
    const canvas = canvasRef.current
    const mesh = meshRef.current
    const { width, height } = getResolutionDimensions(videoResolution)
    const duration = getExportDuration()
    const frameCount = Math.min(Math.floor(duration * 30), 90) // 30 FPS, max 90 frames
    
    console.log('Iniciando exportación de secuencia:', { width, height, duration, frameCount })
    
    try {
      // Detener rotación automática durante la exportación
      const wasRotating = isRotating
      setIsRotating(false)
      
      // Create temporary canvas for frames
      const tempCanvas = document.createElement('canvas')
      tempCanvas.width = width
      tempCanvas.height = height
      const tempCtx = tempCanvas.getContext('2d')
      
      // Store original rotation
      const originalRotation = mesh.rotation.y
      
      // Show loading indicator
      const loadingDiv = document.createElement('div')
      loadingDiv.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: rgba(0,0,0,0.8);
        color: white;
        padding: 20px;
        border-radius: 10px;
        z-index: 10000;
        font-family: Arial, sans-serif;
      `
      loadingDiv.innerHTML = '📸 Exportando secuencia de imágenes...'
      document.body.appendChild(loadingDiv)
      
      // Capture and download frames
      let frameIndex = 0
      const captureFrame = () => {
        if (frameIndex >= frameCount) {
          // Remove loading indicator and restore rotation
          document.body.removeChild(loadingDiv)
          mesh.rotation.y = originalRotation
          setIsRotating(wasRotating)
          
          // Show success message
          const successDiv = document.createElement('div')
          successDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #10b981;
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            z-index: 10000;
            font-family: Arial, sans-serif;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
          `
          successDiv.innerHTML = `✅ ${frameCount} imágenes exportadas exitosamente`
          document.body.appendChild(successDiv)
          
          setTimeout(() => {
            document.body.removeChild(successDiv)
          }, 3000)
          
          return
        }
        
        // Update loading message
        loadingDiv.innerHTML = `📸 Exportando secuencia... ${frameIndex + 1}/${frameCount}`
        
        // Rotate mesh for current frame
        const rotationStep = (Math.PI * 2) / frameCount
        mesh.rotation.y = originalRotation + (rotationStep * frameIndex)
        
        // Wait for render to complete
        setTimeout(() => {
          // Draw current frame with solid background
          tempCtx.fillStyle = '#f3f4f6' // Same as page background
          tempCtx.fillRect(0, 0, width, height)
          tempCtx.drawImage(canvas, 0, 0, width, height)
          
          // Convert to blob and download
          tempCanvas.toBlob((blob) => {
            const url = URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = `frame_${String(frameIndex + 1).padStart(4, '0')}.png`
            document.body.appendChild(a)
            a.click()
            document.body.removeChild(a)
            URL.revokeObjectURL(url)
            
            frameIndex++
            captureFrame()
          }, 'image/png', 0.9)
        }, 50)
      }
      
      captureFrame()
      
    } catch (error) {
      console.error('Error al exportar secuencia:', error)
      alert('Error al exportar secuencia: ' + error.message)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-8">
          <h1 className="text-3xl font-light text-gray-800 mb-2">
            3D Preview Generator
          </h1>
          <p className="text-gray-600">
            Carga archivos STL y genera videos animados, GIFs y secuencias
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6 space-y-6">
              <FileUploader onFileLoad={handleFileLoad} />
              
              {stlFile && (
                <Controls
                  rotationSpeed={rotationSpeed}
                  setRotationSpeed={setRotationSpeed}
                  isRotating={isRotating}
                  setIsRotating={setIsRotating}
                  modelColor={modelColor}
                  setModelColor={setModelColor}
                  videoDuration={videoDuration}
                  setVideoDuration={setVideoDuration}
                  videoResolution={videoResolution}
                  setVideoResolution={setVideoResolution}
                  videoFormat={videoFormat}
                  setVideoFormat={setVideoFormat}
                  exportMode={exportMode}
                  setExportMode={setExportMode}
                  gifQuality={gifQuality}
                  setGifQuality={setGifQuality}
                  gifFps={gifFps}
                  setGifFps={setGifFps}
                  onExportVideo={exportVideo}
                  onExportGif={exportGif}
                  onExportImageSequence={exportImageSequence}
                />
              )}
            </div>
          </div>

          <div className="lg:col-span-3">
            <div className="bg-white rounded-lg shadow-sm overflow-hidden" style={{ height: '600px' }}>
              {stlFile ? (
                <Canvas
                  ref={canvasRef}
                  camera={{ position: [0, 0, 100], fov: 50 }}
                  gl={{ 
                    preserveDrawingBuffer: true,
                    alpha: false,
                    premultipliedAlpha: false
                  }}
                  style={{ background: '#f3f4f6' }}
                >
                  <ambientLight intensity={0.5} />
                  <directionalLight position={[10, 10, 5]} intensity={1} />
                  <STLViewer
                    ref={meshRef}
                    url={stlFile}
                    rotationSpeed={isRotating ? rotationSpeed : 0}
                    color={modelColor}
                  />
                  <OrbitControls enablePan={true} enableZoom={true} enableRotate={true} />
                </Canvas>
              ) : (
                <div className="flex items-center justify-center h-full bg-gray-100">
                  <div className="text-center">
                    <div className="text-gray-400 mb-4">
                      <svg className="w-24 h-24 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                    </div>
                    <p className="text-gray-600">
                      Arrastra un archivo STL aquí o haz clic para seleccionar
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
