// --- 1. Custom Cursor & Magnetic Effect ---
const cursor = document.querySelector('.cursor');
const cursorFollower = document.querySelector('.cursor-follower');
const magneticElements = document.querySelectorAll('[data-magnetic]');

document.addEventListener('mousemove', (e) => {
    // Move main dot instantly
    gsap.to(cursor, {
        x: e.clientX,
        y: e.clientY,
        duration: 0,
        ease: "none"
    });
    
    // Follower has slight delay
    gsap.to(cursorFollower, {
        x: e.clientX,
        y: e.clientY,
        duration: 0.6,
        ease: "power2.out"
    });
});

magneticElements.forEach((el) => {
    el.addEventListener('mouseenter', () => {
        cursorFollower.classList.add('active');
    });
    el.addEventListener('mouseleave', () => {
        cursorFollower.classList.remove('active');
        gsap.to(el, { x: 0, y: 0, duration: 0.6, ease: "power2.out" });
    });
    el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        
        // Calculate distance from center
        const distanceX = e.clientX - centerX;
        const distanceY = e.clientY - centerY;
        
        // Move the element slightly
        gsap.to(el, {
            x: distanceX * 0.2,
            y: distanceY * 0.2,
            duration: 0.4,
            ease: "power2.out"
        });
    });
});

// --- 2. Lenis Smooth Scrolling ---
const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // https://www.desmos.com/calculator/brs54l4xou
    direction: 'vertical',
    gestureDirection: 'vertical',
    smooth: true,
    mouseMultiplier: 1,
    smoothTouch: false,
    touchMultiplier: 2,
    infinite: false,
})

// Smooth Scroll intercept for all anchor tags with hashes
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        const target = document.querySelector(targetId);
        if (target) {
            lenis.scrollTo(target);
        }
    });
});

// Get scroll value
lenis.on('scroll', (e) => {
    // console.log(e)
})

function raf(time) {
    lenis.raf(time)
    requestAnimationFrame(raf)
}
requestAnimationFrame(raf)

// --- 3. GSAP Animations ---
gsap.registerPlugin(ScrollTrigger);

// Hero Animation
const tlHero = gsap.timeline();
tlHero.to('.hero-subtitle', { y: 0, opacity: 1, duration: 1, ease: "power3.out", delay: 0.5 })
      .fromTo('.hero-title', 
          { y: 50, opacity: 0 }, 
          { y: 0, opacity: 1, duration: 1.2, ease: "power4.out" }, 
          "-=0.5"
      )
      .to('.hero-actions', { y: 0, opacity: 1, duration: 0.8, ease: "power3.out" }, "-=0.8");

// Work Parallax Effect
const projects = document.querySelectorAll('.project-panel');
projects.forEach((project, i) => {
    const visual = project.querySelector('.project-visual');
    const info = project.querySelector('.project-info');

    // Visual Parallax
    gsap.fromTo(visual, 
        { y: 100 },
        {
            y: -50,
            ease: "none",
            scrollTrigger: {
                trigger: project,
                start: "top bottom",
                end: "bottom top",
                scrub: true
            }
        }
    );

    // Info Reveal
    gsap.fromTo(info,
        { opacity: 0, x: i % 2 === 0 ? -50 : 50 },
        {
            opacity: 1,
            x: 0,
            duration: 1,
            ease: "power3.out",
            scrollTrigger: {
                trigger: project,
                start: "top 70%",
            }
        }
    );
});

// Process Steps Reveal
const steps = document.querySelectorAll('.step-title');
steps.forEach((step) => {
    ScrollTrigger.create({
        trigger: step,
        start: "top center",
        end: "bottom center",
        onEnter: () => step.classList.add('active'),
        onLeaveBack: () => step.classList.remove('active'),
    });
});

// --- 4. Three.js Scenes ---

// 4.1 Hero Scene (Futuristic Mechanical Core)
const initHero3D = () => {
    const canvas = document.querySelector('#webgl-hero');
    const scene = new THREE.Scene();
    
    // Camera
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.z = 15;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Core Object Wrapper
    const coreGroup = new THREE.Group();
    scene.add(coreGroup);

    // Geometry & Materials
    const materialBlue = new THREE.MeshBasicMaterial({ color: 0x4F7DFF, wireframe: true, transparent: true, opacity: 0.5 });
    const materialYellow = new THREE.MeshBasicMaterial({ color: 0xFFD60A, wireframe: true, transparent: true, opacity: 0.8 });
    
    // Create Rings
    for(let i=0; i<3; i++) {
        const geometry = new THREE.TorusGeometry(5 + i*1.5, 0.2 + i*0.1, 16, 100);
        const mesh = new THREE.Mesh(geometry, i % 2 === 0 ? materialBlue : materialYellow);
        mesh.rotation.x = Math.random() * Math.PI;
        mesh.rotation.y = Math.random() * Math.PI;
        
        // Custom animation speed data
        mesh.userData = {
            rx: (Math.random() - 0.5) * 0.01,
            ry: (Math.random() - 0.5) * 0.01,
            rz: (Math.random() - 0.5) * 0.01
        };
        coreGroup.add(mesh);
    }

    // Inner Core Sphere
    const sphereGeo = new THREE.IcosahedronGeometry(3, 1);
    const sphereMat = new THREE.MeshBasicMaterial({ color: 0x4F7DFF, wireframe: true });
    const coreSphere = new THREE.Mesh(sphereGeo, sphereMat);
    coreGroup.add(coreSphere);

    // Particles
    const particlesGeo = new THREE.BufferGeometry();
    const particlesCount = 500;
    const posArray = new Float32Array(particlesCount * 3);
    for(let i=0; i<particlesCount * 3; i++) {
        posArray[i] = (Math.random() - 0.5) * 30;
    }
    particlesGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    const particlesMat = new THREE.PointsMaterial({ size: 0.05, color: 0xFFD60A });
    const particlesMesh = new THREE.Points(particlesGeo, particlesMat);
    scene.add(particlesMesh);

    // Mouse Interaction
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    const windowHalfX = window.innerWidth / 2;
    const windowHalfY = window.innerHeight / 2;

    document.addEventListener('mousemove', (event) => {
        mouseX = (event.clientX - windowHalfX);
        mouseY = (event.clientY - windowHalfY);
    });

    // Animation Loop
    const clock = new THREE.Clock();

    const animate = () => {
        const elapsedTime = clock.getElapsedTime();

        targetX = mouseX * 0.001;
        targetY = mouseY * 0.001;

        // Smooth rotation towards mouse
        coreGroup.rotation.y += 0.05 * (targetX - coreGroup.rotation.y);
        coreGroup.rotation.x += 0.05 * (targetY - coreGroup.rotation.x);

        // Rotate individual rings
        coreGroup.children.forEach((child, index) => {
            if(child.userData.rx) {
                child.rotation.x += child.userData.rx;
                child.rotation.y += child.userData.ry;
                child.rotation.z += child.userData.rz;
            } else {
                // Sphere rotation
                child.rotation.y += 0.005;
                child.rotation.x += 0.002;
            }
        });

        // Rotate particles slowly
        particlesMesh.rotation.y = -elapsedTime * 0.05;

        renderer.render(scene, camera);
        requestAnimationFrame(animate);
    };

    animate();

    // Resize
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
};

// 4.2 Process Scene (Blueprint drawing and technical cogs)
const initProcess3D = () => {
    const canvas = document.querySelector('#webgl-process');
    const scene = new THREE.Scene();
    
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.z = 20;
    camera.position.y = 2;

    const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Blueprint group
    const blueprintGroup = new THREE.Group();
    scene.add(blueprintGroup);

    // Blue grid representing technical blueprints
    const gridHelper = new THREE.GridHelper(40, 40, 0x4F7DFF, 0x1c2e4a);
    gridHelper.position.y = -5;
    gridHelper.rotation.x = Math.PI * 0.05;
    blueprintGroup.add(gridHelper);

    // Technical cogs/rings
    const cogGroup = new THREE.Group();
    blueprintGroup.add(cogGroup);

    const circleMat = new THREE.LineBasicMaterial({ color: 0x4F7DFF, transparent: true, opacity: 0.4 });
    const yellowCircleMat = new THREE.LineBasicMaterial({ color: 0xFFD60A, transparent: true, opacity: 0.6 });

    // Inner details
    for (let i = 0; i < 4; i++) {
        const radius = 2 + i * 2;
        const segments = 64;
        const geometry = new THREE.BufferGeometry();
        const positions = [];
        
        for (let j = 0; j <= segments; j++) {
            const theta = (j / segments) * Math.PI * 2;
            positions.push(Math.cos(theta) * radius, Math.sin(theta) * radius, 0);
        }
        
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        const line = new THREE.Line(geometry, i % 2 === 0 ? circleMat : yellowCircleMat);
        line.position.z = -2;
        cogGroup.add(line);
    }

    // Dynamic drawing lines (simulating blueprints drawing themselves)
    const drawingLines = [];
    const createDrawingLine = () => {
        const material = new THREE.LineBasicMaterial({ color: 0x4F7DFF });
        const points = [];
        const startX = (Math.random() - 0.5) * 30;
        const startY = (Math.random() - 0.5) * 15;
        points.push(new THREE.Vector3(startX, startY, 0));
        
        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        const line = new THREE.Line(geometry, material);
        blueprintGroup.add(line);

        return {
            line,
            points,
            targetX: startX + (Math.random() - 0.5) * 10,
            targetY: startY + (Math.random() - 0.5) * 10,
            currentProgress: 0,
            speed: 0.02 + Math.random() * 0.03
        };
    };

    for (let i = 0; i < 5; i++) {
        drawingLines.push(createDrawingLine());
    }

    const clock = new THREE.Clock();

    const animate = () => {
        const elapsedTime = clock.getElapsedTime();

        // Rotate cogs
        cogGroup.rotation.z = elapsedTime * 0.15;

        // Animate drawing lines
        drawingLines.forEach((item, index) => {
            if (item.currentProgress < 1) {
                item.currentProgress += item.speed;
                const nextX = THREE.MathUtils.lerp(item.points[0].x, item.targetX, item.currentProgress);
                const nextY = THREE.MathUtils.lerp(item.points[0].y, item.targetY, item.currentProgress);
                
                const newPoints = [item.points[0], new THREE.Vector3(nextX, nextY, 0)];
                item.line.geometry.setFromPoints(newPoints);
            } else {
                // Reset / create new line segment
                blueprintGroup.remove(item.line);
                drawingLines[index] = createDrawingLine();
            }
        });

        // Slow hover rotation of the entire view
        blueprintGroup.rotation.y = Math.sin(elapsedTime * 0.2) * 0.1;
        blueprintGroup.rotation.x = Math.cos(elapsedTime * 0.2) * 0.05;

        renderer.render(scene, camera);
        requestAnimationFrame(animate);
    };

    animate();

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
};

// 4.3 Contact Scene (Floating blue energy particles with yellow accents)
const initContact3D = () => {
    const canvas = document.querySelector('#webgl-contact');
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.z = 12;

    const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Particle field
    const particlesCount = 800;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particlesCount * 3);
    const colors = new Float32Array(particlesCount * 3);

    for (let i = 0; i < particlesCount; i++) {
        // Position scattered in a sphere/field
        positions[i * 3] = (Math.random() - 0.5) * 25;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 15;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 15;

        // Colors: mostly blue, some yellow highlights
        if (Math.random() > 0.85) {
            colors[i * 3] = 1.0;     // R
            colors[i * 3 + 1] = 0.84;  // G
            colors[i * 3 + 2] = 0.04;  // B (Yellow #FFD60A)
        } else {
            colors[i * 3] = 0.31;     // R
            colors[i * 3 + 1] = 0.49;  // G
            colors[i * 3 + 2] = 1.0;   // B (Electric Blue #4F7DFF)
        }
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
        size: 0.08,
        vertexColors: true,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending
    });

    const particleSystem = new THREE.Points(geometry, material);
    scene.add(particleSystem);

    const clock = new THREE.Clock();

    const animate = () => {
        const elapsedTime = clock.getElapsedTime();

        // Wave animation logic
        const posArr = geometry.attributes.position.array;
        for (let i = 0; i < particlesCount; i++) {
            const x = posArr[i * 3];
            // Animate Y position using sine/cosine waves
            posArr[i * 3 + 1] += Math.sin(elapsedTime + x) * 0.005;
        }
        geometry.attributes.position.needsUpdate = true;

        particleSystem.rotation.y = elapsedTime * 0.03;
        particleSystem.rotation.x = Math.sin(elapsedTime * 0.1) * 0.05;

        renderer.render(scene, camera);
        requestAnimationFrame(animate);
    };

    animate();

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
};

// Initialize All Scenes
initHero3D();
initProcess3D();
initContact3D();
