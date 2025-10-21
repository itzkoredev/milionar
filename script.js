// Databáze otázek - 15 úrovní obtížnosti
const questionsDatabase = [
    // Otázky 1-5 (500 - 8000 Kč) - Lehké
    [
        {
            question: "Jakou barvu má obloha za jasného dne?",
            answers: ["Zelenou", "Modrou", "Červenou", "Žlutou"],
            correct: 1
        },
        {
            question: "Kolik nohou má pavouk?",
            answers: ["6", "8", "10", "12"],
            correct: 1
        },
        {
            question: "Jak se jmenuje hlavní město České republiky?",
            answers: ["Brno", "Ostrava", "Praha", "Plzeň"],
            correct: 2
        },
        {
            question: "Který den v týdnu následuje po pondělí?",
            answers: ["Středa", "Úterý", "Pátek", "Čtvrtek"],
            correct: 1
        },
        {
            question: "Kolik měsíců má rok?",
            answers: ["10", "11", "12", "13"],
            correct: 2
        }
    ],
    // Otázky 6-10 (16000 - 320000 Kč) - Střední
    [
        {
            question: "Ve kterém roce skončila druhá světová válka?",
            answers: ["1943", "1944", "1945", "1946"],
            correct: 2
        },
        {
            question: "Kdo napsal román 'Babička'?",
            answers: ["Karel Čapek", "Božena Němcová", "Alois Jirásek", "Jan Neruda"],
            correct: 1
        },
        {
            question: "Kolik kláves má standardní klavír?",
            answers: ["76", "82", "88", "92"],
            correct: 2
        },
        {
            question: "Jak se nazývá největší planeta sluneční soustavy?",
            answers: ["Saturn", "Jupiter", "Neptun", "Uran"],
            correct: 1
        },
        {
            question: "V jakém městě se nachází slavná Karlova univerzita?",
            answers: ["V Brně", "V Praze", "V Olomouci", "V Plzni"],
            correct: 1
        }
    ],
    // Otázky 11-15 (640000 - 1000000 Kč) - Těžké
    [
        {
            question: "Který český hokejista získal nejvíce bodů v NHL?",
            answers: ["Jaromír Jágr", "Dominik Hašek", "Patrik Eliáš", "David Pastrňák"],
            correct: 0
        },
        {
            question: "Ve kterém roce byla založena Karlova univerzita?",
            answers: ["1348", "1420", "1526", "1618"],
            correct: 0
        },
        {
            question: "Kdo složil operu 'Prodaná nevěsta'?",
            answers: ["Antonín Dvořák", "Bedřich Smetana", "Leoš Janáček", "Bohuslav Martinů"],
            correct: 1
        },
        {
            question: "Kolik chemických prvků má periodická tabulka (přibližně)?",
            answers: ["98", "108", "118", "128"],
            correct: 2
        },
        {
            question: "Která řeka protéká Prahou?",
            answers: ["Labe", "Morava", "Vltava", "Odra"],
            correct: 2
        }
    ]
];

// Výherní žebříček
const prizeLadder = [
    { level: 1, amount: 500, guaranteed: false },
    { level: 2, amount: 1000, guaranteed: false },
    { level: 3, amount: 2000, guaranteed: false },
    { level: 4, amount: 4000, guaranteed: false },
    { level: 5, amount: 8000, guaranteed: true },
    { level: 6, amount: 16000, guaranteed: false },
    { level: 7, amount: 32000, guaranteed: false },
    { level: 8, amount: 64000, guaranteed: false },
    { level: 9, amount: 125000, guaranteed: false },
    { level: 10, amount: 320000, guaranteed: true },
    { level: 11, amount: 640000, guaranteed: false },
    { level: 12, amount: 900000, guaranteed: false },
    { level: 13, amount: 950000, guaranteed: false },
    { level: 14, amount: 980000, guaranteed: false },
    { level: 15, amount: 1000000, guaranteed: false }
];

// Stav hry
let gameState = {
    currentLevel: 0,
    usedLifelines: {
        '5050': false,
        'phone': false,
        'audience': false
    },
    questions: [],
    answersLocked: false
};

// DOM elementy
const startScreen = document.getElementById('startScreen');
const gameScreen = document.getElementById('gameScreen');
const endScreen = document.getElementById('endScreen');
const startBtn = document.getElementById('startBtn');
const playAgainBtn = document.getElementById('playAgainBtn');
const quitBtn = document.getElementById('quitBtn');
const questionText = document.getElementById('questionText');
const currentQuestionNum = document.getElementById('currentQuestion');
const currentPrizeAmount = document.getElementById('currentPrizeAmount');
const answerOptions = document.querySelectorAll('.answer-option');
const lifelineButtons = document.querySelectorAll('.lifeline');
const lifelineModal = document.getElementById('lifelineModal');
const modalTitle = document.getElementById('modalTitle');
const modalBody = document.getElementById('modalBody');
const modalClose = document.getElementById('modalClose');
const prizeLadderElement = document.getElementById('prizeLadder');
const endTitle = document.getElementById('endTitle');
const finalPrize = document.getElementById('finalPrize');
const correctAnswerInfo = document.getElementById('correctAnswerInfo');
const particlesContainer = document.getElementById('particlesContainer');
const dramaticOverlay = document.getElementById('dramaticOverlay');
const goldenRain = document.getElementById('goldenRain');
const questionContainer = document.querySelector('.question-container');

// Inicializace hry
function initGame() {
    gameState.currentLevel = 0;
    gameState.usedLifelines = {
        '5050': false,
        'phone': false,
        'audience': false
    };
    gameState.answersLocked = false;

    // Generování náhodných otázek
    gameState.questions = [];
    for (let difficulty = 0; difficulty < 3; difficulty++) {
        const pool = [...questionsDatabase[difficulty]];
        const questionsNeeded = difficulty === 0 ? 5 : 5;

        for (let i = 0; i < questionsNeeded && pool.length > 0; i++) {
            const randomIndex = Math.floor(Math.random() * pool.length);
            gameState.questions.push(pool[randomIndex]);
            pool.splice(randomIndex, 1);
        }
    }

    // Reset nápověd
    lifelineButtons.forEach(btn => {
        btn.classList.remove('used');
    });

    // Vytvoření žebříčku
    createPrizeLadder();

    // Zobrazení první otázky
    showQuestion();
}

// Vytvoření výherního žebříčku
function createPrizeLadder() {
    prizeLadderElement.innerHTML = '';
    prizeLadder.forEach((prize, index) => {
        const item = document.createElement('div');
        item.className = 'ladder-item';
        if (prize.guaranteed) {
            item.classList.add('guaranteed');
        }
        if (index === 0) {
            item.classList.add('current');
        }
        item.innerHTML = `
            <span class="ladder-number">${prize.level}.</span>
            <span class="ladder-amount">${formatMoney(prize.amount)}</span>
        `;
        item.dataset.level = index;
        prizeLadderElement.appendChild(item);
    });
}

// Aktualizace žebříčku
function updatePrizeLadder() {
    const items = prizeLadderElement.querySelectorAll('.ladder-item');
    items.forEach((item, index) => {
        item.classList.remove('current', 'passed');
        if (index < gameState.currentLevel) {
            item.classList.add('passed');
        } else if (index === gameState.currentLevel) {
            item.classList.add('current');
        }
    });
}

// Zobrazení otázky
function showQuestion() {
    if (gameState.currentLevel >= gameState.questions.length) {
        endGame(true);
        return;
    }

    const question = gameState.questions[gameState.currentLevel];
    gameState.answersLocked = false;

    // Aktualizace UI
    currentQuestionNum.textContent = gameState.currentLevel + 1;
    currentPrizeAmount.textContent = formatMoney(prizeLadder[gameState.currentLevel].amount);
    questionText.textContent = question.question;

    // Zobrazení odpovědí
    answerOptions.forEach((option, index) => {
        option.classList.remove('selected', 'correct', 'wrong', 'disabled', 'eliminated');
        option.querySelector('.answer-text').textContent = question.answers[index];
    });

    updatePrizeLadder();

    // Cinematické efekty
    animateQuestionEntry();
    highlightFinalQuestion();
    addHighStakesEffect();
}

// Kliknutí na odpověď
answerOptions.forEach((option, index) => {
    option.addEventListener('click', () => {
        if (gameState.answersLocked) return;

        // Odstranění předchozího výběru
        answerOptions.forEach(opt => opt.classList.remove('selected'));

        // Označení vybrané odpovědi
        option.classList.add('selected');

        // Zablokování odpovědí
        gameState.answersLocked = true;

        // Kontrola odpovědi po 2 sekundách
        setTimeout(() => {
            checkAnswer(index);
        }, 1500);
    });
});

// Kontrola odpovědi
function checkAnswer(selectedIndex) {
    const question = gameState.questions[gameState.currentLevel];
    const correctIndex = question.correct;

    // Označení správné a špatné odpovědi
    answerOptions[correctIndex].classList.add('correct');

    if (selectedIndex === correctIndex) {
        // Správná odpověď
        playSound('correct');
        showDramaticOverlay(true);

        // Particles efekt na správné odpovědi
        const answerRect = answerOptions[correctIndex].getBoundingClientRect();
        const centerX = answerRect.left + answerRect.width / 2;
        const centerY = answerRect.top + answerRect.height / 2;
        createParticles(centerX, centerY, 40);

        setTimeout(() => {
            gameState.currentLevel++;

            if (gameState.currentLevel >= gameState.questions.length) {
                // Výhra!
                endGame(true);
            } else {
                showQuestion();
            }
        }, 3000);
    } else {
        // Špatná odpověď
        answerOptions[selectedIndex].classList.add('wrong');
        playSound('wrong');
        showDramaticOverlay(false);
        shakeScreen();

        setTimeout(() => {
            endGame(false, correctIndex);
        }, 3000);
    }
}

// Ukončení hry
function endGame(won, correctAnswerIndex = null) {
    let finalAmount = 0;

    if (won) {
        finalAmount = prizeLadder[prizeLadder.length - 1].amount;
        endTitle.textContent = 'GRATULUJEME! JSTE MILIONÁŘ!';
        correctAnswerInfo.style.display = 'none';

        // Vítězné efekty
        createConfetti(150);
        createGoldenRain();

        // Particle exploze
        setTimeout(() => {
            for (let i = 0; i < 5; i++) {
                setTimeout(() => {
                    createParticles(
                        window.innerWidth / 2,
                        window.innerHeight / 2,
                        50
                    );
                }, i * 300);
            }
        }, 500);
    } else {
        // Najít garantovanou částku
        for (let i = gameState.currentLevel - 1; i >= 0; i--) {
            if (prizeLadder[i].guaranteed || i === 0) {
                finalAmount = prizeLadder[i].amount;
                break;
            }
        }

        endTitle.textContent = 'BOHUŽEL, TO NENÍ SPRÁVNĚ';

        if (correctAnswerIndex !== null) {
            const question = gameState.questions[gameState.currentLevel];
            correctAnswerInfo.innerHTML = `
                <p><strong>Správná odpověď byla:</strong></p>
                <p>${['A', 'B', 'C', 'D'][correctAnswerIndex]}: ${question.answers[correctAnswerIndex]}</p>
            `;
            correctAnswerInfo.style.display = 'block';
        }
    }

    finalPrize.textContent = formatMoney(finalAmount);

    // Přepnutí na konečnou obrazovku
    gameScreen.classList.remove('active');
    endScreen.classList.add('active');
}

// Nápovědy
lifelineButtons.forEach(button => {
    button.addEventListener('click', () => {
        const lifeline = button.dataset.lifeline;

        if (gameState.usedLifelines[lifeline] || gameState.answersLocked) {
            return;
        }

        useLifeline(lifeline);
        button.classList.add('used');
        gameState.usedLifelines[lifeline] = true;
    });
});

// Použití nápovědy
function useLifeline(type) {
    const question = gameState.questions[gameState.currentLevel];

    switch(type) {
        case '5050':
            use5050();
            break;
        case 'phone':
            usePhone(question);
            break;
        case 'audience':
            useAudience(question);
            break;
    }
}

// 50:50 - Odstranění 2 špatných odpovědí
function use5050() {
    const question = gameState.questions[gameState.currentLevel];
    const correctIndex = question.correct;
    const wrongIndices = [0, 1, 2, 3].filter(i => i !== correctIndex);

    // Náhodně vybrat 2 špatné odpovědi k odstranění
    const toRemove = [];
    while (toRemove.length < 2) {
        const randomIndex = wrongIndices[Math.floor(Math.random() * wrongIndices.length)];
        if (!toRemove.includes(randomIndex)) {
            toRemove.push(randomIndex);
        }
    }

    toRemove.forEach(index => {
        answerOptions[index].classList.add('eliminated');
    });

    playSound('lifeline');
}

// Zavolat příteli
function usePhone(question) {
    const confidence = 60 + Math.random() * 30; // 60-90% jistota
    const correctAnswer = ['A', 'B', 'C', 'D'][question.correct];

    // Někdy se přítel může zmýlit
    let suggestedAnswer = correctAnswer;
    if (Math.random() > confidence / 100) {
        const wrongAnswers = ['A', 'B', 'C', 'D'].filter(a => a !== correctAnswer);
        suggestedAnswer = wrongAnswers[Math.floor(Math.random() * wrongAnswers.length)];
    }

    modalTitle.textContent = 'Zavolat příteli';
    modalBody.innerHTML = `
        <p>"Ahoj! Myslím si, že správná odpověď je <strong>${suggestedAnswer}</strong>."</p>
        <p>"Jsem si tím jistý asi na ${Math.round(confidence)}%."</p>
    `;

    showModal();
    playSound('lifeline');
}

// Pomoc publika
function useAudience(question) {
    const correctIndex = question.correct;

    // Generování náhodných procent pro publikum
    let percentages = [0, 0, 0, 0];

    // Publikum má tendenci volit správně, ale ne vždy
    const correctPercentage = 40 + Math.random() * 45; // 40-85%
    percentages[correctIndex] = correctPercentage;

    // Rozdělit zbylá procenta mezi ostatní odpovědi
    let remaining = 100 - correctPercentage;
    for (let i = 0; i < 4; i++) {
        if (i !== correctIndex) {
            if (remaining > 0) {
                const share = Math.random() * remaining;
                percentages[i] = share;
                remaining -= share;
            }
        }
    }

    // Poslední odpověď dostane zbytek
    const lastIndex = [0, 1, 2, 3].filter(i => i !== correctIndex && percentages[i] === 0)[0];
    if (lastIndex !== undefined) {
        percentages[lastIndex] = remaining;
    }

    modalTitle.textContent = 'Pomoc publika';
    modalBody.innerHTML = `
        <p>Publikum hlasovalo následovně:</p>
        ${['A', 'B', 'C', 'D'].map((letter, index) => `
            <div class="audience-bar">
                <div class="audience-label">
                    <span>${letter}</span>
                    <span>${Math.round(percentages[index])}%</span>
                </div>
                <div class="audience-progress">
                    <div class="audience-fill" style="width: ${percentages[index]}%">
                    </div>
                </div>
            </div>
        `).join('')}
    `;

    showModal();
    playSound('lifeline');
}

// Modal
function showModal() {
    lifelineModal.classList.add('active');
}

function hideModal() {
    lifelineModal.classList.remove('active');
}

modalClose.addEventListener('click', hideModal);
lifelineModal.addEventListener('click', (e) => {
    if (e.target === lifelineModal) {
        hideModal();
    }
});

// Vzdát se s výhrou
quitBtn.addEventListener('click', () => {
    if (confirm('Opravdu se chcete vzdát s aktuální výhrou?')) {
        let finalAmount = 0;
        if (gameState.currentLevel > 0) {
            finalAmount = prizeLadder[gameState.currentLevel - 1].amount;
        }

        endTitle.textContent = 'ROZHODLI JSTE SE VZDÁT';
        finalPrize.textContent = formatMoney(finalAmount);
        correctAnswerInfo.style.display = 'none';

        gameScreen.classList.remove('active');
        endScreen.classList.add('active');
    }
});

// Spuštění hry
startBtn.addEventListener('click', () => {
    startScreen.classList.remove('active');
    gameScreen.classList.add('active');
    initGame();
    playSound('start');
});

playAgainBtn.addEventListener('click', () => {
    endScreen.classList.remove('active');
    gameScreen.classList.add('active');
    initGame();
    playSound('start');
});

// Pomocné funkce
function formatMoney(amount) {
    return new Intl.NumberFormat('cs-CZ', {
        style: 'currency',
        currency: 'CZK',
        minimumFractionDigits: 0
    }).format(amount);
}

// Zvuky (jednoduché beep tóny pomocí Web Audio API)
function playSound(type) {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        switch(type) {
            case 'correct':
                oscillator.frequency.value = 800;
                gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
                oscillator.start(audioContext.currentTime);
                oscillator.stop(audioContext.currentTime + 0.5);
                break;
            case 'wrong':
                oscillator.frequency.value = 200;
                gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
                oscillator.start(audioContext.currentTime);
                oscillator.stop(audioContext.currentTime + 0.3);
                break;
            case 'lifeline':
                oscillator.frequency.value = 600;
                gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
                oscillator.start(audioContext.currentTime);
                oscillator.stop(audioContext.currentTime + 0.3);
                break;
            case 'start':
                oscillator.frequency.value = 500;
                gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
                oscillator.start(audioContext.currentTime);
                oscillator.stop(audioContext.currentTime + 0.2);
                break;
        }
    } catch (e) {
        // Audio není podporováno
        console.log('Audio not supported');
    }
}

// CINEMATICKÉ EFEKTY

// Vytvoření particles při správné odpovědi
function createParticles(x, y, count = 30) {
    for (let i = 0; i < count; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = x + 'px';
        particle.style.top = y + 'px';

        const angle = (Math.PI * 2 * i) / count;
        const velocity = 2 + Math.random() * 3;
        const distance = 50 + Math.random() * 100;

        particlesContainer.appendChild(particle);

        // Animace particle
        let currentX = x;
        let currentY = y;
        let opacity = 1;
        const animation = setInterval(() => {
            currentX += Math.cos(angle) * velocity;
            currentY += Math.sin(angle) * velocity - 1; // Gravitace
            opacity -= 0.02;

            particle.style.left = currentX + 'px';
            particle.style.top = currentY + 'px';
            particle.style.opacity = opacity;

            if (opacity <= 0) {
                clearInterval(animation);
                particle.remove();
            }
        }, 16);
    }
}

// Vytvoření konfet při výhře
function createConfetti(count = 100) {
    const colors = ['#FFD700', '#FF8C00', '#00FF41', '#0095FF', '#8A2BE2'];

    for (let i = 0; i < count; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = Math.random() * window.innerWidth + 'px';
        confetti.style.top = -20 + 'px';
        confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.width = (5 + Math.random() * 10) + 'px';
        confetti.style.height = (5 + Math.random() * 10) + 'px';
        confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '0';

        particlesContainer.appendChild(confetti);

        // Animace konfety
        let y = -20;
        let x = parseFloat(confetti.style.left);
        let rotation = 0;
        let velocityY = 2 + Math.random() * 3;
        let velocityX = (Math.random() - 0.5) * 2;
        let opacity = 1;

        const animation = setInterval(() => {
            y += velocityY;
            x += velocityX;
            rotation += 5;
            opacity -= 0.005;

            confetti.style.top = y + 'px';
            confetti.style.left = x + 'px';
            confetti.style.transform = `rotate(${rotation}deg)`;
            confetti.style.opacity = opacity;

            if (y > window.innerHeight || opacity <= 0) {
                clearInterval(animation);
                confetti.remove();
            }
        }, 16);
    }
}

// Zlatý déšť při výhře milionu
function createGoldenRain() {
    goldenRain.style.display = 'block';
    goldenRain.innerHTML = '';

    for (let i = 0; i < 50; i++) {
        const drop = document.createElement('div');
        drop.className = 'golden-drop';
        drop.style.left = Math.random() * 100 + '%';
        drop.style.animationDelay = Math.random() * 2 + 's';
        drop.style.animationDuration = (1 + Math.random()) + 's';
        goldenRain.appendChild(drop);
    }

    setTimeout(() => {
        goldenRain.style.display = 'none';
    }, 5000);
}

// Dramatický overlay efekt
function showDramaticOverlay(isCorrect) {
    dramaticOverlay.className = 'dramatic-overlay';
    dramaticOverlay.classList.add(isCorrect ? 'correct' : 'wrong');

    setTimeout(() => {
        dramaticOverlay.className = 'dramatic-overlay';
    }, 2000);
}

// Screen shake efekt
function shakeScreen() {
    gameScreen.classList.add('shake');
    setTimeout(() => {
        gameScreen.classList.remove('shake');
    }, 500);
}

// Vytvoření hvězd v pozadí
function createStars(count = 50) {
    const background = document.querySelector('.background');

    for (let i = 0; i < count; i++) {
        const star = document.createElement('div');
        star.className = 'star';
        star.style.left = Math.random() * 100 + '%';
        star.style.top = Math.random() * 100 + '%';
        star.style.animationDelay = Math.random() * 3 + 's';
        background.appendChild(star);
    }
}

// Dramatické vstupy pro otázky a odpovědi
function animateQuestionEntry() {
    questionContainer.classList.add('entering');

    setTimeout(() => {
        questionContainer.classList.remove('entering');
    }, 1000);

    answerOptions.forEach((option, index) => {
        option.classList.add('entering');
        setTimeout(() => {
            option.classList.remove('entering');
        }, 800 + (index * 200));
    });
}

// Zvýraznění finální otázky
function highlightFinalQuestion() {
    if (gameState.currentLevel === 14) {
        questionContainer.classList.add('final-question');
        answerOptions.forEach(option => {
            option.parentElement.classList.add('million-question');
        });
    } else {
        questionContainer.classList.remove('final-question');
        answerOptions.forEach(option => {
            option.parentElement.classList.remove('million-question');
        });
    }
}

// Nervózní efekt při vysokých částkách
function addHighStakesEffect() {
    if (gameState.currentLevel >= 10) {
        document.querySelector('.answers-container').classList.add('high-stakes');
    } else {
        document.querySelector('.answers-container').classList.remove('high-stakes');
    }
}

// Inicializace při načtení stránky
document.addEventListener('DOMContentLoaded', () => {
    createPrizeLadder();
    createStars(100);
});
