<template>
  <div class="lista-container">
    <div class="Card Carro" draggable="true" @dragstart="(e) => onDragStart(e, 'carro')">
      <div class="Icono">
        <img src="/public/images/cajaHerramientas.png" alt="Carro de herramientas" />
      </div>
      <div class="Contenido">
        <h2>Carro de herramientas</h2>
        <p>Arrastra para añadir</p>
      </div>
    </div>
    <div class="Card Elevador" draggable="true" @dragstart="(e) => onDragStart(e, 'elevador')">
      <div class="Icono">
        <img src="/public/images/elevador.png" alt="Elevador" />
      </div>
      <div class="Contenido">
        <h2>Elevador</h2>
        <p>Arrastra para añadir</p>
      </div>
    </div>
    <div
      class="Card MesaHerramientas"
      draggable="true"
      @dragstart="(e) => onDragStart(e, 'mesaHerramientas')"
    >
      <div class="Icono">
        <img src="/public/images/mesa.png" alt="Mesa de herramientas" />
      </div>
      <div class="Contenido">
        <h2>Mesa de trabajo</h2>
        <p>Arrastra para añadir</p>
      </div>
    </div>
    <div class="Card Coche" draggable="true" @dragstart="(e) => onDragStart(e, 'coche')">
      <div class="Icono">
        <img src="/public/images/coche.png" alt="Coche" />
      </div>
      <div class="Contenido">
        <h2>Coche</h2>
        <p>Arrastra para añadir</p>
      </div>
    </div>
  </div>
</template>

<script setup>
function onDragStart(event, objectType) {
  event.dataTransfer.setData('objectType', objectType)
}
</script>

<style scoped>
.lista-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 20px;
  background-color: #f5f5f5; /* Light background for contrast */
  border-right: 1px solid #ddd;
  height: 100%;
  width: 300px; /* Fixed width for the sidebar look */
  overflow-y: auto;
}

.Card {
  display: flex;
  align-items: center;
  background: white;
  border-radius: 12px;
  padding: 12px 16px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05); /* Soft shadow */
  transition: all 0.3s ease;
  cursor: grab;
  border: 1px solid transparent;
}

.Card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 12px rgba(0, 0, 0, 0.1);
  border-color: #e0e0e0;
}

.Card:active {
  cursor: grabbing;
  transform: scale(0.98);
}

.Icono {
  width: 50px;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f0f4f8; /* Soft background for icon */
  border-radius: 8px;
  margin-right: 16px;
  flex-shrink: 0;
}

.Icono img {
  width: 32px;
  height: 32px;
  object-fit: contain;
}

.Contenido {
  display: flex;
  flex-direction: column;
}

.Contenido h2 {
  font-size: 1rem;
  font-weight: 600;
  color: #333;
  margin: 0 0 4px 0;
}

.Contenido p {
  font-size: 0.8rem;
  color: #888;
  margin: 0;
}
</style>
