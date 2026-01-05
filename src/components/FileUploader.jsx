import React, { useCallback } from 'react'

function FileUploader({ onFileLoad }) {
  const handleFileChange = useCallback((event) => {
    const file = event.target.files[0]
    if (file && file.name.toLowerCase().endsWith('.stl')) {
      const reader = new FileReader()
      reader.onload = (e) => {
        onFileLoad(e.target.result)
      }
      reader.readAsArrayBuffer(file)
    }
  }, [onFileLoad])

  const handleDrop = useCallback((event) => {
    event.preventDefault()
    const file = event.dataTransfer.files[0]
    if (file && file.name.toLowerCase().endsWith('.stl')) {
      const reader = new FileReader()
      reader.onload = (e) => {
        onFileLoad(e.target.result)
      }
      reader.readAsArrayBuffer(file)
    }
  }, [onFileLoad])

  const handleDragOver = useCallback((event) => {
    event.preventDefault()
  }, [])

  return (
    <div
      className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors cursor-pointer"
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onClick={() => document.getElementById('file-input').click()}
    >
      <input
        id="file-input"
        type="file"
        accept=".stl"
        onChange={handleFileChange}
        className="hidden"
      />
      <svg className="w-12 h-12 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
      </svg>
      <p className="text-sm text-gray-600 mb-2">
        Arrastra un archivo STL aquí
      </p>
      <p className="text-xs text-gray-500">
        o haz clic para seleccionar
      </p>
    </div>
  )
}

export default FileUploader
