/* ========================================
   NEON PULSE FEST — Script
   ======================================== */

document.addEventListener('DOMContentLoaded', () => {

    // ─────────────────────────────────────────
    // 1. PARTICLE SYSTEM (Canvas)
    // ─────────────────────────────────────────
    const canvas = document.getElementById('heroCanvas');
    const ctx = canvas.getContext('2d');
    let particles = [];
    const PARTICLE_COUNT = 80;
    const CONNECT_DISTANCE = 120;

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    class Particle {
        constructor() {
            this.reset();
        }
        reset() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.vx = (Math.random() - 0.5) * 0.6;
            this.vy = (Math.random() - 0.5) * 0.6;
            this.radius = Math.random() * 2.5 + 0.5;
            const colors = ['#a855f7', '#06b6d4', '#ec4899', '#8b5cf6'];
            this.color = colors[Math.floor(Math.random() * colors.length)];
            this.alpha = Math.random() * 0.5 + 0.2;
        }
        update() {
            this.x += this.vx;
            this.y += this.vy;
            if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
            if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
        }
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.globalAlpha = this.alpha;
            ctx.fill();
            ctx.globalAlpha = 1;
        }
    }

    function initParticles() {
        particles = [];
        for (let i = 0; i < PARTICLE_COUNT; i++) {
            particles.push(new Particle());
        }
    }

    function connectParticles() {
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < CONNECT_DISTANCE) {
                    const alpha = 1 - dist / CONNECT_DISTANCE;
                    ctx.beginPath();
                    ctx.strokeStyle = `rgba(168, 85, 247, ${alpha * 0.15})`;
                    ctx.lineWidth = 0.5;
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.stroke();
                }
            }
        }
    }

    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        connectParticles();
        requestAnimationFrame(animateParticles);
    }

    initParticles();
    animateParticles();

    // ─────────────────────────────────────────
    // 2. COUNTDOWN TIMER
    // ─────────────────────────────────────────
    const festDate = new Date('2026-07-18T16:00:00').getTime();
    const countDays = document.getElementById('countDays');
    const countHours = document.getElementById('countHours');
    const countMins = document.getElementById('countMins');
    const countSecs = document.getElementById('countSecs');

    function updateCountdown() {
        const now = new Date().getTime();
        const diff = festDate - now;

        if (diff <= 0) {
            countDays.textContent = '000';
            countHours.textContent = '00';
            countMins.textContent = '00';
            countSecs.textContent = '00';
            return;
        }

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const secs = Math.floor((diff % (1000 * 60)) / 1000);

        countDays.textContent = String(days).padStart(3, '0');
        countHours.textContent = String(hours).padStart(2, '0');
        countMins.textContent = String(mins).padStart(2, '0');
        countSecs.textContent = String(secs).padStart(2, '0');
    }

    updateCountdown();
    setInterval(updateCountdown, 1000);

    // ─────────────────────────────────────────
    // 3. BEAT COLLECTOR (Gamification)
    // ─────────────────────────────────────────
    let beatCount = 0;
    const MAX_BEATS = 10;
    const beatNumEl = document.getElementById('beatNum');
    const beatProgressEl = document.getElementById('beatProgress');
    const vipLock = document.getElementById('vipLock');
    const vipLockBar = document.getElementById('vipLockBar');
    const ticketVip = document.getElementById('ticketVip');
    let vipUnlocked = false;

    const noteEmojis = ['🎵', '🎶', '🎸', '🥁', '🎤', '🎹'];

    function spawnBeat() {
        if (vipUnlocked) return;

        const beat = document.createElement('div');
        beat.className = 'floating-beat';
        beat.textContent = noteEmojis[Math.floor(Math.random() * noteEmojis.length)];

        // Random position
        const startX = Math.random() * (window.innerWidth - 100) + 50;
        const startY = Math.random() * (window.innerHeight - 300) + 150;
        beat.style.left = startX + 'px';
        beat.style.top = startY + 'px';
        beat.style.opacity = '0';

        document.body.appendChild(beat);

        // Use JS-based animation for reliable click detection
        let elapsed = 0;
        const lifetime = 5000;
        const drift = (Math.random() - 0.5) * 60;
        let animFrame;

        function animateBeat() {
            elapsed += 16;
            const progress = elapsed / lifetime;

            // Fade in/out
            if (progress < 0.15) {
                beat.style.opacity = String(progress / 0.15);
            } else if (progress > 0.8) {
                beat.style.opacity = String(1 - (progress - 0.8) / 0.2);
            } else {
                beat.style.opacity = '1';
            }

            // Gentle float motion
            const floatY = Math.sin(progress * Math.PI * 2) * 20;
            const floatX = Math.sin(progress * Math.PI * 3) * drift * 0.3;
            beat.style.transform = `translate(${floatX}px, ${floatY - progress * 40}px) scale(${1 + Math.sin(progress * Math.PI * 4) * 0.1})`;

            if (progress >= 1) {
                if (beat.parentNode) beat.remove();
                return;
            }
            animFrame = requestAnimationFrame(animateBeat);
        }
        animFrame = requestAnimationFrame(animateBeat);

        beat.addEventListener('click', (e) => {
            e.stopPropagation();
            cancelAnimationFrame(animFrame);
            collectBeat(beat);
        });

        // Safety: remove after lifetime
        setTimeout(() => {
            cancelAnimationFrame(animFrame);
            if (beat.parentNode) beat.remove();
        }, lifetime + 100);
    }

    function collectBeat(el) {
        if (vipUnlocked) return;
        el.classList.add('collected');

        beatCount = Math.min(beatCount + 1, MAX_BEATS);
        beatNumEl.textContent = beatCount;
        const pct = (beatCount / MAX_BEATS) * 100;
        beatProgressEl.style.width = pct + '%';
        vipLockBar.style.width = pct + '%';

        showToast(`🎵 Beat collected! ${beatCount} / ${MAX_BEATS}`);

        setTimeout(() => el.remove(), 400);

        if (beatCount >= MAX_BEATS && !vipUnlocked) {
            unlockVIP();
        }
    }

    function unlockVIP() {
        vipUnlocked = true;
        vipLock.classList.add('unlocked');
        ticketVip.classList.add('unlocked');
        showToast('🎉 VIP UNLOCKED! You are a true music lover!');

        // Confetti burst
        for (let i = 0; i < 30; i++) {
            createConfetti();
        }
    }

    function createConfetti() {
        const conf = document.createElement('div');
        conf.style.cssText = `
            position: fixed;
            width: ${Math.random() * 10 + 5}px;
            height: ${Math.random() * 10 + 5}px;
            background: ${['#a855f7', '#06b6d4', '#ec4899', '#f59e0b', '#10b981'][Math.floor(Math.random() * 5)]};
            left: ${Math.random() * 100}vw;
            top: -10px;
            z-index: 99999;
            border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
            pointer-events: none;
            animation: confettiFall ${Math.random() * 2 + 2}s ease-out forwards;
        `;
        document.body.appendChild(conf);
        setTimeout(() => conf.remove(), 4000);
    }

    // Add confetti fall keyframes dynamically
    const confettiStyle = document.createElement('style');
    confettiStyle.textContent = `
        @keyframes confettiFall {
            0% { transform: translateY(0) rotate(0deg); opacity: 1; }
            100% { transform: translateY(100vh) rotate(${Math.random() * 720}deg); opacity: 0; }
        }
    `;
    document.head.appendChild(confettiStyle);

    // Spawn beats periodically
    setInterval(() => {
        if (!vipUnlocked) spawnBeat();
    }, 3500);

    // First beat appears quickly
    setTimeout(spawnBeat, 2000);

    // ─────────────────────────────────────────
    // 4. HEADER SCROLL EFFECT
    // ─────────────────────────────────────────
    const header = document.getElementById('header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 80) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // ─────────────────────────────────────────
    // 5. MOBILE NAVIGATION
    // ─────────────────────────────────────────
    const burger = document.getElementById('burger');
    const mobileNav = document.getElementById('mobileNav');

    burger.addEventListener('click', () => {
        burger.classList.toggle('active');
        mobileNav.classList.toggle('active');
        document.body.style.overflow = mobileNav.classList.contains('active') ? 'hidden' : '';
    });

    // Close mobile nav on link click
    document.querySelectorAll('.mobile-nav__link, .mobile-nav__cta').forEach(link => {
        link.addEventListener('click', () => {
            burger.classList.remove('active');
            mobileNav.classList.remove('active');
            document.body.style.overflow = '';
        });
    });

    // ─────────────────────────────────────────
    // 6. SCHEDULE TABS
    // ─────────────────────────────────────────
    const tabs = document.querySelectorAll('.schedule__tab');
    const days = document.querySelectorAll('.schedule__day');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const day = tab.dataset.day;

            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            days.forEach(d => {
                d.classList.remove('active');
                if (d.dataset.day === day) {
                    d.classList.add('active');
                }
            });
        });
    });

    // ─────────────────────────────────────────
    // 7. FESTIVAL MAP POPUP
    // ─────────────────────────────────────────
    const mapPopup = document.getElementById('mapPopup');
    const mapPopupTitle = document.getElementById('mapPopupTitle');
    const mapPopupDesc = document.getElementById('mapPopupDesc');
    const mapPopupClose = document.getElementById('mapPopupClose');

    const zoneInfo = {
        'main-stage': {
            title: '🎸 Main Stage',
            desc: 'The heart of NEON PULSE. Capacity: 15,000. Features a 60-meter LED screen wall, concert-grade sound system, and pyrotechnics. All headliner performances happen here.'
        },
        'neon-arena': {
            title: '🎧 Neon Arena',
            desc: 'An indoor arena with immersive 360° LED walls and spatial audio. Perfect for electronic acts. Capacity: 5,000. Climate-controlled for maximum comfort.'
        },
        'pulse-tent': {
            title: '🔊 Pulse Tent',
            desc: 'The underground hub for techno, bass, and experimental music. Runs until dawn on Friday and Saturday. Custom Funktion-One sound system. Capacity: 3,000.'
        },
        'chill-garden': {
            title: '🌿 Chill Garden',
            desc: 'An open-air oasis with ambient music, art installations, yoga sessions, and acoustic performances. Perfect for taking a break and recharging between sets.'
        },
        'food-court': {
            title: '🍔 Food Court',
            desc: '30+ food vendors from around the world. Craft beer bars, artisan coffee, fresh juices, and vegan options. Open throughout the festival with extended late-night service.'
        },
        'vip-lounge': {
            title: '👑 VIP Lounge',
            desc: 'Exclusive area for VIP ticket holders. Private bar, premium catering, comfortable seating, artist meet & greet zone, and dedicated viewing platform for Main Stage.'
        }
    };

    // Use event delegation on the SVG for reliable click handling
    const festivalMap = document.getElementById('festivalMap');
    festivalMap.addEventListener('click', (e) => {
        const zone = e.target.closest('.map__zone');
        if (!zone) return;
        const zoneId = zone.dataset.zone;
        const info = zoneInfo[zoneId];
        if (info) {
            mapPopupTitle.textContent = info.title;
            mapPopupDesc.textContent = info.desc;
            mapPopup.classList.add('active');
        }
    });

    mapPopupClose.addEventListener('click', () => {
        mapPopup.classList.remove('active');
    });

    // Close popup on outside click
    document.addEventListener('click', (e) => {
        if (mapPopup.classList.contains('active') && !mapPopup.contains(e.target) && !e.target.closest('.map__zone')) {
            mapPopup.classList.remove('active');
        }
    });

    // ─────────────────────────────────────────
    // 8. FAQ ACCORDION
    // ─────────────────────────────────────────
    document.querySelectorAll('.faq__question').forEach(q => {
        q.addEventListener('click', () => {
            const item = q.parentElement;
            const wasActive = item.classList.contains('active');

            // Close all
            document.querySelectorAll('.faq__item').forEach(i => i.classList.remove('active'));

            // Open clicked (if wasn't already open)
            if (!wasActive) {
                item.classList.add('active');
            }
        });
    });

    // ─────────────────────────────────────────
    // 9. SCROLL REVEAL (IntersectionObserver)
    // ─────────────────────────────────────────
    const revealElements = document.querySelectorAll('.reveal');
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));

    // ─────────────────────────────────────────
    // 10. 3D CARD TILT EFFECT
    // ─────────────────────────────────────────
    document.querySelectorAll('[data-tilt]').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = ((y - centerY) / centerY) * -8;
            const rotateY = ((x - centerX) / centerX) * 8;

            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
        });
    });

    // ─────────────────────────────────────────
    // 11. SMOOTH SCROLL
    // ─────────────────────────────────────────
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', (e) => {
            const id = link.getAttribute('href');
            if (id === '#') return;
            const target = document.querySelector(id);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    // ─────────────────────────────────────────
    // 12. TOAST NOTIFICATIONS
    // ─────────────────────────────────────────
    const toastEl = document.getElementById('toast');
    let toastTimeout;

    function showToast(message) {
        clearTimeout(toastTimeout);
        toastEl.textContent = message;
        toastEl.classList.add('show');
        toastTimeout = setTimeout(() => {
            toastEl.classList.remove('show');
        }, 2500);
    }

    // ─────────────────────────────────────────
    // 13. NEWSLETTER FORM
    // ─────────────────────────────────────────
    const newsletterForm = document.getElementById('newsletterForm');
    newsletterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        showToast('🎉 Subscribed! You\'ll get early bird offers.');
        newsletterForm.reset();
    });

});
