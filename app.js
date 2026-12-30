/* ==========================================================================
   APP INITIALIZATION & DYNAMIC STATES
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initMobileMenu();
    initCursorGlow();
    initCanvasParticles();
    initInteractiveCard();
    initScrollAnimations();
    initStatsCounter();
    initProjectsFilter();
    initContactForm();
    initScrollToTop();
});

/* ==========================================================================
   THEME MANAGER
   ========================================================================== */
function initTheme() {
    const themeToggle = document.getElementById('theme-toggle');
    const icon = themeToggle.querySelector('i');
    
    // Check local storage or system preference
    const savedTheme = localStorage.getItem('theme') || 'dark';
    if (savedTheme === 'light') {
        document.body.classList.add('light-theme');
        icon.className = 'fa-solid fa-sun';
    } else {
        document.body.classList.remove('light-theme');
        icon.className = 'fa-solid fa-moon';
    }
    
    themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('light-theme');
        const isLight = document.body.classList.contains('light-theme');
        localStorage.setItem('theme', isLight ? 'light' : 'dark');
        
        // Toggle Icon
        icon.className = isLight ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
        
        // Trigger a custom event for canvas to adapt colors
        window.dispatchEvent(new CustomEvent('themechanged', { detail: { isLight } }));
    });
}

/* ==========================================================================
   MOBILE MENU TOGGLER
   ========================================================================== */
function initMobileMenu() {
    const menuBtn = document.getElementById('mobile-menu-btn');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');
    
    menuBtn.addEventListener('click', () => {
        menuBtn.classList.toggle('active');
        navMenu.classList.toggle('active');
    });
    
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            menuBtn.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });
}

/* ==========================================================================
   CURSOR GLOW EFFECT
   ========================================================================== */
function initCursorGlow() {
    const glow = document.getElementById('cursor-glow');
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let currentX = mouseX;
    let currentY = mouseY;
    
    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });
    
    // Smooth lerp animation loop
    function updateGlow() {
        const dx = mouseX - currentX;
        const dy = mouseY - currentY;
        currentX += dx * 0.1;
        currentY += dy * 0.1;
        
        glow.style.left = `${currentX}px`;
        glow.style.top = `${currentY}px`;
        
        requestAnimationFrame(updateGlow);
    }
    updateGlow();
}

/* ==========================================================================
   DYNAMIC CANVAS PARTICLES (CONSTELLATION NET)
   ========================================================================== */
function initCanvasParticles() {
    const canvas = document.getElementById('ambient-canvas');
    const ctx = canvas.getContext('2d');
    
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;
    
    let particles = [];
    let mouse = { x: null, y: null, radius: 180 };
    let themeDark = !document.body.classList.contains('light-theme');
    
    // Adapt colors on theme change
    window.addEventListener('themechanged', (e) => {
        themeDark = !e.detail.isLight;
    });
    
    window.addEventListener('resize', () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
        initParticlesArray();
    });
    
    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });
    
    window.addEventListener('mouseleave', () => {
        mouse.x = null;
        mouse.y = null;
    });
    
    class Particle {
        constructor() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.vx = (Math.random() - 0.5) * 0.6;
            this.vy = (Math.random() - 0.5) * 0.6;
            this.size = Math.random() * 2 + 1;
            // Shifting Hue
            this.hue = Math.random() * 80 + 240; // Ranges through blues and purples
            this.brightness = Math.random() * 20 + 60;
        }
        
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            const alpha = themeDark ? 0.35 : 0.2;
            ctx.fillStyle = `hsla(${this.hue}, 80%, ${this.brightness}%, ${alpha})`;
            ctx.fill();
        }
        
        update() {
            // Drift
            this.x += this.vx;
            this.y += this.vy;
            
            // Hue Cycle
            this.hue += 0.05;
            if (this.hue > 360) this.hue = 240;
            
            // Boundary bounce
            if (this.x < 0 || this.x > width) this.vx *= -1;
            if (this.y < 0 || this.y > height) this.vy *= -1;
            
            // Mouse Interaction (Push away slightly)
            if (mouse.x !== null && mouse.y !== null) {
                const dx = this.x - mouse.x;
                const dy = this.y - mouse.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < mouse.radius) {
                    const force = (mouse.radius - dist) / mouse.radius;
                    const forceX = (dx / dist) * force * 1.5;
                    const forceY = (dy / dist) * force * 1.5;
                    this.x += forceX;
                    this.y += forceY;
                }
            }
        }
    }
    
    function initParticlesArray() {
        particles = [];
        const numParticles = Math.min(Math.floor((width * height) / 11000), 120);
        for (let i = 0; i < numParticles; i++) {
            particles.push(new Particle());
        }
    }
    
    function drawConnections() {
        const maxDist = 120;
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const p1 = particles[i];
                const p2 = particles[j];
                const dx = p1.x - p2.x;
                const dy = p1.y - p2.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                
                if (dist < maxDist) {
                    const alpha = (1 - (dist / maxDist)) * (themeDark ? 0.08 : 0.05);
                    ctx.beginPath();
                    ctx.moveTo(p1.x, p1.y);
                    ctx.lineTo(p2.x, p2.y);
                    ctx.strokeStyle = `hsla(${(p1.hue + p2.hue)/2}, 70%, 65%, ${alpha})`;
                    ctx.lineWidth = 0.8;
                    ctx.stroke();
                }
            }
        }
    }
    
    function loop() {
        ctx.clearRect(0, 0, width, height);
        
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        
        drawConnections();
        requestAnimationFrame(loop);
    }
    
    initParticlesArray();
    loop();
}

/* ==========================================================================
   3D HERO CARD PARALLAX & GLOW SHINE
   ========================================================================== */
function initInteractiveCard() {
    const card = document.getElementById('hero-card');
    const hero = document.getElementById('hero');
    
    if (!card || !hero) return;
    
    hero.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        
        // Calculate coordinate relative to card
        const glowX = e.clientX - rect.left;
        const glowY = e.clientY - rect.top;
        
        // Spotlight positions
        card.style.setProperty('--x', `${glowX}px`);
        card.style.setProperty('--y', `${glowY}px`);
        
        // Holographic sheen percentage
        const px = (glowX / rect.width) * 100;
        card.style.setProperty('--shine-p-1', `${px - 25}%`);
        card.style.setProperty('--shine-p-2', `${px}%`);
        card.style.setProperty('--shine-p-3', `${px + 25}%`);
    });
}

/* ==========================================================================
   SCROLL INTERSECTION ANIMATIONS
   ========================================================================== */
function initScrollAnimations() {
    // Add active animation class to sections when in view
    const sections = document.querySelectorAll('.section');
    const timelineItems = document.querySelectorAll('.timeline-item');
    const skillsSection = document.querySelector('.skills-section');
    
    const viewObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, { threshold: 0.15 });
    
    sections.forEach(section => viewObserver.observe(section));
    timelineItems.forEach(item => viewObserver.observe(item));
    if (skillsSection) viewObserver.observe(skillsSection);
}

/* ==========================================================================
   STATS COUNTER ANIMATION
   ========================================================================== */
function initStatsCounter() {
    const statsSection = document.querySelector('.about-section');
    const numbers = document.querySelectorAll('.stat-num');
    let triggered = false;
    
    if (!statsSection || numbers.length === 0) return;
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !triggered) {
                animateNumbers();
                triggered = true;
            }
        });
    }, { threshold: 0.3 });
    
    observer.observe(statsSection);
    
    function animateNumbers() {
        numbers.forEach(num => {
            const target = +num.getAttribute('data-val');
            let count = 0;
            const speed = target / 50; // Speed scaling
            
            function updateCount() {
                count += speed;
                if (count < target) {
                    num.innerText = Math.floor(count);
                    requestAnimationFrame(updateCount);
                } else {
                    num.innerText = target;
                }
            }
            updateCount();
        });
    }
}

/* ==========================================================================
   PORTFOLIO CATEGORY FILTERS
   ========================================================================== */
function initProjectsFilter() {
    const filters = document.querySelectorAll('.filter-btn');
    const cards = document.querySelectorAll('.project-card');
    
    filters.forEach(btn => {
        btn.addEventListener('click', () => {
            // Manage Active button state
            filters.forEach(f => f.classList.remove('active'));
            btn.classList.add('active');
            
            const filterValue = btn.getAttribute('data-filter');
            
            cards.forEach(card => {
                const categories = card.getAttribute('data-category').split(' ');
                
                if (filterValue === 'all' || categories.includes(filterValue)) {
                    card.classList.remove('hidden');
                } else {
                    card.classList.add('hidden');
                }
            });
        });
    });
}

/* ==========================================================================
   FORM CONTROLLER & VALIDATIONS
   ========================================================================== */
function initContactForm() {
    const form = document.getElementById('contact-form');
    const status = document.getElementById('form-status');
    const submitBtn = form.querySelector('.btn-submit');
    const submitText = submitBtn.querySelector('span');
    const submitIcon = submitBtn.querySelector('i');
    
    if (!form) return;
    
    // Input fields blur validations
    const inputs = form.querySelectorAll('input[required], textarea[required]');
    inputs.forEach(input => {
        input.addEventListener('blur', () => validateField(input));
        input.addEventListener('input', () => {
            // Remove error styles as user types
            if (input.value.trim() !== '') {
                input.parentElement.classList.remove('invalid');
            }
        });
    });
    
    function validateField(input) {
        let isValid = true;
        const value = input.value.trim();
        
        if (value === '') {
            isValid = false;
        } else if (input.type === 'email') {
            // Simple email validation regex
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            isValid = emailRegex.test(value);
        }
        
        if (!isValid) {
            input.parentElement.classList.add('invalid');
        } else {
            input.parentElement.classList.remove('invalid');
        }
        
        return isValid;
    }
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        let isFormValid = true;
        inputs.forEach(input => {
            if (!validateField(input)) {
                isFormValid = false;
            }
        });
        
        if (!isFormValid) {
            status.className = 'form-status error';
            status.innerText = 'Please correct the fields before submitting.';
            return;
        }
        
        // Visual Submit State
        submitBtn.disabled = true;
        submitText.innerText = 'Sending Message...';
        submitIcon.className = 'fa-solid fa-spinner fa-spin';
        status.style.opacity = 0;
        
        const formData = new FormData(form);
        const object = Object.fromEntries(formData);
        const json = JSON.stringify(object);

        fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: json
        })
        .then(async (response) => {
            let resJson = await response.json();
            if (response.status === 200) {
                status.className = 'form-status success';
                status.innerText = 'Your message has been sent successfully!';
                form.reset();
            } else {
                status.className = 'form-status error';
                status.innerText = resJson.message || 'Something went wrong. Please try again.';
            }
        })
        .catch(error => {
            console.error(error);
            status.className = 'form-status error';
            status.innerText = 'Network error. Please check your connection and try again.';
        })
        .finally(() => {
            submitBtn.disabled = false;
            submitText.innerText = 'Send Message';
            submitIcon.className = 'fa-solid fa-paper-plane';
            status.style.opacity = 1;
            
            // Remove status after 5 seconds
            setTimeout(() => {
                status.style.opacity = 0;
            }, 5000);
        });
    });
}

/* ==========================================================================
   SCROLL TO TOP BUTTON
   ========================================================================== */
function initScrollToTop() {
    const textBtn = document.getElementById('scroll-to-top');
    const floatBtn = document.getElementById('floating-back-to-top');
    
    const scrollToTopAction = () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };
    
    if (textBtn) {
        textBtn.addEventListener('click', scrollToTopAction);
    }
    
    if (floatBtn) {
        floatBtn.addEventListener('click', scrollToTopAction);
        
        // Show/hide floating button on scroll
        window.addEventListener('scroll', () => {
            if (window.scrollY > 500) {
                floatBtn.classList.add('visible');
            } else {
                floatBtn.classList.remove('visible');
            }
        });
    }
}
