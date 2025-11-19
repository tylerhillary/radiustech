const navToggle = document.querySelector('.nav-toggle');
const navPanel = document.querySelector('#nav-menu');
const siteHeader = document.querySelector('.site-header');

navToggle?.addEventListener('click', () => {
    const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!isExpanded));
    navToggle.classList.toggle('is-active');
    navPanel.classList.toggle('open');
});

navPanel?.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
        navPanel.classList.remove('open');
        navToggle?.classList.remove('is-active');
        navToggle?.setAttribute('aria-expanded', 'false');
    });
});

const scrollButtons = document.querySelectorAll('[data-scroll]');
scrollButtons.forEach(button => {
    button.addEventListener('click', () => {
        const target = document.querySelector(button.dataset.scroll);
        target?.scrollIntoView({ behavior: 'smooth' });
    });
});

const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
        }
    });
}, {
    threshold: 0.15,
    rootMargin: '0px 0px -40px 0px'
});

document.querySelectorAll('[data-reveal]').forEach(el => observer.observe(el));

const statCounters = document.querySelectorAll('[data-counter]');
const counterObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            animateCounter(entry.target, Number(entry.target.dataset.counter));
            counterObserver.unobserve(entry.target);
        }
    });
}, { threshold: 1 });

statCounters.forEach(counter => counterObserver.observe(counter));

function animateCounter(element, target) {
    const duration = 1500;
    const start = performance.now();
    const isPercent = element.textContent.includes('%');

    const step = now => {
        const progress = Math.min((now - start) / duration, 1);
        const current = Math.floor(progress * target);
        element.textContent = isPercent ? `${current}%` : current.toLocaleString();
        if (progress < 1) requestAnimationFrame(step);
    };

    requestAnimationFrame(step);
}

// Hero CTA glow follows cursor
const glowButton = document.querySelector('.hero-ctas .btn');
if (glowButton) {
    glowButton.addEventListener('pointermove', event => {
        const rect = glowButton.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        glowButton.style.setProperty('--glow-x', `${x}px`);
        glowButton.style.setProperty('--glow-y', `${y}px`);
    });
    glowButton.addEventListener('pointerleave', () => {
        glowButton.style.removeProperty('--glow-x');
        glowButton.style.removeProperty('--glow-y');
    });
}

// Parallax effect for hero screens
const heroVisual = document.querySelector('.hero-visual');
if (heroVisual) {
    window.addEventListener('scroll', () => {
        const offset = window.scrollY * 0.1;
        heroVisual.style.transform = `translateY(${offset}px)`;
    });
}

window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
        siteHeader?.classList.add('shrink');
    } else {
        siteHeader?.classList.remove('shrink');
    }
});

const heroScreens = document.querySelector('.hero-screens');
window.addEventListener('scroll', () => {
    const offset = window.scrollY * 0.05;
    heroScreens.style.transform = `translateY(${offset}px)`;
});

const serviceCards = document.querySelectorAll('.service-card');
serviceCards.forEach(card => {
    card.addEventListener('mouseenter', () => card.classList.add('is-hovered'));
    card.addEventListener('mouseleave', () => card.classList.remove('is-hovered'));
    card.addEventListener('focusin', () => card.classList.add('is-hovered'));
    card.addEventListener('focusout', () => card.classList.remove('is-hovered'));
});

const contactForm = document.querySelector('.contact-form');
const formStatus = document.querySelector('.form-status');

contactForm?.addEventListener('submit', async event => {
    event.preventDefault();
    formStatus.textContent = 'Submitting…';
    formStatus.classList.remove('success', 'error');

    const formData = new FormData(contactForm);

    try {
        const response = await fetch(contactForm.action, {
            method: 'POST',
            body: formData,
            headers: {
                Accept: 'application/json'
            }
        });

        if (response.ok) {
            formStatus.textContent = 'Successfully submitted! 💫';
            formStatus.classList.add('success');
            contactForm.reset();
        } else {
            throw new Error('Network response was not ok');
        }
    } catch (error) {
        formStatus.textContent = 'Error in submission. Please try again.';
        formStatus.classList.add('error');
    }
});

document.getElementById('year').textContent = new Date().getFullYear();
