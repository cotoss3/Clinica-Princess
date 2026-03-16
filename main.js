/**
 * Interactive Background & UI Logic for Clínica Princess
 */

class InteractiveBackground {
  constructor() {
    this.canvas = document.getElementById('interactive-bg');
    this.ctx = this.canvas.getContext('2d');
    this.particles = [];
    this.mouse = { x: null, y: null, radius: 150 };
    
    this.init();
    this.animate();
    this.setupListeners();
  }

  init() {
    this.resize();
    this.createParticles();
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  createParticles() {
    this.particles = [];
    const numberOfParticles = (this.canvas.width * this.canvas.height) / 15000;
    
    // Instagram colors for particles
    const colors = ['#E1306C', '#833AB4', '#F56040', '#FCAF45', '#405DE6'];

    for (let i = 0; i < numberOfParticles; i++) {
      this.particles.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        size: Math.random() * 2 + 1,
        color: colors[Math.floor(Math.random() * colors.length)],
        speedX: Math.random() * 1 - 0.5,
        speedY: Math.random() * 1 - 0.5,
        originalX: 0,
        originalY: 0
      });
    }
  }

  setupListeners() {
    window.addEventListener('mousemove', (e) => {
      this.mouse.x = e.x;
      this.mouse.y = e.y;
    });

    window.addEventListener('resize', () => {
      this.resize();
      this.createParticles();
    });
    
    window.addEventListener('mouseout', () => {
      this.mouse.x = null;
      this.mouse.y = null;
    });
  }

  animate() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    this.particles.forEach(p => {
      // Movement
      p.x += p.speedX;
      p.y += p.speedY;

      // Wrap around
      if (p.x > this.canvas.width) p.x = 0;
      if (p.x < 0) p.x = this.canvas.width;
      if (p.y > this.canvas.height) p.y = 0;
      if (p.y < 0) p.y = this.canvas.height;

      // Mouse interaction
      if (this.mouse.x != null) {
        let dx = this.mouse.x - p.x;
        let dy = this.mouse.y - p.y;
        let distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < this.mouse.radius) {
          const force = (this.mouse.radius - distance) / this.mouse.radius;
          const directionX = dx / distance;
          const directionY = dy / distance;
          p.x -= directionX * force * 5;
          p.y -= directionY * force * 5;
        }
      }

      // Draw
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      this.ctx.fillStyle = p.color;
      this.ctx.globalAlpha = 0.3;
      this.ctx.fill();
    });

    // Connect particles
    this.connect();
    
    requestAnimationFrame(() => this.animate());
  }

  connect() {
    for (let a = 0; a < this.particles.length; a++) {
      for (let b = a; b < this.particles.length; b++) {
        let dx = this.particles[a].x - this.particles[b].x;
        let dy = this.particles[a].y - this.particles[b].y;
        let distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 150) {
          let opacity = 1 - (distance / 150);
          this.ctx.strokeStyle = `rgba(225, 48, 108, ${opacity * 0.1})`;
          this.ctx.lineWidth = 1;
          this.ctx.beginPath();
          this.ctx.moveTo(this.particles[a].x, this.particles[a].y);
          this.ctx.lineTo(this.particles[b].x, this.particles[b].y);
          this.ctx.stroke();
        }
      }
    }
  }
}

// Initialize components when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  // Background
  new InteractiveBackground();

  // Sticky Nav Logic
  const nav = document.querySelector('.glass-nav');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      nav.style.background = 'rgba(255, 255, 255, 0.98)';
      nav.style.boxShadow = '0 10px 30px rgba(212, 20, 90, 0.1)';
    } else {
      nav.style.background = 'white';
      nav.style.boxShadow = '0 4px 20px rgba(0,0,0,0.05)';
    }
  });

  // Mobile Menu (Floating FAB trigger)
  const mobileTrigger = document.querySelector('#mobile-menu-trigger');
  const navLinks = document.querySelector('.nav-links');
  
  if (mobileTrigger) {
    mobileTrigger.addEventListener('click', () => {
      navLinks.classList.toggle('mobile-open');
      const icon = mobileTrigger.querySelector('i');
      if (navLinks.classList.contains('mobile-open')) {
        icon.className = 'ph ph-x';
      } else {
        icon.className = 'ph ph-list';
      }
    });

    // Close menu when clicking a link
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('mobile-open');
        mobileTrigger.querySelector('i').className = 'ph ph-list';
      });
    });
  }

  // 5. Contact Form Submission
const appointmentForm = document.getElementById('appointment-form');
if (appointmentForm) {
  appointmentForm.addEventListener('submit', (e) => {
    e.preventDefault();
    alert('¡Gracias! Tu solicitud ha sido enviada. Nos contactaremos contigo pronto por WhatsApp.');
    appointmentForm.reset();
  });
}

// 6. Interactive Map (Leaflet)
function initMap() {
  const mapElement = document.getElementById('map');
  if (!mapElement) return;

  // Clinic Coordinates: 8.8731901, -79.7893575
  const coords = [8.8731901, -79.7893575];
  
  // Initialize Map
  const map = L.map('map', {
    center: coords,
    zoom: 16,
    scrollWheelZoom: false // Better UX
  });

  // Add Premium Styled Tiles (Using CartoDB Voyager for a cleaner look)
  L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
    subdomains: 'abcd',
    maxZoom: 20
  }).addTo(map);

  // Custom Logo Marker
  const customIcon = L.divIcon({
    className: 'custom-marker-wrapper',
    html: '<div class="custom-marker"></div>',
    iconSize: [60, 60],
    iconAnchor: [30, 70]
  });

  L.marker(coords, { icon: customIcon })
    .addTo(map)
    .bindPopup('<b>Clínica Princess</b><br>La Chorrera, Panamá.<br><a href="https://wa.me/50765027327" target="_blank">Agendar Cita</a>')
    .openPopup();
}

// Check for Leaflet and init
if (typeof L !== 'undefined') {
  initMap();
} else {
  // If L is not yet available, wait for window load
  window.addEventListener('load', () => {
    if (typeof L !== 'undefined') initMap();
  });
}

  // Form Submission
  const form = document.getElementById('appointment-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = form.querySelector('button');
      const originalText = btn.innerHTML;
      
      btn.innerHTML = 'Enviando... <i class="ph ph-circle-notch animate-spin"></i>';
      btn.disabled = true;

      // Simulate API call
      setTimeout(() => {
        alert('¡Gracias! Tu solicitud ha sido enviada. Nos pondremos en contacto pronto.');
        form.reset();
        btn.innerHTML = originalText;
        btn.disabled = false;
      }, 1500);
    });
  }
});
