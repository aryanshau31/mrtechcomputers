// Three.js 3D Background Setup
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ 
    alpha: true, 
    antialias: window.innerWidth > 768 // Disable antialiasing on mobile for better performance
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Limit pixel ratio for performance
container.appendChild(renderer.domElement);

// Adjust particle count based on device
const isMobile = window.innerWidth <= 768;
const particlesCount = isMobile ? 1500 : 3000; // Fewer particles on mobile

// Create particles
const particlesGeometry = new THREE.BufferGeometry();
const posArray = new Float32Array(particlesCount * 3);

for(let i = 0; i < particlesCount * 3; i++) {
    posArray[i] = (Math.random() - 0.5) * 100;
}

particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));

const particlesMaterial = new THREE.PointsMaterial({
    size: isMobile ? 0.2 : 0.15,
    color: 0x00ffff,
    transparent: true,
    opacity: 0.8,
    blending: THREE.AdditiveBlending
});

const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
scene.add(particlesMesh);

// Create geometric shapes - Torus
const torusGeometry = new THREE.TorusGeometry(10, 1, 16, 100);
const torusMaterial = new THREE.MeshBasicMaterial({
    color: 0xbf00ff,
    wireframe: true,
    transparent: true,
    opacity: 0.3
});
const torus = new THREE.Mesh(torusGeometry, torusMaterial);
scene.add(torus);

// Create geometric shapes - Box
const boxGeometry = new THREE.BoxGeometry(8, 8, 8);
const boxMaterial = new THREE.MeshBasicMaterial({
    color: 0x00ffff,
    wireframe: true,
    transparent: true,
    opacity: 0.2
});
const box = new THREE.Mesh(boxGeometry, boxMaterial);
box.position.set(20, 10, -10);
scene.add(box);

camera.position.z = 30;

// Mouse movement tracking
let mouseX = 0;
let mouseY = 0;

document.addEventListener('mousemove', (event) => {
    mouseX = (event.clientX / window.innerWidth) * 2 - 1;
    mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
});

// Touch support for mobile devices
document.addEventListener('touchmove', (event) => {
    if (event.touches.length > 0) {
        mouseX = (event.touches[0].clientX / window.innerWidth) * 2 - 1;
        mouseY = -(event.touches[0].clientY / window.innerHeight) * 2 + 1;
    }
});

// Animation loop
function animate() {
    requestAnimationFrame(animate);

    // Rotate particles
    particlesMesh.rotation.y += 0.001;
    particlesMesh.rotation.x += 0.0005;

    // Rotate torus
    torus.rotation.x += 0.01;
    torus.rotation.y += 0.005;

    // Rotate box
    box.rotation.x += 0.008;
    box.rotation.y += 0.008;

    // Camera follows mouse (reduced effect on mobile)
    const smoothness = isMobile ? 0.02 : 0.05;
    camera.position.x += (mouseX * 5 - camera.position.x) * smoothness;
    camera.position.y += (mouseY * 5 - camera.position.y) * smoothness;
    camera.lookAt(scene.position);

    renderer.render(scene, camera);
}

animate();

// Handle window resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

// Smooth scroll for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Cursor trail particle effect (disabled on mobile for performance)
if (!isMobile) {
    document.addEventListener('mousemove', (e) => {
        if (Math.random() > 0.9) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.left = e.clientX + 'px';
            particle.style.top = e.clientY + 'px';
            particle.style.width = '4px';
            particle.style.height = '4px';
            particle.style.background = Math.random() > 0.5 ? '#00ffff' : '#bf00ff';
            particle.style.borderRadius = '50%';
            particle.style.zIndex = '9999';
            document.body.appendChild(particle);
            
            setTimeout(() => {
                particle.remove();
            }, 2000);
        }
    });
}

// Intersection Observer for scroll animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe all cards for scroll animations
document.querySelectorAll('.service-card, .info-card, .review-card').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(50px)';
    el.style.transition = 'all 0.8s ease';
    observer.observe(el);
});

// Add dynamic year to footer
const currentYear = new Date().getFullYear();
const footerText = document.querySelector('footer p:last-child');
if (footerText) {
    footerText.textContent = `© ${currentYear} MRTech Computer. All rights reserved.`;
}

// Optimize performance on low-end devices
if (navigator.hardwareConcurrency && navigator.hardwareConcurrency < 4) {
    // Reduce animation complexity on low-end devices
    torus.visible = false;
    box.visible = false;
}
