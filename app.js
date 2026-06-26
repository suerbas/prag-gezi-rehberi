document.addEventListener('DOMContentLoaded', () => {
    // -------------------------------------------------------------------------
    // 1. SPA Navigation & Mobile Menu Toggle
    // -------------------------------------------------------------------------
    const navButtons = document.querySelectorAll('.nav-btn');
    const sections = document.querySelectorAll('.content-section');
    const sidebar = document.getElementById('sidebar');
    const menuToggle = document.getElementById('menuToggle');

    navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const target = btn.getAttribute('data-target');

            // Toggle active class on sidebar buttons
            navButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Toggle active class on sections
            sections.forEach(sec => sec.classList.remove('active'));
            document.getElementById(target).classList.add('active');

            // Scroll main content back to top
            window.scrollTo({ top: 0, behavior: 'smooth' });

            // Close mobile menu if open
            if (sidebar.classList.contains('open')) {
                sidebar.classList.remove('open');
            }
        });
    });

    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            sidebar.classList.toggle('open');
        });
    }

    // Close menu when clicking outside of it on mobile
    document.addEventListener('click', (e) => {
        if (window.innerWidth <= 900) {
            if (!sidebar.contains(e.target) && !menuToggle.contains(e.target) && sidebar.classList.contains('open')) {
                sidebar.classList.remove('open');
            }
        }
    });

    // -------------------------------------------------------------------------
    // 2. Timeline Tabs
    // -------------------------------------------------------------------------
    const tabButtons = document.querySelectorAll('.tab-btn');
    const dayContents = document.querySelectorAll('.day-content');

    tabButtons.forEach(tab => {
        tab.addEventListener('click', () => {
            const day = tab.getAttribute('data-day');

            // Tab active toggle
            tabButtons.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            // Content active toggle
            dayContents.forEach(content => content.classList.remove('active'));
            document.getElementById(day).classList.add('active');
        });
    });

    // -------------------------------------------------------------------------
    // 3. Countdown Timer (June 28, 2026, 11:30 AM)
    // -------------------------------------------------------------------------
    const targetDate = new Date('2026-06-28T11:30:00+03:00').getTime();
    const countdownEl = document.getElementById('countdown');

    function updateCountdown() {
        const now = new Date().getTime();
        const difference = targetDate - now;

        if (difference < 0) {
            countdownEl.innerHTML = "<span class='loading'>Çekya'dasınız! Gezi Başladı ✈️</span>";
            return;
        }

        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((difference % (1000 * 60)) / 1000);

        countdownEl.innerHTML = `${days}g ${hours}s ${minutes}d ${seconds}sn`;
    }

    updateCountdown();
    setInterval(updateCountdown, 1000);

    // -------------------------------------------------------------------------
    // 4. Live Currency Conversion & Fallback Logic
    // -------------------------------------------------------------------------
    const currencyStatus = document.getElementById('currencyStatus');
    const inputCzk = document.getElementById('inputCzk');
    const inputTry = document.getElementById('inputTry');
    const eurEquivalent = document.getElementById('eurEquivalent');

    // UI rate previews
    const previewEurCzk = document.getElementById('previewEurCzk');
    const previewTryCzk = document.getElementById('previewTryCzk');
    const previewCzkTry = document.getElementById('previewCzkTry');
    const rateUpdateTime = document.getElementById('rateUpdateTime');

    // Default Fallback Rates (in case of offline/fetch fail)
    // Base is 1 EUR.
    let currentRates = {
        EUR: 1.0,
        CZK: 25.10,
        TRY: 37.80 // Safe fallback assumption for 2026
    };

    // Try loading rates from LocalStorage first
    const savedRates = localStorage.getItem('czech_travel_rates');
    const savedTime = localStorage.getItem('czech_travel_rates_time');
    
    if (savedRates) {
        currentRates = JSON.parse(savedRates);
        if (currencyStatus) {
            currencyStatus.innerHTML = '<span class="status-dot orange"></span> Kayıtlı Kurlar (Çevrimdışı)';
        }
        if (rateUpdateTime && savedTime) {
            rateUpdateTime.textContent = `Son Kaydedilen Güncelleme: ${new Date(Number(savedTime)).toLocaleString('tr-TR')}`;
        }
        updateConversionUI();
    }

    // Fetch live rates from exchangerate-api (no API key needed for this endpoints)
    fetch('https://open.er-api.com/v6/latest/EUR')
        .then(response => {
            if (!response.ok) throw new Error('Network error');
            return response.json();
        })
        .then(data => {
            if (data && data.rates) {
                currentRates.EUR = 1.0;
                currentRates.CZK = data.rates.CZK || currentRates.CZK;
                currentRates.TRY = data.rates.TRY || currentRates.TRY;
                
                // Save to localStorage
                localStorage.setItem('czech_travel_rates', JSON.stringify(currentRates));
                const nowTimestamp = Date.now();
                localStorage.setItem('czech_travel_rates_time', nowTimestamp.toString());

                if (currencyStatus) {
                    currencyStatus.innerHTML = '<span class="status-dot green"></span> Canlı Kurlar Aktif';
                }
                if (rateUpdateTime) {
                    rateUpdateTime.textContent = `Son Canlı Güncelleme: ${new Date(nowTimestamp).toLocaleString('tr-TR')}`;
                }
                updateConversionUI();
            }
        })
        .catch(err => {
            console.warn("Canlı kurlar çekilemedi, kayıtlı kurlar kullanılıyor:", err);
            if (!savedRates) {
                if (currencyStatus) {
                    currencyStatus.innerHTML = '<span class="status-dot orange"></span> Varsayılan Kurlar (Çevrimdışı)';
                }
                if (rateUpdateTime) {
                    rateUpdateTime.textContent = 'Canlı kur bağlantısı kurulamadı. Standart kurlar kullanılıyor.';
                }
                updateConversionUI();
            }
        });

    function updateConversionUI() {
        const czkToTryRate = currentRates.TRY / currentRates.CZK;
        const czkToEurRate = 1 / currentRates.CZK;
        const tryToCzkRate = currentRates.CZK / currentRates.TRY;

        // Preview values
        if (previewEurCzk) previewEurCzk.textContent = `${currentRates.CZK.toFixed(2)} CZK`;
        if (previewTryCzk) previewTryCzk.textContent = `${tryToCzkRate.toFixed(4)} CZK`;
        if (previewCzkTry) previewCzkTry.textContent = `${czkToTryRate.toFixed(2)} TRY`;

        // Calculate conversions
        const czkVal = parseFloat(inputCzk.value) || 0;
        const calculatedTry = czkVal * czkToTryRate;
        inputTry.value = calculatedTry.toFixed(2);

        // EUR equivalent label
        const calculatedEur = czkVal * czkToEurRate;
        if (eurEquivalent) {
            eurEquivalent.textContent = `${czkVal} CZK ≈ ${calculatedEur.toFixed(2)} EUR`;
        }
    }

    // Input event listeners for mutual conversion
    inputCzk.addEventListener('input', () => {
        const czkToTryRate = currentRates.TRY / currentRates.CZK;
        const czkToEurRate = 1 / currentRates.CZK;
        const val = parseFloat(inputCzk.value) || 0;
        inputTry.value = (val * czkToTryRate).toFixed(2);
        if (eurEquivalent) {
            eurEquivalent.textContent = `${val} CZK ≈ ${(val * czkToEurRate).toFixed(2)} EUR`;
        }
    });

    inputTry.addEventListener('input', () => {
        const tryToCzkRate = currentRates.CZK / currentRates.TRY;
        const czkToEurRate = 1 / currentRates.CZK;
        const val = parseFloat(inputTry.value) || 0;
        const czkCalculated = val * tryToCzkRate;
        inputCzk.value = czkCalculated.toFixed(2);
        if (eurEquivalent) {
            eurEquivalent.textContent = `${czkCalculated.toFixed(2)} CZK ≈ ${(czkCalculated * czkToEurRate).toFixed(2)} EUR`;
        }
    });

    // Quick Calculator buttons
    const quickCalcBtns = document.querySelectorAll('.quick-calc-btn');
    quickCalcBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const czkVal = btn.getAttribute('data-czk');
            inputCzk.value = czkVal;
            // Trigger calculation
            const czkToTryRate = currentRates.TRY / currentRates.CZK;
            const czkToEurRate = 1 / currentRates.CZK;
            const parsedCzk = parseFloat(czkVal);
            inputTry.value = (parsedCzk * czkToTryRate).toFixed(2);
            if (eurEquivalent) {
                eurEquivalent.textContent = `${parsedCzk} CZK ≈ ${(parsedCzk * czkToEurRate).toFixed(2)} EUR`;
            }
        });
    });

    // -------------------------------------------------------------------------
    // 5. Checklist Interactive LocalStorage
    // -------------------------------------------------------------------------
    const docs = [
        { id: "doc1", text: "Pasaportlar (Geçerlilik süresi kontrol edilmiş)" },
        { id: "doc2", text: "Uçak Biletleri (Pegasus/THY)" },
        { id: "doc3", text: "Otel Rezervasyonları (Clarion & Landauer çıktıları)" },
        { id: "doc4", text: "Otobüs Biletleri (Na Knížecí peron bilgisi ile RegioJet)" },
        { id: "doc5", text: "Seyahat Sağlık Sigortası poliçeleri" },
        { id: "doc6", text: "FlixBus otobüs biletleri (Salzburg geçişi için)" },
        { id: "doc7", text: "PID Lítačka mobil uygulaması (Metro/Tramvay biletleri için)" },
        { id: "doc8", text: "Bolt ve Uber uygulamalarının kurulması" },
        { id: "doc9", text: "Google Maps çevrimdışı harita indirimi (Prag & Krumlov)" }
    ];

    const clothing = [
        { id: "cloth1", text: "Çok rahat yürüyüş ayakkabıları (arnavut kaldırımları için)" },
        { id: "cloth2", text: "Kat kat giyilebilecek ince/orta kıyafetler (akşam esintisi)" },
        { id: "cloth3", text: "Yağmurluk veya hafif şemsiye (yaz yağmurları için)" },
        { id: "cloth4", text: "Güneş gözlüğü ve şapka" },
        { id: "cloth5", text: "Güneş kremi" },
        { id: "cloth6", text: "Kişisel ilaçlar ve vitaminler" },
        { id: "cloth7", text: "Su matarası (musluk suyu içilebilir olduğundan tasarruf sağlar)" }
    ];

    const tech = [
        { id: "tech1", text: "Pasaport fotokopileri (bavulun ayrı bir gözünde)" },
        { id: "tech2", text: "Powerbank (tüm gün fotoğraf ve harita kullanımı için şart)" },
        { id: "tech3", text: "Telefon şarj aletleri ve yedek kablolar" },
        { id: "tech4", text: "Kredi kartları (POS'ta her zaman CZK seçilecek!)" },
        { id: "tech5", text: "Acil durum için bir miktar nakit Euro veya CZK" },
        { id: "tech6", text: "Küçük günlük sırt çantası" },
        { id: "tech7", text: "Kulaklık ve göz bandı (konforlu seyahat için)" }
    ];

    const docsList = document.getElementById('docsList');
    const clothingList = document.getElementById('clothingList');
    const techList = document.getElementById('techList');

    // Load saved checklist states
    let checklistStates = JSON.parse(localStorage.getItem('czech_travel_checklist')) || {};

    function renderList(listEl, items) {
        if (!listEl) return;
        listEl.innerHTML = '';
        items.forEach(item => {
            const isChecked = checklistStates[item.id] || false;
            
            const li = document.createElement('li');
            li.className = `todo-item ${isChecked ? 'completed' : ''}`;
            li.setAttribute('data-id', item.id);

            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.checked = isChecked;
            checkbox.id = item.id;

            const label = document.createElement('label');
            label.setAttribute('for', item.id);
            label.textContent = item.text;
            label.style.cursor = 'pointer';

            li.appendChild(checkbox);
            li.appendChild(label);
            listEl.appendChild(li);

            // Toggle state handler
            checkbox.addEventListener('change', () => {
                checklistStates[item.id] = checkbox.checked;
                localStorage.setItem('czech_travel_checklist', JSON.stringify(checklistStates));
                
                if (checkbox.checked) {
                    li.classList.add('completed');
                } else {
                    li.classList.remove('completed');
                }
            });
        });
    }

    renderList(docsList, docs);
    renderList(clothingList, clothing);
    renderList(techList, tech);
});
