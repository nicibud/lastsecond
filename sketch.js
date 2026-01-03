// Globální proměnné
let wordInput;
let currentWord = 'myšlenka';
let glyphDNA = {}; // Místo receptu máme DNA s mnoha "geny"

function setup() {
  const canvas = createCanvas(500, 500);
  canvas.parent('canvas-container');
  colorMode(HSB, 360, 100, 100, 1);
  
  wordInput = select('#word-input');
  wordInput.value(currentWord);
  wordInput.input(generateNewGlyph);

  generateNewGlyph();
}

function draw() {
  background(20, 15, 10);
  translate(width / 2, height / 2);
  
  // Vykreslíme glyf na základě jeho komplexní DNA
  drawGlyph(glyphDNA);
}

function generateNewGlyph() {
  currentWord = wordInput.value();
  if (currentWord.length === 0) {
    currentWord = 'nic';
  }
  glyphDNA = analyzeWord(currentWord);
}

// --- JÁDRO SYSTÉMU - ANALÝZA DNA SLOVA ---

function analyzeWord(word) {
  const dna = {};
  const len = word.length;
  const firstChar = word.charCodeAt(0);
  const lastChar = word.charCodeAt(len - 1);

  let totalHash = 0;
  let vowelCount = (word.match(/[aeiouyáéíóúý]/gi) || []).length;

  for (let i = 0; i < len; i++) {
    totalHash += word.charCodeAt(i);
  }

  // --- GENY OVLIVŇUJÍCÍ ZÁKLADNÍ STRUKTURU ---
  
  // 1. Základní kostra (Symmetry): Je tvar symetrický, nebo organicky vlnitý?
  // Ovlivněno délkou slova. Lichá = asymetrie, Sudá = symetrie.
  dna.symmetry = len % 2 === 0 ? 'symmetrical' : 'asymmetrical';

  // 2. Počet hlavních ramen/segmentů (Complexity):
  // Ovlivněno délkou slova, ale s minimem.
  dna.segments = constrain(len, 3, 12);

  // 3. Styl okrajů (Edge Style): Jsou hrany ostré, nebo hladké?
  // Ovlivněno počtem samohlásek. Více samohlásek = "měkčí" slovo = hladší tvar.
  dna.edgeStyle = (vowelCount / len > 0.4) ? 'smooth' : 'sharp';

  // --- GENY OVLIVŇUJÍCÍ VZHLED A DETAILY ---

  // 4. Vnitřní struktura (Core): Co je uprostřed?
  // Ovlivněno prvním písmenem.
  const coreType = firstChar % 4;
  if (coreType === 0) dna.core = 'dot';
  else if (coreType === 1) dna.core = 'ring';
  else if (coreType === 2) dna.core = 'burst';
  else dna.core = 'none';
  
  // 5. Ozdoby (Ornaments): Má tvar nějaké dodatečné detaily?
  // Ovlivněno posledním písmenem.
  const ornamentType = lastChar % 5;
  if (len > 4) { // Ozdoby jen pro delší slova, aby to nebylo přeplácané
    if (ornamentType === 0) dna.ornaments = 'spikes';
    else if (ornamentType === 1) dna.ornaments = 'dots';
    else if (ornamentType === 2) dna.ornaments = 'outer_ring';
    else dna.ornaments = 'none';
  } else {
    dna.ornaments = 'none';
  }

  // 6. Roztřesenost / "Šum" (Wobble): Jak moc je linka nedokonalá?
  // Ovlivněno celkovým hashem.
  dna.wobbleFactor = map(totalHash % 100, 0, 99, 5, 25);

  // 7. Barva (Color):
  const hue = totalHash % 360;
  dna.color = color(hue, 30, 95);

  // 8. Unikátní semínko pro náhodu
  dna.seed = totalHash;

  return dna;
}


// --- HLAVNÍ KRESLÍCÍ FUNKCE ("STAVITEL") ---

function drawGlyph(dna) {
  push();
  noFill();
  stroke(dna.color);
  strokeWeight(3);
  
  // Efekt záře pro jeskynní malbu
  drawingContext.shadowColor = color(hue(dna.color), 40, 50, 0.5);
  drawingContext.shadowBlur = 15;

  // 1. Vykreslíme hlavní tvar
  beginShape();
  for (let i = 0; i <= dna.segments; i++) {
    const angle = map(i, 0, dna.segments, 0, TWO_PI);
    const baseRadius = width / 3.5;
    
    // Asymetrické tvary pulzují v čase, symetrické jsou statické
    let radiusNoise = 0;
    if (dna.symmetry === 'asymmetrical') {
      radiusNoise = noise(dna.seed + i, frameCount * 0.01);
    } else {
      radiusNoise = noise(dna.seed + i);
    }
    
    const radiusVariation = map(radiusNoise, 0, 1, -dna.wobbleFactor * 2, dna.wobbleFactor * 2);
    const radius = baseRadius + radiusVariation;

    const x = radius * cos(angle);
    const y = radius * sin(angle);
    
    // Použijeme správný typ vertexu podle stylu okrajů
    if (dna.edgeStyle === 'smooth') {
      curveVertex(x, y);
    } else {
      vertex(x, y);
    }
  }
  endShape(dna.edgeStyle === 'sharp' ? CLOSE : undefined);

  // 2. Vykreslíme jádro (Core)
  switch (dna.core) {
    case 'dot':
      fill(dna.color);
      circle(0, 0, 15);
      break;
    case 'ring':
      circle(0, 0, 40);
      break;
    case 'burst':
      for (let i = 0; i < 8; i++) {
        const angle = map(i, 0, 8, 0, TWO_PI);
        const x = 30 * cos(angle);
        const y = 30 * sin(angle);
        line(0, 0, x, y);
      }
      break;
  }
  
  // 3. Vykreslíme ozdoby (Ornaments)
  noFill();
  switch (dna.ornaments) {
    case 'spikes':
      strokeWeight(2);
      for (let i = 0; i < dna.segments * 2; i++) {
        const angle = map(i, 0, dna.segments * 2, 0, TWO_PI);
        const r1 = width / 3.5;
        const r2 = r1 + 15;
        line(r1 * cos(angle), r1 * sin(angle), r2 * cos(angle), r2 * sin(angle));
      }
      break;
    case 'dots':
      fill(dna.color);
      for (let i = 0; i < dna.segments; i++) {
        const angle = map(i, 0, dna.segments, 0, TWO_PI);
        const r = width / 2.8;
        circle(r * cos(angle), r * sin(angle), 5);
      }
      break;
    case 'outer_ring':
      strokeWeight(2);
      circle(0, 0, width / 2.5);
      break;
  }
  pop();
}