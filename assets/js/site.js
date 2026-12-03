//COMMENT: §§§ SECTION 1: SHARED MENU CONTROLS §§§
//COMMENT: [KEEP GLOBAL NAVIGATION CONSISTENT ON THE MICROSITE AND OPTIONAL DESTINATIONS]
const menu_elements = Array.from(document.querySelectorAll("[data-menu]"));
const menu_open_buttons = Array.from(document.querySelectorAll("[data-menu-open]"));
let active_menu_element = null;
let active_menu_trigger = null;
let inactive_page_elements = [];

//COMMENT: [IDENTIFY THE CURRENT DESTINATION WITHOUT CONFUSING IT WITH THE HOVER STATE]
function update_menu_location(menu_element) {
    const primary_links = Array.from(menu_element.querySelectorAll('.menu-drawer__links > a'));
    const utility_links = Array.from(menu_element.querySelectorAll('.menu-drawer__utility-links > a'));
    [...primary_links, ...utility_links].forEach((link) => link.removeAttribute('aria-current'));
    let current = null;
    if (document.body.classList.contains('microsite-page')) {
        const header_height = document.querySelector('.site-header').getBoundingClientRect().height;
        const reading_position = header_height + Math.min(120, window.innerHeight * .15);
        primary_links.forEach((link) => {
            const id = new URL(link.href).hash.slice(1);
            const section = id && document.getElementById(id);
            if (section && section.getBoundingClientRect().top <= reading_position) current = link;
        });
    } else if (document.body.classList.contains('advisor-page')) {
        current = primary_links.find((link) => new URL(link.href).hash === '#our-advisors');
    } else if (document.body.classList.contains('contact-page')) {
        current = primary_links.find((link) => link.classList.contains('menu-drawer__action'));
    } else if (document.body.classList.contains('legal-page')) {
        const reading_position = document.querySelector('.site-header').getBoundingClientRect().height + 120;
        const section = document.getElementById('terms').getBoundingClientRect().top <= reading_position ? '#terms' : '#privacy';
        current = utility_links.find((link) => new URL(link.href).hash === section);
    }
    current?.setAttribute('aria-current', 'location');
}

//COMMENT: §§§ SECTION 2: MENU FOCUS AND PAGE STATE §§§
//COMMENT: [ENSURE ONLY THE ACTIVE DRAWER CAN RECEIVE KEYBOARD INPUT]
function focusable_menu_controls(menu_element) {
    return Array.from(menu_element.querySelectorAll('a[href], button:not([disabled])'));
}

//COMMENT: [PRESERVE AN UNINTERRUPTED KEYBOARD READING ORDER WHILE THE DRAWER IS OPEN]
function set_page_inert(menu_element, is_inert) {
    if (is_inert) {
        inactive_page_elements = Array.from(document.body.children).filter((element) => (
            element !== menu_element && element.tagName !== "SCRIPT" && !element.hasAttribute("inert")
        ));
        inactive_page_elements.forEach((element) => element.setAttribute("inert", ""));
        return;
    }
    inactive_page_elements.forEach((element) => element.removeAttribute("inert"));
    inactive_page_elements = [];
}

//COMMENT: [APPLY THE OPEN AND CLOSED STATES AT THE COMPONENT LEVEL]
function set_menu_state(menu_element, is_open, trigger_element = null, restore_focus = true) {
    if (!menu_element) return;
    if (is_open) {
        update_menu_location(menu_element);
        active_menu_element = menu_element;
        active_menu_trigger = trigger_element;
        menu_element.removeAttribute("inert");
        menu_element.setAttribute("aria-hidden", "false");
        trigger_element?.setAttribute("aria-expanded", "true");
        document.body.classList.add("has-open-menu");
        set_page_inert(menu_element, true);
        focusable_menu_controls(menu_element)[0]?.focus();
        return;
    }
    menu_element.setAttribute("aria-hidden", "true");
    menu_element.setAttribute("inert", "");
    active_menu_trigger?.setAttribute("aria-expanded", "false");
    document.body.classList.remove("has-open-menu");
    set_page_inert(menu_element, false);
    if (restore_focus) active_menu_trigger?.focus();
    active_menu_element = null;
    active_menu_trigger = null;
}

//COMMENT: §§§ SECTION 3: MENU EVENTS AND IN-PAGE NAVIGATION §§§
//COMMENT: [RETAIN THE EXISTING MENU OPEN, CLOSE, ESCAPE, AND FOCUS LOOP BEHAVIOUR]
menu_open_buttons.forEach((open_button) => {
    open_button.addEventListener("click", () => {
        set_menu_state(document.getElementById(open_button.getAttribute("aria-controls")), true, open_button);
    });
});
menu_elements.forEach((menu_element) => {
    menu_element.querySelectorAll("[data-menu-close]").forEach((control) => {
        control.addEventListener("click", () => set_menu_state(menu_element, false));
    });
    menu_element.querySelectorAll('a[href]').forEach((link) => {
        link.addEventListener("click", () => set_menu_state(menu_element, false, null, false));
    });
});
document.addEventListener("keydown", (event) => {
    if (!active_menu_element) return;
    if (event.key === "Escape") {
        event.preventDefault();
        set_menu_state(active_menu_element, false);
        return;
    }
    if (event.key !== "Tab") return;
    const controls = focusable_menu_controls(active_menu_element);
    if (!controls.length) { event.preventDefault(); return; }
    if (event.shiftKey && document.activeElement === controls[0]) {
        event.preventDefault(); controls[controls.length - 1].focus();
    } else if (!event.shiftKey && document.activeElement === controls[controls.length - 1]) {
        event.preventDefault(); controls[0].focus();
    }
});

//COMMENT: §§§ SECTION 4: DESKTOP CHAPTER FRAME §§§
//COMMENT: [MEASURE THE REAL FOOTER SO THE FINAL CHAPTER CAN ALIGN WITHOUT SCROLL LOCKING]
const microsite_footer = document.querySelector(".microsite-page [data-firm-footer]");
if (microsite_footer) {
    const update_footer_measure = () => {
        document.documentElement.style.setProperty("--firm-footer-height", `${microsite_footer.getBoundingClientRect().height}px`);
    };
    update_footer_measure();
    new ResizeObserver(update_footer_measure).observe(microsite_footer);
}
