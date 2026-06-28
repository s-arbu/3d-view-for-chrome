import * as THREE from './lib/three.module.js';
import { OrbitControls } from './lib/OrbitControls.js';

let scene, camera, renderer, controls;
let raycaster, mouse;
let layersGroup;
let isAnimating = false;
let pointerDownTime = 0;
let pointerDownX = 0;
let pointerDownY = 0;

const canvasContainer = document.getElementById('canvas-container');
const btnSnapshot = document.getElementById('btn-snapshot');
const btnReset = document.getElementById('btn-reset');
const btnLayers = document.getElementById('btn-layers');
const btnSettings = document.getElementById('btn-settings');
const loadingIndicator = document.getElementById('loading');

const TAB_ID = chrome.devtools.inspectedWindow.tabId;

// Colors depth gradient
const START_COLOR = new THREE.Color(0x4285f4);
const END_COLOR = new THREE.Color(0xea4335);

function init() {
  // Scene Setup
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x202124);

  // Camera
  const aspect = canvasContainer.clientWidth / canvasContainer.clientHeight;
  camera = new THREE.PerspectiveCamera(60, aspect, 0.1, 10000);
  camera.position.set(0, -1000, 1000);
  camera.up.set(0, 0, 1);
  camera.position.set(0, 0, 1000); 

  // Renderer
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); // alpha: true for better blending if needed
  renderer.setSize(canvasContainer.clientWidth, canvasContainer.clientHeight);
  canvasContainer.appendChild(renderer.domElement);

  // Controls
  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.screenSpacePanning = true;

  // Lighting
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambientLight);
  const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
  dirLight.position.set(100, 100, 200);
  scene.add(dirLight);

  // Interaction
  raycaster = new THREE.Raycaster();
  mouse = new THREE.Vector2();

  window.addEventListener('resize', onWindowResize, false);
  renderer.domElement.addEventListener('pointerdown', (event) => {
    if (event.button === 0) {
      pointerDownTime = Date.now();
      pointerDownX = event.clientX;
      pointerDownY = event.clientY;
    }
  }, false);
  renderer.domElement.addEventListener('click', onClick, false);
  
  if (btnSnapshot) btnSnapshot.addEventListener('click', requestSnapshot);
  if (btnReset) btnReset.addEventListener('click', resetCamera);
  if (btnLayers) btnLayers.addEventListener('click', () => console.log('Layers toggle clicked'));
  if (btnSettings) btnSettings.addEventListener('click', () => console.log('Settings clicked'));

  layersGroup = new THREE.Group();
  scene.add(layersGroup);

  animate();
  requestSnapshot();
}

function onWindowResize() {
  camera.aspect = canvasContainer.clientWidth / canvasContainer.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(canvasContainer.clientWidth, canvasContainer.clientHeight);
}

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}

function resetCamera() {
  camera.position.set(0, 0, 1000);
  camera.lookAt(0, 0, 0);
  controls.reset();
}

function requestSnapshot() {
  loadingIndicator.style.display = 'block';
  chrome.tabs.sendMessage(TAB_ID, { type: 'GET_DOM_SNAPSHOT' }, (response) => {
    loadingIndicator.style.display = 'none';
    if (chrome.runtime.lastError) {
      console.error(chrome.runtime.lastError);
      return;
    }
    if (response) {
      buildScene(response);
    }
  });
}

function buildScene(data) {
  while(layersGroup.children.length > 0){ 
    const object = layersGroup.children[0];
    object.geometry.dispose(); 
    if(object.material) object.material.dispose();
    layersGroup.remove(object); 
  }

  const { width, height, layers } = data;
  const offsetX = -width / 2;
  const offsetY = height / 2;

  let maxDepth = 0;
  layers.forEach(l => { if (l.depth > maxDepth) maxDepth = l.depth; });
  maxDepth = Math.max(maxDepth, 1);

  const LAYER_SPACING = 20;

  layers.forEach((layer) => {
    if (layer.rect.width === 0 || layer.rect.height === 0) return;
    
    const geometry = new THREE.BoxGeometry(layer.rect.width, layer.rect.height, 5);
    const depthRatio = layer.depth / maxDepth;
    const color = START_COLOR.clone().lerp(END_COLOR, depthRatio);
    
    const material = new THREE.MeshLambertMaterial({
      color: color,
      transparent: true,
      opacity: 0.8
    });
    
    const mesh = new THREE.Mesh(geometry, material);
    const x = layer.rect.x + (layer.rect.width / 2) + offsetX;
    const y = -(layer.rect.y + (layer.rect.height / 2)) + offsetY;
    const z = layer.depth * LAYER_SPACING;
    
    mesh.position.set(x, y, z);
    
    // Store metadata
    mesh.userData = { id: layer.id, tagName: layer.tagName };
    
    layersGroup.add(mesh);
    
    const edges = new THREE.EdgesGeometry(geometry);
    const line = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.3 }));
    mesh.add(line);
  });
  
  controls.target.set(0, 0, (maxDepth * LAYER_SPACING) / 2);
  controls.update();
}

function onClick(event) {
  if (event.button !== 0) return;
  
  const clickDuration = Date.now() - pointerDownTime;
  const moveDistance = Math.hypot(event.clientX - pointerDownX, event.clientY - pointerDownY);
  
  // Ignore clicks that are too long (drags) or moved too much
  if (clickDuration > 250 || moveDistance > 5) {
    return;
  }

  const rect = renderer.domElement.getBoundingClientRect();
  mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  
  raycaster.setFromCamera(mouse, camera);
  
  const intersects = raycaster.intersectObjects(layersGroup.children, false); // false = no recursive check needed if flat list
  
  if (intersects.length > 0) {
    const selected = intersects[0].object;
    // Send inspect command
    if (selected.userData.id) {
       const cmd = `
         (function() {
           const el = document.querySelector('[data-view3d-id="${selected.userData.id}"]');
           if (el) {
             inspect(el);
             return "Selected element " + "${selected.userData.id}";
           }
           console.warn("3D View Reference Missing: Element with ID ${selected.userData.id} not found.");
           return null;
         })()
       `;
       
       chrome.devtools.inspectedWindow.eval(cmd, (result, isException) => {
         if (isException) {
           console.error("Failed to inspect. Exception info:", JSON.stringify(isException, null, 2));
         } else {
           // console.log("Inspect result:", result);
         }
       });
       
       chrome.tabs.sendMessage(TAB_ID, { type: 'HIGHLIGHT_ELEMENT', id: selected.userData.id }, (response) => {
          if (chrome.runtime.lastError) {
             // Suppress context invalidated errors which happen on reload
             // console.warn("Communication error:", chrome.runtime.lastError.message);
          }
       });
    }
  }
}

init();
