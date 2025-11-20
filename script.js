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

// Parallax effect for hero screens (disabled on mobile)
const heroVisual = document.querySelector('.hero-visual');
const heroScreens = document.querySelector('.hero-screens');
const heroMotionQuery = window.matchMedia('(max-width: 640px)');

const handleHeroMotion = () => {
    const disableMotion = heroMotionQuery.matches;
    const scrollY = window.scrollY;

    if (heroVisual) {
        if (disableMotion) {
            heroVisual.style.removeProperty('transform');
        } else {
            heroVisual.style.transform = `translateY(${scrollY * 0.1}px)`;
        }
    }

    if (heroScreens) {
        if (disableMotion) {
            heroScreens.style.removeProperty('transform');
        } else {
            heroScreens.style.transform = `translateY(${scrollY * 0.05}px)`;
        }
    }
};

window.addEventListener('scroll', () => {
    handleHeroMotion();
    if (window.scrollY > 40) {
        siteHeader?.classList.add('shrink');
    } else {
        siteHeader?.classList.remove('shrink');
    }
});

if (heroMotionQuery.addEventListener) {
    heroMotionQuery.addEventListener('change', handleHeroMotion);
} else if (heroMotionQuery.addListener) {
    heroMotionQuery.addListener(handleHeroMotion);
}

handleHeroMotion();

const serviceCards = document.querySelectorAll('.service-card');
serviceCards.forEach(card => {
    card.addEventListener('mouseenter', () => card.classList.add('is-hovered'));
    card.addEventListener('mouseleave', () => card.classList.remove('is-hovered'));
    card.addEventListener('focusin', () => card.classList.add('is-hovered'));
    card.addEventListener('focusout', () => card.classList.remove('is-hovered'));
});

const contactForm = document.querySelector('.contact-form');
const formStatus = document.querySelector('.form-status');
const requiredFields = contactForm ? Array.from(contactForm.querySelectorAll('input[required], textarea[required]')) : [];
const fieldMessages = {
    name: 'Please enter your name.',
    company: 'Please enter your company.',
    email: 'Enter a valid email address.',
    message: 'Tell us briefly how we can help.'
};
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const setFieldError = (field, message = '') => {
    const errorId = field.getAttribute('aria-describedby');
    if (!errorId) return;
    const errorElement = document.getElementById(errorId);
    if (!errorElement) return;

    if (message) {
        field.setAttribute('aria-invalid', 'true');
        errorElement.textContent = message;
    } else {
        field.removeAttribute('aria-invalid');
        errorElement.textContent = '';
    }
};

const validateField = field => {
    const value = field.value.trim();
    if (!value) {
        setFieldError(field, fieldMessages[field.name] || 'This field is required.');
        return false;
    }
    if (field.type === 'email' && !emailPattern.test(value)) {
        setFieldError(field, fieldMessages.email);
        return false;
    }
    setFieldError(field);
    return true;
};

requiredFields.forEach(field => {
    field.addEventListener('blur', () => validateField(field));
    field.addEventListener('input', () => {
        if (field.getAttribute('aria-invalid') === 'true') {
            validateField(field);
        }
    });
});

contactForm?.addEventListener('submit', async event => {
    event.preventDefault();
    const isValid = requiredFields.every(field => validateField(field));

    if (!isValid) {
        formStatus.textContent = 'Please fix the highlighted fields.';
        formStatus.classList.remove('success');
        formStatus.classList.add('error');
        const firstInvalid = requiredFields.find(field => field.getAttribute('aria-invalid') === 'true');
        firstInvalid?.focus();
        return;
    }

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
            requiredFields.forEach(field => setFieldError(field));
        } else {
            throw new Error('Network response was not ok');
        }
    } catch (error) {
        formStatus.textContent = 'Error in submission. Please try again.';
        formStatus.classList.add('error');
    }
});

document.getElementById('year').textContent = new Date().getFullYear();
