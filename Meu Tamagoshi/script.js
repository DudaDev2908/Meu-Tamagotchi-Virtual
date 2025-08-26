document.addEventListener('DOMContentLoaded', () => {
    // Elementos DOM
    const guardianAura = document.getElementById('guardian-aura');
    const guardianAvatar = document.getElementById('guardian-avatar');
    const guardianTitle = document.getElementById('guardian-title');
    const metricNutrition = document.getElementById('metric-nutrition');
    const metricMood = document.getElementById('metric-mood');
    const metricVigor = document.getElementById('metric-vigor');
    const metricPurity = document.getElementById('metric-purity');
    const metricCycle = document.getElementById('metric-cycle');
    const metricIntegrity = document.getElementById('metric-integrity');
    const btnFeed = document.getElementById('btn-feed');
    const btnEntertain = document.getElementById('btn-entertain');
    const btnRest = document.getElementById('btn-rest');
    const btnPurify = document.getElementById('btn-purify');
    const btnSave = document.getElementById('btn-save');
    const btnLoad = document.getElementById('btn-load');
    const btnReset = document.getElementById('btn-reset');
    const cosmicModal = document.getElementById('cosmic-modal');
    const cosmicMessage = document.getElementById('cosmic-message');
    const btnCloseModal = document.getElementById('btn-close-modal');

    // Configurações
    const LOOP_MS = 1200;
    const CYCLE_INTERVAL = 8;
    const MAX_METRIC = 100;
    const MIN_METRIC = 0;
    const LOW_METRIC = 25;

    // Fases do Guardião
    const GUARDIAN_PHASES = [
        { title: 'Semente Estelar', avatar: '🪐', aura: '🌌', min: 0, max: 2 },
        { title: 'Orbe Jovem', avatar: '🛸', aura: '✨', min: 2, max: 7 },
        { title: 'Vórtice', avatar: '🌀', aura: '💫', min: 7, max: 18 },
        { title: 'Entidade', avatar: '👾', aura: '🦄', min: 18, max: 40 },
        { title: 'Guardião Supremo', avatar: '🦸‍♂️', aura: '🌠', min: 40, max: Infinity }
    ];

    // Estado
    let guardian = {
        title: 'Semente Estelar',
        nutrition: MAX_METRIC,
        mood: MAX_METRIC,
        vigor: MAX_METRIC,
        purity: MAX_METRIC,
        integrity: MAX_METRIC,
        cycle: 0,
        lastTick: Date.now(),
        resting: false,
        corrupted: false,
        active: true
    };

    let loopId = null;
    let cycleCount = 0;

    // Utilidades
    function clamp(val) {
        return Math.max(MIN_METRIC, Math.min(MAX_METRIC, val));
    }

    function showModal(msg) {
        cosmicMessage.textContent = msg;
        cosmicModal.style.display = 'flex';
    }

    function hideModal() {
        cosmicModal.style.display = 'none';
    }

    function updateUI() {
        guardianTitle.textContent = guardian.title;
        guardianAvatar.textContent = getAvatar();
        guardianAura.textContent = getAura();

        metricNutrition.textContent = guardian.nutrition;
        metricMood.textContent = guardian.mood;
        metricVigor.textContent = guardian.vigor;
        metricPurity.textContent = guardian.purity;
        metricCycle.textContent = guardian.cycle;
        metricIntegrity.textContent = guardian.integrity;

        metricNutrition.classList.toggle('low', guardian.nutrition < LOW_METRIC);
        metricMood.classList.toggle('low', guardian.mood < LOW_METRIC);
        metricVigor.classList.toggle('low', guardian.vigor < LOW_METRIC);
        metricPurity.classList.toggle('low', guardian.purity < LOW_METRIC);
        metricIntegrity.classList.toggle('low', guardian.integrity < LOW_METRIC);

        btnFeed.disabled = !guardian.active || guardian.resting;
        btnEntertain.disabled = !guardian.active || guardian.resting;
        btnRest.disabled = !guardian.active || guardian.resting;
        btnPurify.disabled = !guardian.active || guardian.resting;
    }

    function getAvatar() {
        if (!guardian.active) return '💀';
        if (guardian.resting) return '🛌';
        if (guardian.corrupted) return '👹';
        for (const phase of GUARDIAN_PHASES) {
            if (guardian.cycle >= phase.min && guardian.cycle < phase.max) {
                return phase.avatar;
            }
        }
        return GUARDIAN_PHASES[0].avatar;
    }

    function getAura() {
        if (!guardian.active) return '☠️';
        if (guardian.resting) return '🌙';
        if (guardian.corrupted) return '⚡';
        for (const phase of GUARDIAN_PHASES) {
            if (guardian.cycle >= phase.min && guardian.cycle < phase.max) {
                return phase.aura;
            }
        }
        return GUARDIAN_PHASES[0].aura;
    }

    function interact(action) {
        if (!guardian.active) {
            showModal('O Guardião não pode mais ser restaurado.');
            return;
        }
        if (guardian.resting) {
            showModal('O Guardião está repousando.');
            return;
        }
        switch (action) {
            case 'feed':
                if (guardian.nutrition === MAX_METRIC) {
                    showModal('Nutrição máxima atingida.');
                    return;
                }
                guardian.nutrition = clamp(guardian.nutrition + 18);
                guardian.mood = clamp(guardian.mood + 4);
                showModal('Guardião nutrido com energia cósmica!');
                break;
            case 'entertain':
                if (guardian.mood === MAX_METRIC) {
                    showModal('Ânimo já está no topo!');
                    return;
                }
                guardian.mood = clamp(guardian.mood + 22);
                guardian.vigor = clamp(guardian.vigor - 8);
                showModal('Guardião entretido com jogos estelares!');
                break;
            case 'rest':
                if (guardian.vigor === MAX_METRIC) {
                    showModal('Vigor já está completo.');
                    return;
                }
                guardian.resting = true;
                guardianAvatar.style.filter = 'brightness(0.7)';
                showModal('Guardião entrou em repouso.');
                break;
            case 'purify':
                if (guardian.purity === MAX_METRIC) {
                    showModal('Pureza já está máxima.');
                    return;
                }
                guardian.purity = MAX_METRIC;
                guardian.mood = clamp(guardian.mood + 7);
                showModal('Guardião purificado com névoa galáctica!');
                break;
        }
        updateUI();
        saveState();
    }

    function cosmicLoop() {
        if (!guardian.active) {
            clearInterval(loopId);
            loopId = null;
            return;
        }
        cycleCount++;
        if (cycleCount >= CYCLE_INTERVAL) {
            guardian.cycle++;
            cycleCount = 0;
            const phase = GUARDIAN_PHASES.find(p => guardian.cycle >= p.min && guardian.cycle < p.max);
            if (phase && guardian.title !== phase.title) {
                guardian.title = phase.title;
                showModal(`Guardião evoluiu para "${phase.title}"!`);
            }
        }
        if (!guardian.resting) {
            guardian.nutrition = clamp(guardian.nutrition - 2.5);
            guardian.mood = clamp(guardian.mood - 1.2);
            guardian.vigor = clamp(guardian.vigor - 1.5);
            guardian.purity = clamp(guardian.purity - 0.7);
        } else {
            guardian.vigor = clamp(guardian.vigor + 6);
            guardian.mood = clamp(guardian.mood + 2);
            guardian.integrity = clamp(guardian.integrity + 1);
            if (guardian.vigor >= MAX_METRIC) {
                guardian.resting = false;
                guardianAvatar.style.filter = '';
                showModal('Guardião acordou renovado!');
            }
        }
        let integrityLoss = 0;
        if (guardian.nutrition < LOW_METRIC) integrityLoss += 6;
        if (guardian.mood < LOW_METRIC) integrityLoss += 4;
        if (guardian.vigor < LOW_METRIC) integrityLoss += 3;
        if (guardian.purity < LOW_METRIC) integrityLoss += 5;
        guardian.integrity = clamp(guardian.integrity - integrityLoss);

        if (!guardian.corrupted && guardian.integrity < LOW_METRIC && Math.random() < 0.07) {
            guardian.corrupted = true;
            showModal('Guardião foi corrompido! Restaure sua integridade.');
        } else if (guardian.corrupted && guardian.integrity > LOW_METRIC + 20) {
            guardian.corrupted = false;
            showModal('Guardião foi purificado da corrupção!');
        }

        if (guardian.integrity <= MIN_METRIC) {
            guardian.active = false;
            showModal('Guardião perdeu sua essência cósmica...');
            clearInterval(loopId);
            loopId = null;
            updateUI();
            saveState();
            return;
        }
        updateUI();
        saveState();
    }

    function saveState() {
        localStorage.setItem('cosmicGuardianSave', JSON.stringify(guardian));
    }

    function loadState() {
        const data = localStorage.getItem('cosmicGuardianSave');
        if (data) {
            Object.assign(guardian, JSON.parse(data));
            guardian.lastTick = Date.now();
            guardianAvatar.style.filter = guardian.resting ? 'brightness(0.7)' : '';
            showModal('Cosmos restaurado!');
            updateUI();
            startLoop();
        } else {
            showModal('Nenhum cosmos gravado encontrado.');
        }
    }

    function resetState() {
        if (confirm('Reiniciar Guardião? Todo progresso será perdido!')) {
            clearInterval(loopId);
            loopId = null;
            guardian = {
                title: 'Semente Estelar',
                nutrition: MAX_METRIC,
                mood: MAX_METRIC,
                vigor: MAX_METRIC,
                purity: MAX_METRIC,
                integrity: MAX_METRIC,
                cycle: 0,
                lastTick: Date.now(),
                resting: false,
                corrupted: false,
                active: true
            };
            cycleCount = 0;
            localStorage.removeItem('cosmicGuardianSave');
            guardianAvatar.style.filter = '';
            showModal('Guardião reiniciado!');
            updateUI();
            startLoop();
        }
    }

    function startLoop() {
        if (loopId) clearInterval(loopId);
        loopId = setInterval(cosmicLoop, LOOP_MS);
    }

    // Eventos
    btnFeed.addEventListener('click', () => interact('feed'));
    btnEntertain.addEventListener('click', () => interact('entertain'));
    btnRest.addEventListener('click', () => interact('rest'));
    btnPurify.addEventListener('click', () => interact('purify'));
    btnSave.addEventListener('click', saveState);
    btnLoad.addEventListener('click', loadState);
    btnReset.addEventListener('click', resetState);
    btnCloseModal.addEventListener('click', hideModal);
    cosmicModal.addEventListener('click', (e) => {
        if (e.target === cosmicModal) hideModal();
    });

    // Inicialização
    loadState();
    if (!loopId) {
        updateUI();
        startLoop();
    }
});