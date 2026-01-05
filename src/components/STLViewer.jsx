import React, { useRef, useMemo, forwardRef } from 'react'
import { useLoader } from '@react-three/fiber'
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader'
import * as THREE from 'three'

const STLViewer = forwardRef(({ url, rotationSpeed, color }, ref) => {
  const meshRef = useRef()
  
  // Expose the mesh ref to parent
  React.useImperativeHandle(ref, () => meshRef.current)
  
  // Use useLoader to handle STL loading
  const geometry = useMemo(() => {
    if (!url) return null
    
    try {
      const loader = new STLLoader()
      const parsedGeometry = loader.parse(url)
      
      // Center and scale the geometry
      parsedGeometry.computeBoundingBox()
      const center = new THREE.Vector3()
      parsedGeometry.boundingBox.getCenter(center)
      parsedGeometry.translate(-center.x, -center.y, -center.z)
      
      const size = new THREE.Vector3()
      parsedGeometry.boundingBox.getSize(size)
      const maxDim = Math.max(size.x, size.y, size.z)
      const scale = 50 / maxDim
      parsedGeometry.scale(scale, scale, scale)
      
      return parsedGeometry
    } catch (error) {
      console.error('Error loading STL:', error)
      return null
    }
  }, [url])

  // Handle rotation
  React.useEffect(() => {
    if (meshRef.current && rotationSpeed !== 0) {
      const animate = () => {
        meshRef.current.rotation.y += rotationSpeed
      }
      const interval = setInterval(animate, 16)
      return () => clearInterval(interval)
    }
  }, [rotationSpeed])

  // If no STL loaded, show a cube
  if (!geometry) {
    return (
      <mesh ref={meshRef}>
        <boxGeometry args={[20, 20, 20]} />
        <meshStandardMaterial color={color} />
      </mesh>
    )
  }

  return (
    <mesh ref={meshRef} geometry={geometry}>
      <meshStandardMaterial color={color} />
    </mesh>
  )
})

STLViewer.displayName = 'STLViewer'

export default STLViewer
