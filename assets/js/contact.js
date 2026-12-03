//COMMENT: §§§ SECTION 1: OPTIONAL NORTH AMERICAN PHONE FIELD §§§
//COMMENT: [KEEP FORMATTING LOCAL TO THE FIELD AND PRESERVE DIGIT-BASED CARET POSITION]
const contact_form = document.querySelector("[data-contact-form]");
const contact_section = document.querySelector(".contact-form-section");
const contact_intro = document.querySelector(".contact-intro");
const contact_error = document.querySelector("[data-contact-error]");
const contact_confirmation = document.querySelector("[data-contact-confirmation]");
const contact_phone = contact_form?.elements.phone;
const contact_consent = contact_form?.elements.consent;
const consent_error = document.getElementById("consent-error");

function phone_digits(value) {
    const digits = value.replace(/\D/g, "");
    return digits.length > 10 && digits.startsWith("1") ? digits.slice(1) : digits;
}

function format_phone(digits) {
    if (digits.length <= 3) return digits.length ? `(${digits}` : "";
    if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}

contact_phone?.addEventListener("beforeinput", (event) => {
    const { selectionStart: start, selectionEnd: end, value } = contact_phone;
    if (start !== end) return;
    const backward = event.inputType === "deleteContentBackward";
    const forward = event.inputType === "deleteContentForward";
    if (!backward && !forward) return;
    const adjacent = backward ? value[start - 1] : value[start];
    if (!adjacent || /\d/.test(adjacent)) return;
    let position = backward ? start - 1 : start;
    while (position >= 0 && position < value.length && !/\d/.test(value[position])) position += backward ? -1 : 1;
    if (position < 0 || position >= value.length) return;
    event.preventDefault();
    contact_phone.setRangeText("", position, position + 1, "start");
    contact_phone.dispatchEvent(new Event("input", { bubbles: true }));
});

contact_phone?.addEventListener("input", () => {
    const value = contact_phone.value;
    const end = contact_phone.selectionStart ?? value.length;
    const digits = phone_digits(value);
    const removed_prefix = value.replace(/\D/g, "").length - digits.length;
    const preceding = Math.max(0, value.slice(0, end).replace(/\D/g, "").length - removed_prefix);
    const formatted = format_phone(digits);
    contact_phone.value = formatted;
    let caret = 0;
    let count = 0;
    while (caret < formatted.length && count < preceding) {
        if (/\d/.test(formatted[caret])) count += 1;
        caret += 1;
    }
    contact_phone.setSelectionRange(caret, caret);
    contact_phone.setCustomValidity(digits.length && digits.length !== 10 ? "Enter a complete 10-digit phone number, or leave this field blank." : "");
});

//COMMENT: §§§ SECTION 2: INQUIRY CONSENT AND VALIDATION §§§
//COMMENT: [REQUIRE AN AFFIRMATIVE CHOICE; PRESERVE ENTERED INFORMATION WHEN VALIDATION FAILS]
function validate_consent() {
    const accepted = contact_consent.checked;
    contact_consent.setCustomValidity(accepted ? "" : "Please confirm your consent before sending your inquiry.");
    contact_consent.setAttribute("aria-invalid", String(!accepted));
    consent_error.textContent = accepted ? "" : "Please confirm your consent before sending your inquiry.";
    return accepted;
}
contact_consent?.addEventListener("change", validate_consent);

//COMMENT: §§§ SECTION 3: STATIC PROTOTYPE CONTACT EXPERIENCE §§§
//COMMENT: [THE VALIDATED DEMONSTRATION SHOWS THE APPROVED CONFIRMATION STATE; NO INQUIRY IS TRANSMITTED]
contact_form?.addEventListener("submit", (event) => {
    event.preventDefault();
    validate_consent();
    if (!contact_form.checkValidity()) {
        contact_error.textContent = "Please review the highlighted field before sending your inquiry.";
        contact_form.reportValidity();
        return;
    }
    contact_error.textContent = "";
    contact_section.hidden = true;
    if (contact_intro) contact_intro.hidden = true;
    document.body.classList.add("contact-page--confirmed");
    contact_confirmation.hidden = false;
    window.scrollTo(0, 0);
    contact_confirmation.focus();
});
