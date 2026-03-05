import { db } from '../src/lib/db'

async function main() {
  console.log('🌱 Seeding art & code content...')

  // Get or create admin user
  const admin = await db.user.upsert({
    where: { email: 'admin@nexus.local' },
    update: {},
    create: {
      email: 'admin@nexus.local',
      name: 'Админ',
      role: 'ADMIN',
      bio: 'Creative coder & digital artist'
    }
  })

  console.log('✅ Admin user ready')

  // Create new categories
  const categories = await Promise.all([
    db.category.upsert({
      where: { slug: 'creative-coding' },
      update: {},
      create: {
        name: 'Creative Coding',
        slug: 'creative-coding',
        description: 'Программирование как искусство: генеративная графика, визуальные эксперименты',
        color: '#ff00ff'
      }
    }),
    db.category.upsert({
      where: { slug: 'generative-art' },
      update: {},
      create: {
        name: 'Generative Art',
        slug: 'generative-art',
        description: 'Генеративное искусство: от алгоритмов к визуальным шедеврам',
        color: '#00ffff'
      }
    }),
    db.category.upsert({
      where: { slug: 'ai-art' },
      update: {},
      create: {
        name: 'AI Art',
        slug: 'ai-art',
        description: 'Искусственный интеллект в творчестве: нейросети, machine learning art',
        color: '#ffff00'
      }
    }),
    db.category.upsert({
      where: { slug: 'glsl-shaders' },
      update: {},
      create: {
        name: 'GLSL Shaders',
        slug: 'glsl-shaders',
        description: 'Шейдеры и GPU программирование для визуальных эффектов',
        color: '#00ff41'
      }
    })
  ])

  console.log(`✅ Created ${categories.length} categories`)

  // Create tags with types
  const tags = [
    // Languages
    { name: 'Python', slug: 'python', type: 'LANGUAGE' as const, color: '#3776ab', description: 'Язык программирования Python' },
    { name: 'JavaScript', slug: 'javascript', type: 'LANGUAGE' as const, color: '#f7df1e', description: 'JavaScript для творческих проектов' },
    { name: 'TypeScript', slug: 'typescript', type: 'LANGUAGE' as const, color: '#3178c6', description: 'TypeScript для надёжного кода' },
    { name: 'GLSL', slug: 'glsl', type: 'LANGUAGE' as const, color: '#5586a4', description: 'OpenGL Shading Language' },
    { name: 'Processing', slug: 'processing', type: 'LANGUAGE' as const, color: '#006699', description: 'Язык Processing для художников' },
    
    // Techniques
    { name: 'Canvas', slug: 'canvas', type: 'TECHNIQUE' as const, color: '#e44d26', description: 'HTML5 Canvas для 2D графики' },
    { name: 'WebGL', slug: 'webgl', type: 'TECHNIQUE' as const, color: '#990000', description: 'WebGL для 3D графики в браузере' },
    { name: 'P5.js', slug: 'p5js', type: 'TECHNIQUE' as const, color: '#ed225d', description: 'Библиотека p5.js для креативного кодинга' },
    { name: 'Three.js', slug: 'threejs', type: 'TECHNIQUE' as const, color: '#049ef4', description: '3D библиотека Three.js' },
    { name: 'Shaders', slug: 'shaders', type: 'TECHNIQUE' as const, color: '#ff6b6b', description: 'GPU шейдеры для визуальных эффектов' },
    { name: 'Particle Systems', slug: 'particle-systems', type: 'TECHNIQUE' as const, color: '#ffd93d', description: 'Системы частиц и симуляции' },
    { name: 'Noise', slug: 'noise', type: 'TECHNIQUE' as const, color: '#6bcb77', description: 'Шумовые функции для процедурной генерации' },
    { name: 'Fractals', slug: 'fractals', type: 'TECHNIQUE' as const, color: '#4d96ff', description: 'Фракталы и самоподобные структуры' },
    { name: 'ASCII Art', slug: 'ascii-art', type: 'TECHNIQUE' as const, color: '#00ff41', description: 'Искусство из текстовых символов' },
    
    // Themes
    { name: 'AI Art', slug: 'ai-art-tag', type: 'THEME' as const, color: '#c084fc', description: 'Искусство с использованием ИИ' },
    { name: 'Generative', slug: 'generative', type: 'THEME' as const, color: '#34d399', description: 'Генеративное искусство' },
    { name: 'Interactive', slug: 'interactive', type: 'THEME' as const, color: '#60a5fa', description: 'Интерактивные инсталляции' },
    { name: 'Data Art', slug: 'data-art', type: 'THEME' as const, color: '#f472b6', description: 'Визуализация данных как искусство' },
    { name: 'Math Art', slug: 'math-art', type: 'THEME' as const, color: '#a78bfa', description: 'Математика в визуальном искусстве' },
    { name: 'Digital Art', slug: 'digital-art', type: 'THEME' as const, color: '#fb923c', description: 'Цифровое искусство' },
    { name: 'Creative Coding', slug: 'creative-coding-tag', type: 'THEME' as const, color: '#22d3ee', description: 'Креативное программирование' },
    { name: 'Neural Networks', slug: 'neural-networks', type: 'THEME' as const, color: '#a855f7', description: 'Нейронные сети в искусстве' },
    { name: 'Motion Graphics', slug: 'motion-graphics', type: 'THEME' as const, color: '#10b981', description: 'Анимированная графика' }
  ]

  for (const tag of tags) {
    await db.tag.upsert({
      where: { slug: tag.slug },
      update: {},
      create: tag
    })
  }

  console.log(`✅ Created ${tags.length} tags`)

  // Create new posts about art & coding
  const posts = [
    {
      title: 'GLSL Шейдеры: От Hello World до Мандельброта',
      slug: 'glsl-shaders-hello-world-to-mandelbrot',
      excerpt: 'Погружаемся в мир GPU программирования: от базовых шейдеров до создания завораживающих фракталов Мандельброта в реальном времени.',
      content: `# GLSL Шейдеры: От Hello World до Мандельброта

Шейдеры — это программы, которые выполняются на видеокарте. Они позволяют создавать невероятные визуальные эффекты, которые были бы невозможны на CPU.

## Что такое GLSL?

GLSL (OpenGL Shading Language) — это язык программирования для написания шейдеров в OpenGL. Он похож на C, но с дополнительными возможностями для работы с графикой.

### Базовый шейдер

\`\`\`glsl
// Vertex Shader
attribute vec2 position;

void main() {
    gl_Position = vec4(position, 0.0, 1.0);
}

// Fragment Shader
precision mediump float;
uniform vec2 resolution;
uniform float time;

void main() {
    vec2 uv = gl_FragCoord.xy / resolution.xy;
    vec3 color = vec3(uv.x, uv.y, sin(time) * 0.5 + 0.5);
    gl_FragColor = vec4(color, 1.0);
}
\`\`\`

## Создание фрактала Мандельброта

Фрактал Мандельброта — это множество точек на комплексной плоскости, которые создают бесконечно сложные и самоподобные узоры.

\`\`\`glsl
precision highp float;
uniform vec2 resolution;
uniform float time;
uniform vec2 mouse;

void main() {
    vec2 uv = (gl_FragCoord.xy - 0.5 * resolution) / min(resolution.x, resolution.y);
    uv *= 2.5;  // Zoom level
    uv += vec2(-0.5, 0.0);  // Center offset
    
    vec2 z = vec2(0.0);
    vec2 c = uv;
    
    float iter = 0.0;
    const float maxIter = 256.0;
    
    for (float i = 0.0; i < maxIter; i++) {
        z = vec2(z.x * z.x - z.y * z.y, 2.0 * z.x * z.y) + c;
        if (length(z) > 2.0) {
            iter = i;
            break;
        }
    }
    
    // Color based on iteration count
    float t = iter / maxIter;
    vec3 color = vec3(
        0.5 + 0.5 * cos(6.28 * t + 0.0),
        0.5 + 0.5 * cos(6.28 * t + 2.0),
        0.5 + 0.5 * cos(6.28 * t + 4.0)
    );
    
    gl_FragColor = vec4(color, 1.0);
}
\`\`\`

## Техники оптимизации

При работе с шейдерами важно помнить о производительности:

1. **Избегайте ветвлений** — GPU плохо справляется с if/else
2. **Используйте встроенные функции** — они оптимизированы для GPU
3. **Минимизируйте текстурные выборки** — каждая выборка стоит ресурсов

## Интерактивность

Добавим реакцию на движение мыши:

\`\`\`glsl
uniform vec2 mouse;

void main() {
    vec2 uv = gl_FragCoord.xy / resolution.xy;
    
    // Distance to mouse
    float d = distance(uv, mouse);
    
    // Create wave effect
    float wave = sin(d * 20.0 - time * 3.0) * 0.5 + 0.5;
    
    vec3 color = mix(
        vec3(0.0, 1.0, 0.5),  // Cyan
        vec3(1.0, 0.0, 0.5),  // Magenta
        wave
    );
    
    gl_FragColor = vec4(color, 1.0);
}
\`\`\`

## Заключение

GLSL шейдеры открывают безграничные возможности для визуального творчества. Начните с простых примеров и постепенно усложняйте свои проекты!`,
      categorySlug: 'glsl-shaders',
      tags: ['glsl', 'shaders', 'fractals', 'creative-coding-tag'],
      featured: true
    },
    {
      title: 'Генеративное Искусство на Python: Создаём Уникальные Паттерны',
      slug: 'generative-art-python-patterns',
      excerpt: 'Учимся создавать уникальные визуальные паттерны с помощью Python, используя библиотеки PIL и numpy для процедурной генерации изображений.',
      content: `# Генеративное Искусство на Python

Генеративное искусство — это направление digital art, где художник создаёт алгоритмы, а компьютер реализует их, создавая уникальные произведения.

## Инструментарий

\`\`\`python
from PIL import Image, ImageDraw
import numpy as np
import random
import math
\`\`\`

## Создание геометрических паттернов

### Спиральные структуры

\`\`\`python
def create_spiral(width, height, turns=10):
    img = Image.new('RGB', (width, height), color='black')
    draw = ImageDraw.Draw(img)
    
    cx, cy = width // 2, height // 2
    
    for i in range(turns * 360):
        angle = math.radians(i)
        r = i * 0.5
        x = cx + r * math.cos(angle)
        y = cy + r * math.sin(angle)
        
        # Color varies with angle
        hue = (i % 360) / 360
        r_col = int(255 * (0.5 + 0.5 * math.sin(hue * 2 * math.pi)))
        g_col = int(255 * (0.5 + 0.5 * math.sin(hue * 2 * math.pi + 2)))
        b_col = int(255 * (0.5 + 0.5 * math.sin(hue * 2 * math.pi + 4)))
        
        draw.ellipse([x-2, y-2, x+2, y+2], fill=(r_col, g_col, b_col))
    
    return img
\`\`\`

### Фрактальные деревья

\`\`\`python
def draw_branch(draw, x, y, length, angle, depth, max_depth):
    if depth > max_depth or length < 2:
        return
    
    # Calculate end point
    x2 = x + length * math.cos(math.radians(angle))
    y2 = y + length * math.sin(math.radians(angle))
    
    # Color based on depth
    intensity = int(255 * (1 - depth / max_depth))
    color = (0, intensity, int(255 * depth / max_depth))
    
    draw.line([(x, y), (x2, y2)], fill=color, width=max(1, max_depth - depth))
    
    # Branch angle variation
    spread = random.uniform(20, 40)
    shrink = random.uniform(0.65, 0.8)
    
    draw_branch(draw, x2, y2, length * shrink, angle - spread, depth + 1, max_depth)
    draw_branch(draw, x2, y2, length * shrink, angle + spread, depth + 1, max_depth)

def create_tree(width, height, max_depth=12):
    img = Image.new('RGB', (width, height), color='black')
    draw = ImageDraw.Draw(img)
    
    draw_branch(draw, width // 2, height, height // 3, -90, 0, max_depth)
    return img
\`\`\`

## Использование шума Перлина

\`\`\`python
def noise_2d(x, y, seed=0):
    """Simple 2D noise function"""
    n = int(x * 374761393 + y * 668265263 + seed)
    n = (n << 13) ^ n
    return 1.0 - ((n * (n * n * 15731 + 789221) + 1376312589) & 0x7fffffff) / 1073741824.0

def create_noise_pattern(width, height, scale=50):
    img = Image.new('RGB', (width, height))
    pixels = img.load()
    
    for x in range(width):
        for y in range(height):
            # Multi-octave noise
            value = 0
            amplitude = 1.0
            frequency = 1.0
            
            for _ in range(4):
                value += amplitude * noise_2d(x / scale * frequency, y / scale * frequency)
                amplitude *= 0.5
                frequency *= 2
            
            # Normalize and colorize
            value = (value + 1) / 2
            r = int(255 * value * 0.3)
            g = int(255 * value * 0.8)
            b = int(255 * value)
            
            pixels[x, y] = (r, g, b)
    
    return img
\`\`\`

## Потоковые поля (Flow Fields)

\`\`\`python
def create_flow_field(width, height, scale=20):
    img = Image.new('RGB', (width, height), color='black')
    draw = ImageDraw.Draw(img)
    
    num_particles = 1000
    particles = [(random.randint(0, width), random.randint(0, height)) for _ in range(num_particles)]
    
    for _ in range(100):
        for i, (x, y) in enumerate(particles):
            # Calculate angle from noise
            angle = noise_2d(x / scale, y / scale) * 4 * math.pi
            
            # Move particle
            new_x = x + math.cos(angle) * 2
            new_y = y + math.sin(angle) * 2
            
            # Draw line
            intensity = random.randint(50, 200)
            draw.line([(x, y), (new_x, new_y)], fill=(0, intensity, 100), width=1)
            
            # Update particle
            particles[i] = (new_x % width, new_y % height)
    
    return img
\`\`\`

## Сохранение результатов

\`\`\`python
# Create and save multiple variations
for i in range(10):
    random.seed(i)  # Reproducible randomness
    img = create_tree(1000, 800, max_depth=random.randint(8, 14))
    img.save(f'generative_tree_{i:03d}.png')
    print(f'Saved variation {i}')
\`\`\`

## Заключение

Генеративное искусство на Python — это бесконечное поле для экспериментов. Каждое изменение алгоритма создаёт новые, неповторимые результаты!`,
      categorySlug: 'generative-art',
      tags: ['python', 'generative', 'creative-coding-tag', 'math-art'],
      featured: true
    },
    {
      title: 'P5.js: Интерактивное Искусство в Браузере',
      slug: 'p5js-interactive-art-browser',
      excerpt: 'Создаём интерактивные визуальные инсталляции прямо в браузере с помощью библиотеки p5.js — от простых анимаций до сложных интерактивных произведений.',
      content: `# P5.js: Интерактивное Искусство в Браузере

P5.js — это JavaScript библиотека, которая делает творческое кодирование доступным для всех. Она основана на Processing и работает прямо в браузере.

## Основы P5.js

\`\`\`html
<!DOCTYPE html>
<html>
<head>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/p5.js/1.9.0/p5.min.js"></script>
</head>
<body>
    <script>
        function setup() {
            createCanvas(800, 600);
        }
        
        function draw() {
            background(0);
            circle(mouseX, mouseY, 50);
        }
    </script>
</body>
</html>
\`\`\`

## Системы частиц

\`\`\`javascript
let particles = [];

class Particle {
    constructor(x, y) {
        this.pos = createVector(x, y);
        this.vel = createVector(random(-2, 2), random(-2, 2));
        this.acc = createVector(0, 0.1);
        this.life = 255;
    }
    
    update() {
        this.vel.add(this.acc);
        this.pos.add(this.vel);
        this.life -= 3;
    }
    
    show() {
        noStroke();
        fill(0, 255, 100, this.life);
        circle(this.pos.x, this.pos.y, 10);
    }
    
    isDead() {
        return this.life <= 0;
    }
}

function setup() {
    createCanvas(800, 600);
}

function draw() {
    background(0, 20);
    
    // Add new particles at mouse position
    if (mouseIsPressed) {
        for (let i = 0; i < 5; i++) {
            particles.push(new Particle(mouseX, mouseY));
        }
    }
    
    // Update and show particles
    for (let i = particles.length - 1; i >= 0; i--) {
        particles[i].update();
        particles[i].show();
        
        if (particles[i].isDead()) {
            particles.splice(i, 1);
        }
    }
}
\`\`\`

## Рисование звуком

\`\`\`javascript
let mic, fft;
let spectrum;

function setup() {
    createCanvas(800, 600);
    mic = new p5.AudioIn();
    mic.start();
    fft = new p5.FFT();
    fft.setInput(mic);
}

function draw() {
    background(0, 10);
    
    spectrum = fft.analyze();
    
    noFill();
    strokeWeight(2);
    
    beginShape();
    for (let i = 0; i < spectrum.length; i++) {
        let x = map(i, 0, spectrum.length, 0, width);
        let y = map(spectrum[i], 0, 255, height, 0);
        
        // Color based on frequency
        let hue = map(i, 0, spectrum.length, 0, 360);
        stroke(color('hsl(' + hue + ', 100%, 50%)'));
        
        vertex(x, y);
    }
    endShape();
}

function mousePressed() {
    userStartAudio();
}
\`\`\`

## Вороной диаграммы

\`\`\`javascript
let points = [];

function setup() {
    createCanvas(800, 600);
    
    // Generate random points
    for (let i = 0; i < 50; i++) {
        points.push({
            x: random(width),
            y: random(height),
            color: color(random(100, 255), random(100, 255), random(100, 255))
        });
    }
}

function draw() {
    background(0);
    loadPixels();
    
    for (let x = 0; x < width; x++) {
        for (let y = 0; y < height; y++) {
            let minDist = Infinity;
            let closest = null;
            
            for (let p of points) {
                let d = dist(x, y, p.x, p.y);
                if (d < minDist) {
                    minDist = d;
                    closest = p;
                }
            }
            
            let idx = (x + y * width) * 4;
            pixels[idx] = red(closest.color);
            pixels[idx + 1] = green(closest.color);
            pixels[idx + 2] = blue(closest.color);
            pixels[idx + 3] = 255;
        }
    }
    
    updatePixels();
    
    // Draw points
    for (let p of points) {
        fill(255);
        noStroke();
        circle(p.x, p.y, 6);
    }
}

// Add point on click
function mousePressed() {
    points.push({
        x: mouseX,
        y: mouseY,
        color: color(random(100, 255), random(100, 255), random(100, 255))
    });
}
\`\`\`

## Реакция на движение

\`\`\`javascript
let prevMouseX, prevMouseY;
let trails = [];

function setup() {
    createCanvas(800, 600);
    prevMouseX = mouseX;
    prevMouseY = mouseY;
}

function draw() {
    background(0, 30);
    
    // Calculate velocity
    let vel = dist(mouseX, mouseY, prevMouseX, prevMouseY);
    prevMouseX = mouseX;
    prevMouseY = mouseY;
    
    // Add trail
    trails.push({
        x: mouseX,
        y: mouseY,
        vel: vel,
        life: 100
    });
    
    // Draw trails
    for (let i = trails.length - 1; i >= 0; i--) {
        let t = trails[i];
        t.life -= 1;
        
        if (t.life <= 0) {
            trails.splice(i, 1);
            continue;
        }
        
        let size = map(t.vel, 0, 50, 5, 50);
        let alpha = map(t.life, 0, 100, 0, 255);
        
        noStroke();
        fill(0, 255, 100, alpha);
        circle(t.x, t.y, size);
    }
}
\`\`\`

## Заключение

P5.js открывает двери в мир интерактивного искусства. Экспериментируйте с кодом и создавайте свои уникальные произведения!`,
      categorySlug: 'creative-coding',
      tags: ['javascript', 'p5js', 'canvas', 'interactive', 'creative-coding-tag'],
      featured: false
    }
  ]

  for (const postData of posts) {
    const existingPost = await db.post.findUnique({
      where: { slug: postData.slug }
    })

    if (!existingPost) {
      const category = await db.category.findUnique({
        where: { slug: postData.categorySlug }
      })

      const createdPost = await db.post.create({
        data: {
          title: postData.title,
          slug: postData.slug,
          excerpt: postData.excerpt,
          content: postData.content,
          status: 'PUBLISHED',
          featured: postData.featured,
          authorId: admin.id,
          categoryId: category?.id,
          publishedAt: new Date(),
          viewCount: Math.floor(Math.random() * 500) + 100
        }
      })

      // Connect tags
      for (const tagSlug of postData.tags) {
        const tag = await db.tag.findUnique({
          where: { slug: tagSlug }
        })
        if (tag) {
          await db.postTag.create({
            data: {
              postId: createdPost.id,
              tagId: tag.id
            }
          })
        }
      }

      console.log(`✅ Created post: ${postData.title}`)
    } else {
      console.log(`⏭️  Post already exists: ${postData.title}`)
    }
  }

  console.log('🎉 Seeding completed!')
}

main()
  .catch((e) => {
    console.error('Error seeding:', e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })
