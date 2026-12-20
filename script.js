const modal = document.getElementById('contact-modal');
const openModalButtons = document.querySelectorAll('[data-open-modal]');
const closeModalButtons = document.querySelectorAll('[data-close-modal]');
const contactForm = document.getElementById('contact-form');
const formMessage = document.getElementById('form-message');
const submitButton = contactForm ? contactForm.querySelector('button[type="submit"]') : null;

const EMAILJS_SERVICE_ID = 'service_1bumqro';
const EMAILJS_AUTOREPLY_TEMPLATE_ID = 'template_zzf4xi4';
const EMAILJS_PUBLIC_KEY = 'n22gaOaaIt9tPnUYy';
const EMAILJS_OWNER_TEMPLATE_ID = 'template_87qgzrx';
const OWNER_EMAIL = 'kseniaoderova1102@gmail.com';

let previousActiveElement = null;

function openModal() {
    if (!modal) return;
    previousActiveElement = document.activeElement;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    const firstInput = modal.querySelector('input:not([type="hidden"])');
    if (firstInput) firstInput.focus();
}

function closeModal() {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    if (previousActiveElement) previousActiveElement.focus();
}

openModalButtons.forEach((button) => button.addEventListener('click', openModal));
closeModalButtons.forEach((button) => button.addEventListener('click', closeModal));

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && modal && modal.classList.contains('is-open')) closeModal();
});

if (contactForm) {
    contactForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (!contactForm.reportValidity()) return;

        if (!window.emailjs) {
            formMessage.textContent = 'Не удалось загрузить сервис отправки. Обновите страницу и попробуйте ещё раз.';
            return;
        }
        const originalButtonText = submitButton.textContent;
        submitButton.disabled = true;
        submitButton.textContent = 'Отправляем...';
        formMessage.textContent = '';

        const templateParams = {
            from_name: contactForm.elements.from_name.value,
            reply_to: contactForm.elements.reply_to.value,
            message: contactForm.elements.message.value,
            to_email: OWNER_EMAIL
        };

        try {
            await emailjs.send(
                EMAILJS_SERVICE_ID,
                EMAILJS_OWNER_TEMPLATE_ID,
                templateParams,
                { publicKey: EMAILJS_PUBLIC_KEY }
            );

            await emailjs.send(
                EMAILJS_SERVICE_ID,
                EMAILJS_AUTOREPLY_TEMPLATE_ID,
                templateParams,
                { publicKey: EMAILJS_PUBLIC_KEY }
            );

            formMessage.textContent = 'Заявка отправлена! На вашу почту также отправлено подтверждение.';
            contactForm.reset();
        } catch (error) {
            console.error('EmailJS error:', error);
            formMessage.textContent = 'Не удалось отправить заявку. Проверь настройки шаблонов EmailJS и попробуйте ещё раз.';
        } finally {
            submitButton.disabled = false;
            submitButton.textContent = originalButtonText;
        }
    });
}
