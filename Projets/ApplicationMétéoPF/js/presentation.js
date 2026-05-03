// App Météo - Présentation - Scripts simplifiés

document.addEventListener('DOMContentLoaded', () => {
    initSyntaxHighlighting();
    initNavbar();
    initSmoothScroll();
    initMobileMenu();
    initRevealAnimations();
    initLiveWeather();
});

function initSyntaxHighlighting() {
    if (typeof hljs !== 'undefined') {
        hljs.highlightAll();
    }
}

function initNavbar() {
    const nav = document.getElementById('mainNav');
    if (!nav) return;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            nav.classList.add('scrolled');
        } else {
            nav.classList.remove('scrolled');
        }
    });
}

function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href === '#') return;
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });
}

function initMobileMenu() {
    const btn = document.getElementById('mobileMenuBtn');
    const nav = document.getElementById('mainNav');
    if (!btn || !nav) return;

    btn.addEventListener('click', () => {
        nav.classList.toggle('menu-open');
    });

    nav.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            nav.classList.remove('menu-open');
        });
    });
}

const WEATHER_API = 'http://localhost:3000';

function getWeatherIconClass(code) {
    if (!code) return 'fa-cloud';
    const c = parseInt(code, 10);
    if (c === 1000) return 'fa-sun';
    if (c >= 1003 && c <= 1009) return 'fa-cloud';
    if (c >= 1063 && c <= 1276) return 'fa-cloud-rain';
    if (c >= 1282) return 'fa-cloud-bolt';
    if (c >= 1135 && c <= 1147) return 'fa-fog';
    return 'fa-cloud-sun';
}

function initLiveWeather() {
    if (!('geolocation' in navigator)) {
        updateWeatherFallback();
        return;
    }

    navigator.geolocation.getCurrentPosition(
        (pos) => {
            const { latitude, longitude } = pos.coords;
            fetchWeather(latitude, longitude);
        },
        () => updateWeatherFallback()
    );
}

function fetchWeather(lat, lon) {
    Promise.all([
        fetch(`${WEATHER_API}/weather/${lat}/${lon}`).then(r => r.json()),
        fetch(`${WEATHER_API}/weather/forecast/${lat}/${lon}`).then(r => r.json()),
    ]).then(([current, forecast]) => {
        if (current.error) {
            updateWeatherFallback();
            return;
        }
        updateWeatherUI(current, forecast);
    }).catch(() => updateWeatherFallback());
}

function updateWeatherUI(current, forecast) {
    const loc = current.location;
    document.getElementById('weatherLocation').textContent = `${loc?.name || 'Inconnu'}, ${loc?.country || ''}`;
    document.getElementById('weatherTemp').textContent = Math.round(current.current?.temp_c ?? 0);
    document.getElementById('weatherCondition').textContent = current.current?.condition?.text || '--';

    const hum = current.current?.humidity ?? 0;
    document.getElementById('weatherHum').textContent = `Hum: ${hum}%`;

    let highLow = 'H: --° L: --°';
    if (forecast?.forecast?.forecastday?.[0]) {
        const day = forecast.forecast.forecastday[0].day;
        highLow = `H: ${Math.round(day.maxtemp_c ?? 0)}° L: ${Math.round(day.mintemp_c ?? 0)}°`;
    }
    document.getElementById('weatherHighLow').textContent = highLow;

    const iconEl = document.getElementById('weatherIcon');
    if (iconEl) {
        const iconClass = getWeatherIconClass(current.current?.condition?.code);
        iconEl.innerHTML = `<i class="fas ${iconClass}"></i>`;
    }

    const hours = forecast?.forecast?.forecastday?.[0]?.hour;
    const forecastEl = document.getElementById('weatherForecast');
    if (forecastEl && hours && hours.length >= 4) {
        const now = new Date().getHours();
        const cards = forecastEl.querySelectorAll('.forecast-hour');
        [0, 1, 2, 3].forEach((i, idx) => {
            const hourIdx = Math.min(now + i, 23);
            const h = hours[hourIdx] || hours[i * 6];
            const time = h ? new Date(h.time).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '--:--';
            const temp = h ? Math.round(h.temp_c) : '--';
            const code = h?.condition?.code;
            cards[idx].innerHTML = `<span>${time}</span><i class="fas ${getWeatherIconClass(code)}"></i><span>${temp}°</span>`;
            cards[idx].classList.toggle('active', i === 0);
        });
    }
}

function updateWeatherFallback() {
    const loc = document.getElementById('weatherLocation');
    const cond = document.getElementById('weatherCondition');
    if (loc) loc.textContent = 'Paris, FR';
    if (cond) cond.textContent = 'Météo : lancez npm start et ouvrez localhost:3000/presentation.html';
}

function initRevealAnimations() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    gsap.registerPlugin(ScrollTrigger);

    gsap.from('.hero-badges', { y: 20, opacity: 0, duration: 0.6, delay: 0.2 });
    gsap.from('.hero-title', { y: 30, opacity: 0, duration: 0.7, delay: 0.3 });
    gsap.from('.hero-desc', { y: 20, opacity: 0, duration: 0.6, delay: 0.5 });
    gsap.from('.hero-cta', { y: 20, opacity: 0, duration: 0.6, delay: 0.6 });
    gsap.from('.phone-frame', { 
        x: 40, 
        opacity: 0, 
        duration: 1, 
        delay: 0.4,
        ease: 'power3.out'
    });

    gsap.utils.toArray('.section').forEach((section, i) => {
        if (i === 0) return;
        const targets = section.querySelectorAll('.section-content, .section-code, .cta-inner, .interface-preview');
        if (!targets.length) return;
        gsap.from(targets, {
            y: 50,
            opacity: 0,
            duration: 0.8,
            stagger: 0.2,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: section,
                start: 'top 82%',
                toggleActions: 'play none none none',
            },
        });
    });
}
