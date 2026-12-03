//COMMENT: §§§ SHARED M02 / M03 SINGLE-OPEN ACCORDIONS §§§
//COMMENT: [COORDINATE DISCLOSURE MOTION FROM THE CURRENT RENDERED HEIGHT; KEEP THE READING FRAME STATIONARY]
const accordion_groups = document.querySelectorAll('[data-accordion]');
const prefers_reduced_motion = window.matchMedia('(prefers-reduced-motion: reduce)');

function accordion_panel(trigger) {
    return document.getElementById(trigger.getAttribute('aria-controls'));
}

function accordion_state(trigger, expand) {
    const panel = accordion_panel(trigger);
    if (!panel) return;
    const start_height = panel.hidden ? 0 : panel.getBoundingClientRect().height;
    panel.getAnimations().forEach((animation) => animation.cancel());
    trigger.setAttribute('aria-expanded', String(expand));
    panel.toggleAttribute('inert', !expand);

    if (prefers_reduced_motion.matches || typeof panel.animate !== 'function') {
        panel.hidden = !expand;
        return;
    }

    panel.hidden = false;
    const end_height = expand ? panel.scrollHeight : 0;
    if (start_height === end_height) {
        panel.hidden = !expand;
        return;
    }

    const motion = panel.animate(
        [{ height: `${start_height}px` }, { height: `${end_height}px` }],
        { duration: 260, easing: 'cubic-bezier(.22,.61,.36,1)' }
    );
    motion.addEventListener('finish', () => {
        panel.hidden = trigger.getAttribute('aria-expanded') !== 'true';
    }, { once: true });
}

accordion_groups.forEach((group) => {
    const triggers = Array.from(group.querySelectorAll('[data-accordion-trigger]'));
    triggers.forEach((trigger) => {
        trigger.addEventListener('click', () => {
            const opening = trigger.getAttribute('aria-expanded') !== 'true';
            triggers.forEach((other) => {
                if (other !== trigger && other.getAttribute('aria-expanded') === 'true') accordion_state(other, false);
            });
            accordion_state(trigger, opening);
        });
    });
});
