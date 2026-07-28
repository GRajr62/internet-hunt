/*****************************************************************
 *
 * Internet Hunt V3
 * Presenter Engine
 *
 *****************************************************************/

/* ==========================================================
   DOM REFERENCES
========================================================== */

const screens = {
    welcome: document.getElementById("welcome-screen"),
    round: document.getElementById("round-screen"),
    quiz: document.getElementById("quiz-screen"),
    finish: document.getElementById("finish-screen")
};

const ui = {

    roundNumber: document.getElementById("roundNumber"),
    roundTitle: document.getElementById("roundTitle"),
    roundDescription: document.getElementById("roundDescription"),

    question: document.getElementById("question"),
    answer: document.getElementById("answer"),
    image: document.getElementById("questionImage"),
    chaosImage: document.getElementById("chaosImage"),
    chaosImageContainer: document.getElementById("chaosImageContainer"),

    roundBadge: document.getElementById("roundBadge"),
    questionCount: document.getElementById("questionCount"),

    progressBar: document.getElementById("progressBar"),

    timerText: document.getElementById("timerText"),
    timerCircle: document.getElementById("timerCircle"),

    startButton: document.getElementById("startBtn"),
    beginButton: document.getElementById("beginRoundBtn"),

    nextButton: document.getElementById("nextBtn"),
    previousButton: document.getElementById("prevBtn"),

    timerButton: document.getElementById("timerBtn"),

    restartButton: document.getElementById("restartBtn"),
    revealContainer: document.getElementById("revealContainer")

};


/* ==========================================================
   APPLICATION STATE
========================================================== */

let currentRound = 0;
let currentQuestion = 0;

let revealState = false;

let timer = null;
let secondsLeft = 30;

let totalQuestions = 0;
let answeredQuestions = 0;


/* ==========================================================
   TIMER CONSTANTS
========================================================== */

const TIMER_RADIUS = 78;

const TIMER_CIRCUMFERENCE =
    2 * Math.PI * TIMER_RADIUS;


/* ==========================================================
   SETTINGS
========================================================== */

const SETTINGS = {

    AUTO_START_TIMER: true,

    AUTO_REVEAL: true,

    SHOW_CONFETTI: true,

    ENABLE_SOUNDS: true

};


/* ==========================================================
   INITIALISE
========================================================== */

window.addEventListener(
    "DOMContentLoaded",
    initialiseQuiz
);

function initialiseQuiz() {
    calculateQuestionCount();

    bindEvents();

    preloadImages();

    showScreen("welcome");
}


/* ==========================================================
   EVENT BINDINGS
========================================================== */

function bindEvents() {

    ui.startButton.addEventListener(
        "click",
        showCurrentRoundIntro
    );

    ui.beginButton.addEventListener(
        "click",
        beginCurrentRound
    );

    ui.nextButton.addEventListener(
        "click",
        nextQuestion
    );

    ui.previousButton.addEventListener(
        "click",
        previousQuestion
    );

    ui.timerButton.addEventListener(
        "click",
        restartTimer
    );

    ui.restartButton.addEventListener(
        "click",
        restartQuiz
    );

    document.addEventListener(
        "keydown",
        keyboardShortcuts
    );

}


/* ==========================================================
   SCREEN MANAGER
========================================================== */

function showScreen(screenName) {

    Object.values(screens).forEach(screen =>
        screen.classList.remove("active")
    );

    screens[screenName].classList.add("active");

}


/* ==========================================================
   QUIZ HELPERS
========================================================== */

function calculateQuestionCount() {

    totalQuestions = 0;

    quiz.forEach(round => {
        totalQuestions += round.questions.length;
    });

}

function getCurrentRound() {
    return quiz[currentRound];
}

function getCurrentQuestion() {
    return getCurrentRound().questions[currentQuestion];
}


/* ==========================================================
   ROUND INTRO
========================================================== */

function showCurrentRoundIntro() {

    stopTimer();

    const round = getCurrentRound();

    ui.roundNumber.textContent =
        `ROUND ${currentRound + 1}`;

    ui.roundTitle.textContent =
        round.title;

    ui.roundDescription.textContent =
        round.description;

    showScreen("round");

}

/* ==========================================================
   BEGIN ROUND
========================================================== */

function beginCurrentRound() {
    currentQuestion = 0;

    loadQuestion();

    showScreen("quiz");
}


/* ==========================================================
   LOAD QUESTION
========================================================== */

function loadQuestion() {
    stopTimer();

    const round = getCurrentRound();
    const question = getCurrentQuestion();

    revealState = false;

    ui.roundBadge.textContent = round.title;

    ui.questionCount.textContent =
        `Question ${currentQuestion + 1} / ${round.questions.length}`;

    ui.question.innerHTML = question.question;

    ui.answer.innerHTML = question.answer;
    ui.revealContainer.classList.add("hidden");

    ui.answer.classList.add("hidden");

    ui.nextButton.textContent = "Reveal Answer";

    // Hide logo by default
    ui.image.style.display = "none";
    ui.image.removeAttribute("src");

    ui.chaosImageContainer.classList.add("hidden");
    ui.chaosImage.removeAttribute("src");


    // Chaos question with always-visible image
    if (question.type === "chaos-image") {
        ui.chaosImage.src = question.image;
        ui.chaosImageContainer.classList.remove("hidden");
    }

    // Only prepare logo for Round 2 (Logo Challenge)
    if (currentRound === 1 && question.image) {
        ui.image.src = question.image;
        ui.image.style.display = "block";
    }

    updateProgressBar();

    animateQuestion();

    showHostNote();

    resetTimer(round.time || 30);

    if (SETTINGS.AUTO_START_TIMER) {
        startTimer();
    }
}


/* ==========================================================
   REVEAL ANSWER
========================================================== */

function revealAnswer() {
    if (revealState)
        return;

    stopTimer();

    revealState = true;
    // Show the answer for every round
    ui.answer.classList.remove("hidden");

    // Show logo only during Logo Challenge (Round 2)
    if (currentRound === 1) {
        ui.revealContainer.classList.remove("hidden");

        ui.revealContainer.classList.remove("pop");

        void ui.revealContainer.offsetWidth;

        ui.revealContainer.classList.add("pop");
    }

    ui.nextButton.textContent = "Next →";

    answeredQuestions++;

    if (SETTINGS.ENABLE_SOUNDS) {
        playSound("reveal");
    }
}


/* ==========================================================
   NEXT QUESTION
========================================================== */

function nextQuestion() {
    /*
        Smart Button

        Hidden Answer
              ↓
          Reveal

        Visible Answer
              ↓
       Next Question
    */

    if (!revealState) {
        revealAnswer();
        return;
    }

    const round = getCurrentRound();

    currentQuestion++;

    if (currentQuestion >= round.questions.length) {
        currentRound++;

        if (currentRound >= quiz.length) {
            finishQuiz();
            return;
        }

        currentQuestion = 0;

        showCurrentRoundIntro();

        return;
    }

    loadQuestion();
}


/* ==========================================================
   PREVIOUS QUESTION
========================================================== */

function previousQuestion() {
    stopTimer();

    if (currentQuestion > 0) {
        currentQuestion--;

        loadQuestion();

        return;
    }

    if (currentRound > 0) {
        currentRound--;

        currentQuestion =
            getCurrentRound().questions.length - 1;

        loadQuestion();
    }
}


/* ==========================================================
   FINISH QUIZ
========================================================== */

function finishQuiz() {
    stopTimer();

    showScreen("finish");

    const total =
        document.getElementById("finalTotal");

    if (total) {
        total.textContent =
            `${answeredQuestions} Answers Revealed`;
    }

    if (SETTINGS.SHOW_CONFETTI) {
        launchConfetti();
    }

    if (SETTINGS.ENABLE_SOUNDS) {
        playSound("finish");
    }
}


/* ==========================================================
   RESTART QUIZ
========================================================== */

function restartQuiz() {
    stopTimer();

    currentRound = 0;
    currentQuestion = 0;

    answeredQuestions = 0;

    revealState = false;

    updateProgressBar();

    showScreen("welcome");
}

/* ==========================================================
   TIMER ENGINE
========================================================== */

function resetTimer(seconds = 30) {
    stopTimer();

    secondsLeft = seconds;

    ui.timerText.textContent = secondsLeft;

    ui.timerCircle.style.strokeDasharray =
        TIMER_CIRCUMFERENCE;

    ui.timerCircle.style.strokeDashoffset = 0;

    updateTimerCircle();

    setTimerColor();
}


/* ==========================================================
   START TIMER
========================================================== */

function startTimer() {
    stopTimer();

    const totalTime = secondsLeft;

    timer = setInterval(() => {
        secondsLeft--;

        if (secondsLeft < 0) {
            secondsLeft = 0;
        }

        ui.timerText.textContent = secondsLeft;

        updateTimerCircle();

        setTimerColor();

        if (secondsLeft === 0) {
            stopTimer();

            ui.timerText.textContent = "⏰";

            flashTimer();

            if (SETTINGS.AUTO_REVEAL) {
                revealAnswer();
            }
        }

    }, 1000);
}


/* ==========================================================
   STOP TIMER
========================================================== */

function stopTimer() {
    if (timer !== null) {
        clearInterval(timer);

        timer = null;
    }
}


/* ==========================================================
   RESTART TIMER
========================================================== */

function restartTimer() {
    const round = getCurrentRound();

    resetTimer(round.time || 30);

    startTimer();
}


/* ==========================================================
   TIMER CIRCLE
========================================================== */

function updateTimerCircle() {
    const round = getCurrentRound();

    const total =
        round.time || 30;

    const percent =
        secondsLeft / total;

    const offset =
        TIMER_CIRCUMFERENCE *
        (1 - percent);

    ui.timerCircle.style.strokeDashoffset =
        offset;
}


/* ==========================================================
   TIMER COLOUR
========================================================== */

function setTimerColor() {
    let colour = "#22c55e";

    if (secondsLeft <= 10) {
        colour = "#ef4444";
    } else if (secondsLeft <= 20) {
        colour = "#facc15";
    }

    ui.timerCircle.style.stroke = colour;
}


/* ==========================================================
   TIMER FINISHED ANIMATION
========================================================== */

function flashTimer() {
    ui.timerCircle.classList.remove("pulse");

    void ui.timerCircle.offsetWidth;

    ui.timerCircle.classList.add("pulse");

    setTimeout(() => {
        ui.timerCircle.classList.remove("pulse");
    }, 1000);
}


/* ==========================================================
   PROGRESS BAR
========================================================== */

function updateProgressBar() {
    let completed = 0;

    for (let i = 0; i < currentRound; i++) {
        completed += quiz[i].questions.length;
    }

    completed += currentQuestion + 1;

    const percent =
        (completed / totalQuestions) * 100;

    ui.progressBar.style.width =
        percent + "%";
}

/* ==========================================================
   KEYBOARD SHORTCUTS
========================================================== */

function keyboardShortcuts(e) {
    // Ignore shortcuts while typing
    const tag = document.activeElement?.tagName;

    if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        document.activeElement?.isContentEditable
    ) {
        return;
    }

    switch (e.key) {
        case "ArrowRight":
        case "Enter":
            e.preventDefault();
            nextQuestion();
            break;

        case "ArrowLeft":
            e.preventDefault();
            previousQuestion();
            break;

        case " ":
            e.preventDefault();

            if (revealState) {
                nextQuestion();
            } else {
                revealAnswer();
            }

            break;

        case "t":
        case "T":
            restartTimer();
            break;

        case "f":
        case "F":
            toggleFullscreen();
            break;

        case "r":
        case "R":
            showCurrentRoundIntro();
            break;

        case "Escape":
            stopTimer();
            break;
    }
}


/* ==========================================================
   FULLSCREEN
========================================================== */

async function toggleFullscreen() {
    try {
        if (!document.fullscreenElement) {
            await document.documentElement.requestFullscreen();
        } else {
            await document.exitFullscreen();
        }
    } catch (err) {
        console.warn("Fullscreen failed.", err);
    }
}


/* ==========================================================
   QUESTION ANIMATION
========================================================== */

function animateQuestion() {
    const card =
        document.querySelector(".question-card");

    if (!card)
        return;

    card.classList.remove("fade");

    void card.offsetWidth;

    card.classList.add("fade");
}


/* ==========================================================
   IMAGE PRELOADER
========================================================== */

function preloadImages() {
    quiz.forEach(round => {
        round.questions.forEach(question => {
            if (question.image) {
                const img = new Image();
                img.src = question.image;
            } {
                const img = new Image();
                img.src = question.image;
            }
        });
    });
}


/* ==========================================================
   SOUND EFFECTS
========================================================== */

const sounds = {
    reveal: document.getElementById("soundReveal"),
    finish: document.getElementById("soundFinish"),
    timer: document.getElementById("soundTimer")
};

function playSound(name) {
    if (!SETTINGS.ENABLE_SOUNDS)
        return;

    const sound = sounds[name];

    if (!sound)
        return;

    sound.pause();

    sound.currentTime = 0;

    sound.play().catch(() => {});
}


/* ==========================================================
   PRESENTER MESSAGE
========================================================== */

function presenterMessage(text) {
    const box =
        document.getElementById("presenterMessage");

    if (!box || !text)
        return;

    box.textContent = text;

    box.classList.add("show");

    clearTimeout(box.timer);

    box.timer = setTimeout(() => {
        box.classList.remove("show");
    }, 2500);
}


/* ==========================================================
   HOST NOTES
========================================================== */

function showHostNote() {
    const question =
        getCurrentQuestion();

    if (!question.note)
        return;

    presenterMessage(question.note);
}


/* ==========================================================
   IMAGE ZOOM
========================================================== */

if (ui.image) {
    ui.image.addEventListener("click", () => {
        if (ui.image.style.display === "none")
            return;

        const overlay =
            document.createElement("div");

        overlay.className = "image-overlay";

        const img =
            document.createElement("img");

        img.src = ui.image.src;

        overlay.appendChild(img);

        overlay.addEventListener("click", () => {
            overlay.remove();
        });

        document.body.appendChild(overlay);
    });
}


/* ==========================================================
   CONFETTI
========================================================== */

function launchConfetti() {
    const canvas =
        document.getElementById("confetti");

    if (!canvas)
        return;

    const ctx =
        canvas.getContext("2d");

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = [];

    for (let i = 0; i < 180; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: -Math.random() * canvas.height,
            r: Math.random() * 7 + 3,
            dx: Math.random() * 6 - 3,
            dy: Math.random() * 5 + 2,
            c: `hsl(${Math.random()*360},80%,60%)`
        });
    }

    let frame = 0;

    function animate() {
        frame++;

        ctx.clearRect(
            0,
            0,
            canvas.width,
            canvas.height
        );

        particles.forEach(p => {
            p.x += p.dx;
            p.y += p.dy;

            ctx.beginPath();
            ctx.fillStyle = p.c;
            ctx.arc(
                p.x,
                p.y,
                p.r,
                0,
                Math.PI * 2
            );
            ctx.fill();
        });

        if (frame < 240) {
            requestAnimationFrame(animate);
        } else {
            ctx.clearRect(
                0,
                0,
                canvas.width,
                canvas.height
            );
        }
    }

    animate();
}


/* ==========================================================
   QUIZ STATISTICS
========================================================== */

function getQuizStats() {
    return {
        round: currentRound + 1,
        question: currentQuestion + 1,
        revealed: answeredQuestions,
        totalQuestions
    };
}


/* ==========================================================
   WINDOW EVENTS
========================================================== */

window.addEventListener("beforeunload", stopTimer);

window.addEventListener("resize", () => {
    updateProgressBar();
});


/* ==========================================================
   DEBUG HELPERS
========================================================== */

window.quizStats = getQuizStats;


/* ==========================================================
   READY
========================================================== */

console.log(
    "%cInternet Hunt Presenter Ready",
    "color:#38bdf8;font-size:18px;font-weight:bold"
);

console.table({
    "→": "Reveal / Next",
    "←": "Previous",
    "Space": "Reveal / Next",
    "T": "Restart Timer",
    "F": "Fullscreen",
    "R": "Round Intro",
    "Esc": "Stop Timer"
});

/* ==========================================================
   END OF FILE
========================================================== */