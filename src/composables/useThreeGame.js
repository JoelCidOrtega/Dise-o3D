import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader'
import { DragControls } from 'three/examples/jsm/controls/DragControls'

export function useThreeGame(canvasRef) {
  let scene, camera, renderer, controls, dragControls, animationId, groundMesh
  const draggableObjects = []
  const mouse = new THREE.Vector2()
  const raycaster = new THREE.Raycaster()
  const dragOffset = new THREE.Vector3()
  const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)

  function initThree() {
    scene = new THREE.Scene()
    scene.background = new THREE.Color(0x222222)

    const width = window.innerWidth
    const height = window.innerHeight

    camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000)
    camera.position.set(0, 10, 15)

    renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.value,
      antialias: true,
    })
    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

    // Escuchar el movimiento del ratón relativo al canvas
    canvasRef.value.addEventListener('mousemove', (event) => {
      const rect = canvasRef.value.getBoundingClientRect()
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
    })

    controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true

    const groundGeo = new THREE.PlaneGeometry(40, 20)
    const groundMat = new THREE.MeshStandardMaterial({ color: 0x444444, side: THREE.DoubleSide })
    groundMesh = new THREE.Mesh(groundGeo, groundMat)
    const ground = groundMesh
    ground.rotation.x = -Math.PI / 2
    scene.add(ground)

    const wallGeo = new THREE.PlaneGeometry(40, 10)
    const wallGeo2 = new THREE.PlaneGeometry(20, 10)
    const wallHeight = 5
    const Pared = new THREE.MeshStandardMaterial({ color: 0x888888 })

    const p1 = new THREE.Mesh(wallGeo, Pared)
    p1.position.set(0, wallHeight, -10)
    scene.add(p1)
    const p2 = new THREE.Mesh(wallGeo2, Pared)
    p2.rotation.y = Math.PI / 2
    p2.position.set(-20, wallHeight, 0)
    scene.add(p2)
    const p3 = new THREE.Mesh(wallGeo2, Pared)
    p3.rotation.y = -Math.PI / 2
    p3.position.set(20, wallHeight, 0)
    scene.add(p3)
    const p4 = new THREE.Mesh(wallGeo, Pared)
    p4.rotation.y = Math.PI
    p4.position.set(0, wallHeight, 10)
    scene.add(p4)

    scene.add(new THREE.AmbientLight(0xffffff, 0.7))
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.5)
    dirLight.position.set(5, 10, 5)
    scene.add(dirLight)

    animate()
  }

  function animate() {
    animationId = requestAnimationFrame(animate)
    if (controls) controls.update()
    renderer.render(scene, camera)
  }

  function start() {
    initThree()
  }

  function stop() {
    cancelAnimationFrame(animationId)
  }

  const MODEL_MAP = {
    coche: '/models/cidvic.glb',
    carro: '/models/carro.glb',
    elevador: '/models/elevador.glb',
    mesaHerramientas: '/models/mesa.glb',
  }
  function setupDragControls() {
    if (dragControls) dragControls.dispose()
    dragControls = new DragControls(draggableObjects, camera, renderer.domElement)
    dragControls.addEventListener('dragstart', (event) => {
      controls.enabled = false
      const group = event.object.userData.groupRoot
      if (group) {
        // Guardar la posición local original de la pieza para que no se "funda" al centro del grupo
        event.object.userData.initialLocalPos = event.object.position.clone()

        // Calcular dónde estamos pinchando en el suelo al empezar
        raycaster.setFromCamera(mouse, camera)
        const intersection = new THREE.Vector3()
        raycaster.ray.intersectPlane(floorPlane, intersection)

        // El desfase es la distancia entre el click y el centro del grupo
        dragOffset.copy(intersection).sub(group.position)
      }
    })

    dragControls.addEventListener('drag', (event) => {
      const group = event.object.userData.groupRoot
      if (group) {
        // Encontrar el punto actual bajo el ratón en el suelo (XZ)
        raycaster.setFromCamera(mouse, camera)
        const intersection = new THREE.Vector3()
        raycaster.ray.intersectPlane(floorPlane, intersection)

        // Mover el grupo entero a ese punto, manteniendo el desfase del agarre
        group.position.x = intersection.x - dragOffset.x
        group.position.z = intersection.z - dragOffset.z
        group.position.y = 0 // Bloqueo vertical absoluto

        // Restaurar la posición local original de la pieza para evitar que se hunda o deforma el modelo
        if (event.object.userData.initialLocalPos) {
          event.object.position.copy(event.object.userData.initialLocalPos)
        }
      } else {
        event.object.position.y = 0
      }
    })

    dragControls.addEventListener('dragend', () => {
      controls.enabled = true
    })
  }
  function dropModel(modelName, x, z) {
    const path = MODEL_MAP[modelName]
    if (!path) {
      console.warn('Modelo no encontrado:', modelName)
      return
    }
    const loader = new GLTFLoader()
    loader.load(
      path,
      (gltf) => {
        // Crear un grupo para contener el modelo y añadirlo a la escena
        // Crear un grupo raíz para el modelo
        const group = new THREE.Group()
        group.add(gltf.scene)
        group.position.set(x, 0, z)
        group.scale.set(0.8, 0.8, 0.8)
        scene.add(group)

        // Hacer que todas las mallas (partes) del modelo muevan al grupo raíz
        gltf.scene.traverse((child) => {
          if (child.isMesh) {
            child.userData.groupRoot = group
            draggableObjects.push(child)
          }
        })

        setupDragControls()
      },
      undefined,
      (error) => console.error('Error cargando modelo:', error),
    )
  }

  return {
    start,
    stop,
    camera: () => camera,
    dropModel,
  }
}
