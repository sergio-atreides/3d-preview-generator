import React from 'react'

function Controls({ 
  rotationSpeed, 
  setRotationSpeed, 
  isRotating, 
  setIsRotating, 
  modelColor, 
  setModelColor, 
  videoDuration,
  setVideoDuration,
  videoResolution,
  setVideoResolution,
  videoFormat,
  setVideoFormat,
  exportMode,
  setExportMode,
  gifQuality,
  setGifQuality,
  gifFps,
  setGifFps,
  onExportVideo,
  onExportGif,
  onExportImageSequence
}) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Rotación automática
        </label>
        <button
          onClick={() => setIsRotating(!isRotating)}
          className={`w-full px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            isRotating 
              ? 'bg-blue-600 text-white hover:bg-blue-700' 
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          {isRotating ? 'Detener' : 'Iniciar'}
        </button>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Velocidad de rotación
        </label>
        <input
          type="range"
          min="0"
          max="0.1"
          step="0.001"
          value={rotationSpeed}
          onChange={(e) => setRotationSpeed(parseFloat(e.target.value))}
          className="w-full"
        />
        <div className="text-xs text-gray-500 mt-1">
          {rotationSpeed.toFixed(3)}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Color del modelo
        </label>
        <input
          type="color"
          value={modelColor}
          onChange={(e) => setModelColor(e.target.value)}
          className="w-full h-10 rounded cursor-pointer"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Modo de exportación
        </label>
        <select
          value={exportMode}
          onChange={(e) => setExportMode(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="time">Por tiempo (segundos)</option>
          <option value="rotation">Rotación completa (360°)</option>
        </select>
      </div>

      {exportMode === 'time' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Duración del video (segundos)
          </label>
          <input
            type="range"
            min="1"
            max="30"
            step="1"
            value={videoDuration}
            onChange={(e) => setVideoDuration(parseInt(e.target.value))}
            className="w-full"
          />
          <div className="text-xs text-gray-500 mt-1">
            {videoDuration} segundos
          </div>
        </div>
      )}

      {exportMode === 'rotation' && (
        <div className="bg-blue-50 p-3 rounded-md">
          <p className="text-xs text-blue-700">
            🔄 Se grabará hasta completar 360° de rotación
          </p>
          <p className="text-xs text-blue-600 mt-1">
            Tiempo estimado: {((Math.PI * 2) / rotationSpeed).toFixed(1)}s
          </p>
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Formato de salida
        </label>
        <select
          value={videoFormat}
          onChange={(e) => setVideoFormat(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="webm">Video WebM (recomendado)</option>
          <option value="mp4">Video MP4 (máxima compatibilidad)</option>
          <option value="gif">GIF animado (para web)</option>
          <option value="sequence">Secuencia de imágenes</option>
        </select>
      </div>

      {(videoFormat === 'webm' || videoFormat === 'mp4') && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Resolución del video
          </label>
          <select
            value={videoResolution}
            onChange={(e) => setVideoResolution(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="720p">720p (1280×720)</option>
            <option value="1080p">1080p (1920×1080)</option>
            <option value="4k">4K (3840×2160)</option>
          </select>
        </div>
      )}

      {videoFormat === 'gif' && (
        <>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Calidad del GIF
            </label>
            <select
              value={gifQuality}
              onChange={(e) => setGifQuality(parseInt(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="10">Baja (más rápido)</option>
              <option value="20">Media</option>
              <option value="30">Alta (más lento)</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              FPS del GIF
            </label>
            <select
              value={gifFps}
              onChange={(e) => setGifFps(parseInt(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="10">10 FPS (ligero)</option>
              <option value="15">15 FPS (balance)</option>
              <option value="20">20 FPS (suave)</option>
              <option value="30">30 FPS (muy suave)</option>
            </select>
          </div>
        </>
      )}

      <div className="space-y-2">
        {videoFormat === 'gif' ? (
          <button
            onClick={onExportGif}
            className="w-full px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors text-sm font-medium"
          >
            Exportar GIF animado
          </button>
        ) : videoFormat === 'sequence' ? (
          <button
            onClick={onExportImageSequence}
            className="w-full px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors text-sm font-medium"
          >
            Exportar secuencia de imágenes
          </button>
        ) : (
          <button
            onClick={onExportVideo}
            className="w-full px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors text-sm font-medium"
          >
            Exportar video ({exportMode === 'time' ? `${videoDuration}s` : '360°'}, {videoResolution}, {videoFormat.toUpperCase()})
          </button>
        )}
        
        <p className="text-xs text-gray-500">
          {videoFormat === 'gif' && 'Se generará un GIF perfecto para webs y loop infinito'}
          {videoFormat === 'sequence' && 'Se exportarán imágenes individuales para control total'}
          {(videoFormat === 'webm' || videoFormat === 'mp4') && `Video ${exportMode === 'time' ? `de ${videoDuration}s` : '360°'} en ${videoResolution}`}
        </p>
      </div>
    </div>
  )
}

export default Controls
