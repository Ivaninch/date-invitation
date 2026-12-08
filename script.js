document.addEventListener('DOMContentLoaded', () => {
    // --- Telegram Bot Configuration ---
    const TELEGRAM_BOT_TOKEN = '9026025158:AAEK3PUqbi6iZLAKZ0VfFbWVEiW_t5tfJPU';
    const TELEGRAM_CHAT_ID = '820307875';
    const MIN_TIME = '18:30';

    // --- Screen Elements ---
    const screens = [
        document.getElementById('screen-1'),
        document.getElementById('screen-2'),
        document.getElementById('screen-3'),
        document.getElementById('screen-4'),
        document.getElementById('screen-location'),
        document.getElementById('screen-5')
    ];

    // --- Data Storage ---
    let selectedDate = '';
    let selectedTime = '';
    let selectedFood = '';
    let selectedLocation = '';
    let isMeetingPoint = false;
    let emojiIntervalId = null;

    // --- Date Helpers ---
    function getTodayISO() {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    function formatDateRu(isoDate) {
        const parts = isoDate.split('-');
        if (parts.length !== 3) return isoDate;
        return `${parts[2]}.${parts[1]}.${parts[0]}`;
    }

    // --- Helper function for screen transition ---
    function showScreen(index) {
        screens.forEach((screen, i) => {
            if (!screen) return;

            if (i === index) {
                screen.classList.remove('hidden', 'absolute');
                screen.classList.add('relative');
                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        screen.classList.remove('opacity-0', 'scale-95');
                        screen.classList.add('opacity-100', 'scale-100', 'active');
                    });
                });
            } else {
                screen.classList.remove('opacity-100', 'scale-100', 'active', 'relative');
                screen.classList.add('opacity-0', 'scale-95', 'absolute');
                setTimeout(() => {
                    if (!screen.classList.contains('active')) {
                        screen.classList.add('hidden');
                    }
                }, 300);
            }
        });
    }

    // --- Screen 1 Logic (Dodging Button) ---
    const btnNo = document.getElementById('btn-no');
    const btnYes1 = document.getElementById('btn-yes-1');

    function moveNoButton() {
        if (!btnNo) return;

        // Move button directly to body on first dodge so `position: fixed` is always viewport-relative
        if (btnNo.parentElement !== document.body) {
            document.body.appendChild(btnNo);
        }

        const padding = 16;
        const btnRect = btnNo.getBoundingClientRect();
        const maxX = Math.max(padding, window.innerWidth - btnRect.width - padding);
        const maxY = Math.max(padding, window.innerHeight - btnRect.height - padding);

        const randomX = Math.floor(padding + Math.random() * (maxX - padding));
        const randomY = Math.floor(padding + Math.random() * (maxY - padding));

        btnNo.style.position = 'fixed';
        btnNo.style.left = `${randomX}px`;
        btnNo.style.top = `${randomY}px`;
        btnNo.style.zIndex = '50';
        btnNo.style.margin = '0';
    }

    if (btnNo) {
        btnNo.addEventListener('mouseenter', moveNoButton);

        btnNo.addEventListener('touchstart', (e) => {
            e.preventDefault();
            moveNoButton();
        }, { passive: false });

        btnNo.addEventListener('click', (e) => {
            e.preventDefault();
            moveNoButton();
        });
    }

    if (btnYes1) {
        btnYes1.addEventListener('click', () => {
            if (btnNo) {
                btnNo.classList.add('hidden');
            }
            showScreen(1); // Go to Screen 2
        });
    }

    // --- Screen 2 Logic ---
    const btnYes2 = document.getElementById('btn-yes-2');
    if (btnYes2) {
        btnYes2.addEventListener('click', () => {
            showScreen(2); // Go to Screen 3
        });
    }

    // --- Screen 3 Logic (Date/Time) ---
    const btnNext3 = document.getElementById('btn-next-3');
    const dateInput = document.getElementById('date-input');
    const timeInput = document.getElementById('time-input');
    const errorMsg = document.getElementById('datetime-error');

    // Set dynamic minimum date to today
    if (dateInput) {
        dateInput.setAttribute('min', getTodayISO());
    }

    if (btnNext3 && dateInput && timeInput && errorMsg) {
        btnNext3.addEventListener('click', () => {
            const todayISO = getTodayISO();
            dateInput.setAttribute('min', todayISO);

            if (!dateInput.value || !timeInput.value) {
                errorMsg.textContent = 'Пожалуйста, выбери дату и время!';
                errorMsg.classList.remove('hidden');
                return;
            }

            const isDateTooEarly = dateInput.value < todayISO;
            const isTimeTooEarly = timeInput.value < MIN_TIME;

            if (isDateTooEarly && isTimeTooEarly) {
                errorMsg.textContent = `Выбери дату не раньше ${formatDateRu(todayISO)} и время не раньше ${MIN_TIME}!`;
                errorMsg.classList.remove('hidden');
                return;
            }

            if (isDateTooEarly) {
                errorMsg.textContent = `Выбери дату не раньше сегодняшнего дня (${formatDateRu(todayISO)})!`;
                errorMsg.classList.remove('hidden');
                return;
            }

            if (isTimeTooEarly) {
                errorMsg.textContent = `Выбери время не раньше ${MIN_TIME}!`;
                errorMsg.classList.remove('hidden');
                return;
            }

            selectedDate = dateInput.value;
            selectedTime = timeInput.value;
            errorMsg.classList.add('hidden');
            showScreen(3); // Go to Screen 4
        });
    }

    // --- Screen 4 Logic (Activity Selection + Custom Option) ---
    const foodCards = document.querySelectorAll('.food-card');
    const customFoodBox = document.getElementById('custom-food-box');
    const customFoodInput = document.getElementById('custom-food-input');
    const btnNextCustom = document.getElementById('btn-next-custom');
    const btnBack4 = document.getElementById('btn-back-4');

    function clearCardSelection() {
        foodCards.forEach(c => c.classList.remove('border-teal-500', 'bg-teal-50'));
    }

    foodCards.forEach(card => {
        card.addEventListener('click', () => {
            const choice = card.getAttribute('data-food');
            clearCardSelection();
            card.classList.add('border-teal-500', 'bg-teal-50');

            if (choice === 'custom') {
                if (customFoodBox) {
                    customFoodBox.classList.remove('hidden');
                    customFoodBox.classList.add('flex');
                }
                if (customFoodInput) {
                    customFoodInput.focus();
                }
                return;
            }

            if (customFoodBox) {
                customFoodBox.classList.add('hidden');
                customFoodBox.classList.remove('flex');
            }

            selectedFood = choice;
            setTimeout(() => {
                showScreen(4); // Go to Location Screen
            }, 220);
        });
    });

    if (customFoodInput && btnNextCustom) {
        const updateCustomBtnState = () => {
            if (customFoodInput.value.trim() !== '') {
                btnNextCustom.removeAttribute('disabled');
                btnNextCustom.classList.remove('opacity-50', 'cursor-not-allowed');
            } else {
                btnNextCustom.setAttribute('disabled', 'true');
                btnNextCustom.classList.add('opacity-50', 'cursor-not-allowed');
            }
        };

        const submitCustomFood = () => {
            const customVal = customFoodInput.value.trim();
            if (!customVal) return;
            selectedFood = customVal;
            showScreen(4); // Go to Location Screen
        };

        customFoodInput.addEventListener('input', updateCustomBtnState);
        customFoodInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                submitCustomFood();
            }
        });
        btnNextCustom.addEventListener('click', submitCustomFood);
    }

    if (btnBack4) {
        btnBack4.addEventListener('click', () => {
            showScreen(2); // Back to Date/Time Screen
        });
    }

    // --- Screen Location Logic ---
    const locationToggle = document.getElementById('location-toggle');
    const locationTitle = document.getElementById('location-title');
    const locationSubtitle = document.getElementById('location-subtitle');
    const locationInput = document.getElementById('location-input');
    const btnNextLocation = document.getElementById('btn-next-location');
    const btnBackLocation = document.getElementById('btn-back-location');

    if (locationToggle && locationTitle && locationInput) {
        locationToggle.addEventListener('change', (e) => {
            isMeetingPoint = e.target.checked;
            if (isMeetingPoint) {
                locationTitle.textContent = 'Где встретимся? 📍';
                if (locationSubtitle) {
                    locationSubtitle.textContent = 'Напиши название места или адрес встречи';
                }
                locationInput.placeholder = 'Введи место встречи...';
            } else {
                locationTitle.textContent = 'Куда за тобой заехать? 🚗';
                if (locationSubtitle) {
                    locationSubtitle.textContent = 'Укажи адрес, ориентир или назначь место встречи';
                }
                locationInput.placeholder = 'Введи адрес или ориентир...';
            }
        });
    }

    if (btnBackLocation) {
        btnBackLocation.addEventListener('click', () => {
            showScreen(3); // Back to Activity Screen
        });
    }

    async function sendToTelegram() {
        const locationType = isMeetingPoint ? 'Место встречи' : 'Заехать по адресу';
        const formattedDate = formatDateRu(selectedDate);
        const text = `🤝 Ответ на приглашение на встречу!\n\n📅 Дата: ${formattedDate}\n⏰ Время: ${selectedTime}\n🎯 Планы: ${selectedFood}\n📍 Локация: ${selectedLocation}\n🚗 Формат: ${locationType}`;

        try {
            const response = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    chat_id: TELEGRAM_CHAT_ID,
                    text: text
                })
            });

            if (!response.ok) {
                const errText = await response.text();
                console.error('Telegram API error:', response.status, errText);
            }
        } catch (error) {
            console.error('Ошибка отправки в Telegram:', error);
        }
    }

    if (locationInput && btnNextLocation) {
        const updateLocationBtnState = () => {
            if (locationInput.value.trim() !== '') {
                btnNextLocation.removeAttribute('disabled');
                btnNextLocation.classList.remove('opacity-50', 'cursor-not-allowed');
            } else {
                btnNextLocation.setAttribute('disabled', 'true');
                btnNextLocation.classList.add('opacity-50', 'cursor-not-allowed');
            }
        };

        const submitLocation = async () => {
            if (locationInput.value.trim() === '' || btnNextLocation.disabled) return;
            selectedLocation = locationInput.value.trim();

            btnNextLocation.textContent = 'Отправляем...';
            btnNextLocation.setAttribute('disabled', 'true');
            btnNextLocation.classList.add('opacity-50', 'cursor-not-allowed');

            await sendToTelegram();
            finishAndShowScreen5();
        };

        locationInput.addEventListener('input', updateLocationBtnState);
        locationInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                submitLocation();
            }
        });
        btnNextLocation.addEventListener('click', submitLocation);
    }

    // --- Screen 5 Logic (Final) ---
    function finishAndShowScreen5() {
        const formattedDate = formatDateRu(selectedDate);

        document.getElementById('final-date').textContent = formattedDate;
        document.getElementById('final-time').textContent = selectedTime;
        document.getElementById('final-food').textContent = selectedFood;

        const locationStatus = document.getElementById('final-location-status');
        if (isMeetingPoint) {
            locationStatus.textContent = `Место встречи: ${selectedLocation}`;
        } else {
            locationStatus.textContent = `Заеду за тобой: ${selectedLocation}`;
        }

        showScreen(5); // Go to Screen 5
        startEmojiAnimation();
    }

    function startEmojiAnimation() {
        const container = document.getElementById('emoji-container');
        if (!container) return;
        container.classList.remove('hidden');

        if (emojiIntervalId !== null) return;

        const emojis = ['✨', '🤝', '🎉', '☕', '🍕', '🎬', '🎲', '🌳', '🎡', '😊'];

        emojiIntervalId = setInterval(() => {
            const emojiEl = document.createElement('div');
            emojiEl.classList.add('emoji');

            emojiEl.textContent = emojis[Math.floor(Math.random() * emojis.length)];
            emojiEl.style.left = `${Math.random() * 100}vw`;

            const size = 1.25 + Math.random() * 1.1;
            emojiEl.style.fontSize = `${size}rem`;

            const duration = 5 + Math.random() * 3;
            emojiEl.style.animationDuration = `${duration}s`;

            container.appendChild(emojiEl);

            setTimeout(() => {
                emojiEl.remove();
            }, duration * 1000);
        }, 550);
    }
});
