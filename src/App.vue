<script setup>
import { ref, onMounted } from 'vue'
import * as THREE from 'three'
import { useThreeGame } from './composables/useThreeGame'
import listaElementos from './components/listaElementos.vue'
import header from './components/header.vue'
const canvas = ref(null)
const { start, camera: getCamera, dropModel } = useThreeGame(canvas)

onMounted(() => {
  start()
})

function onDrop(event) {
  event.preventDefault()
  const modelName = event.dataTransfer.getData('objectType')
  if (!modelName) return

  const canvasEl = canvas.value
  const rect = canvasEl.getBoundingClientRect()

  const mouse = new THREE.Vector2(
    ((event.clientX - rect.left) / rect.width) * 2 - 1,
    -((event.clientY - rect.top) / rect.height) * 2 + 1,
  )

  const raycaster = new THREE.Raycaster()
  raycaster.setFromCamera(mouse, getCamera())

  const plano = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
  const target = new THREE.Vector3()
  raycaster.ray.intersectPlane(plano, target)

  if (target) {
    dropModel(modelName, target.x, target.z)
  }
}
</script>

<template>
  <header />
  <main class="app-container">
    <listaElementos />
    <div class="content" @dragover.prevent @drop="onDrop">
      <canvas ref="canvas"></canvas>
    </div>
  </main>
</template>

<style scoped>
.app-container {
  display: flex;
  height: 100vh;
  width: 100vw;
  overflow: hidden;
  margin: 0;
  padding: 0;
}

.content {
  flex-grow: 1;
  position: relative;
  height: 100%;
  width: 100%;
}

canvas {
  width: 100% !important;
  height: 100% !important;
  display: block;
}

h1 {
  position: absolute;
  top: 20px;
  left: 20px;
  z-index: 10;
  margin: 0;
  background: rgba(255, 255, 255, 0.8);
  padding: 8px 16px;
  border-radius: 8px;
  pointer-events: none; /* Let clicks pass through to canvas if needed, though dragging usually means from sidebar */
}
</style>
