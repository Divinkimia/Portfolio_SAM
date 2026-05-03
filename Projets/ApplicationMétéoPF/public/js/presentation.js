document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize highlight.js safely
    try {
        if (typeof hljs !== 'undefined') hljs.highlightAll();
    } catch (e) {
        console.error("Highlight JS Error:", e);
    }

    // 2. Setup GSAP and ScrollTrigger
    gsap.registerPlugin(ScrollTrigger);

    // Initial Hero Animation
    const tlHero = gsap.timeline();
    tlHero.fromTo('.hero-content-entrance',
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.2, ease: 'power3.out', delay: 0.2 }
    )
        .fromTo('.hero-mockup-entrance',
            { y: 40, scale: 0.9, opacity: 0 },
            { y: 0, scale: 1, opacity: 1, duration: 1.2, ease: 'power3.out' },
            "-=0.8"
        );

    // 3. Scroll Progress Bar
    const scrollProgress = document.getElementById('scrollProgress');
    window.addEventListener('scroll', () => {
        const totalScroll = document.documentElement.scrollTop;
        const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scroll = `${totalScroll / windowHeight * 100}%`;
        scrollProgress.style.width = scroll;

        // Navbar styling on scroll
        const navbar = document.getElementById('navbar');
        if (totalScroll > 50) {
            navbar.classList.add('shadow-md');
            navbar.classList.replace('bg-weather-dark/60', 'bg-weather-dark/90');
        } else {
            navbar.classList.remove('shadow-md');
            navbar.classList.replace('bg-weather-dark/90', 'bg-weather-dark/60');
        }
    });

    // 4. Reveal Elements on scroll
    const reveals = document.querySelectorAll('.reveal');
    reveals.forEach(reveal => {
        ScrollTrigger.create({
            trigger: reveal,
            start: "top 85%",
            toggleClass: "active",
            once: true
        });
    });

    // 5. Scrollytelling Logic (Architecture section)
    const steps = document.querySelectorAll('.scrolly-step');
    const visualPanes = document.querySelectorAll('.visual-pane');

    steps.forEach((step, index) => {
        ScrollTrigger.create({
            trigger: step,
            start: "top center",
            end: "bottom center",
            onEnter: () => activateVisual(index),
            onEnterBack: () => activateVisual(index),
        });
    });

    function activateVisual(index) {
        visualPanes.forEach((pane, i) => {
            if (i === index) {
                pane.classList.remove('opacity-0', 'pointer-events-none');
                pane.classList.add('opacity-100');
            } else {
                pane.classList.add('opacity-0', 'pointer-events-none');
                pane.classList.remove('opacity-100');
            }
        });
    }

    // 6. Rain Effect Generation
    const rainContainer = document.getElementById('rainEffect');
    const dropCount = 40;
    for (let i = 0; i < dropCount; i++) {
        let drop = document.createElement('div');
        drop.classList.add('raindrop');

        let left = Math.random() * 100; // 0 to 100vw
        let animDuration = 0.5 + Math.random() * 0.5; // 0.5s to 1s
        let animDelay = Math.random() * 2; // 0 to 2s
        let height = 20 + Math.random() * 30; // 20px to 50px

        drop.style.left = `${left}%`;
        drop.style.animationDuration = `${animDuration}s`;
        drop.style.animationDelay = `${animDelay}s`;
        drop.style.height = `${height}px`;

        rainContainer.appendChild(drop);
    }

    // 7. Interactive Terminal Demo
    const simulateBtn = document.getElementById('simulateBtn');
    const logContent = document.getElementById('logContent');

    function logToTerminal(message, type = 'info') {
        const p = document.createElement('div');
        const time = new Date().toLocaleTimeString();
        p.innerHTML = `<span class="text-slate-500">[${time}]</span> <span class="${type === 'error' ? 'text-red-400' : type === 'success' ? 'text-green-400' : 'text-slate-300'}">${message}</span>`;
        logContent.appendChild(p);
        logContent.parentElement.scrollTop = logContent.parentElement.scrollHeight;
    }

    if (simulateBtn) {
        simulateBtn.addEventListener('click', () => {
            const lat = document.getElementById('demoLat').value;
            const lng = document.getElementById('demoLng').value;
            const mood = document.getElementById('demoMood').value;

            logToTerminal(`Initiation de POST /api/locations...`);
            logToTerminal(`Payload: { lat: ${lat}, long: ${lng}, mood: "${mood}" }`);

            // Simulate network delay
            simulateBtn.disabled = true;
            simulateBtn.classList.add('opacity-50', 'cursor-not-allowed');
            simulateBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> TRAITEMENT...';

            setTimeout(() => {
                // Simulate SQLite action
                logToTerminal(`=> Connexion à weatherAppapi.db (SQLite)`);
                logToTerminal(`=> INSERT INTO geoloc (latitude, longitude, mood, timestamp)`);

                setTimeout(() => {
                    logToTerminal(`=> Succès ! Ligne insérée.`, 'success');
                    logToTerminal(`Status: 200 OK`, 'success');
                    logToTerminal(`====================`, 'success');

                    // Reset Button
                    simulateBtn.disabled = false;
                    simulateBtn.classList.remove('opacity-50', 'cursor-not-allowed');
                    simulateBtn.innerHTML = '<i class="fas fa-paper-plane"></i> EXECUTE POST /api/locations';
                }, 800);
            }, 600);
        });
    }

    // Mockup 3D tilt effect on mouse move
    const mockup = document.querySelector('.floating-mockup');
    if (mockup) {
        document.addEventListener('mousemove', (e) => {
            const xAxis = (window.innerWidth / 2 - e.pageX) / 50;
            const yAxis = (window.innerHeight / 2 - e.pageY) / 50;
            mockup.style.transform = `perspective(1000px) rotateY(${xAxis}deg) rotateX(${yAxis}deg)`;
        });

        // Reset transform on mouse leave window
        document.addEventListener('mouseleave', () => {
            mockup.style.transform = `perspective(1000px) rotateY(0deg) rotateX(0deg)`;
            mockup.style.transition = `transform 0.5s ease`;
        });

        document.addEventListener('mouseenter', () => {
            mockup.style.transition = `none`;
        });
    }
});
