/*****************************************************************
 *
 * Internet Hunt V2
 * Presenter Engine
 *
 * Author: ChatGPT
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

    roundBadge: document.getElementById("roundBadge"),

    questionCount: document.getElementById("questionCount"),

    progress: document.getElementById("progressBar"),

    timerText: document.getElementById("timerText"),

    timerCircle: document.getElementById("timerCircle"),

    revealButton: document.getElementById("revealBtn"),

    nextButton: document.getElementById("nextBtn"),

    prevButton: document.getElementById("prevBtn"),

    timerButton: document.getElementById("timerBtn"),

    beginButton: document.getElementById("beginRoundBtn"),

    startButton: document.getElementById("startBtn"),

    restartButton: document.getElementById("restartBtn")
};


/* ==========================================================
   QUIZ STATE
========================================================== */

let currentRound = 0;

let currentQuestion = 0;

let timer = null;

let secondsLeft = 30;

let totalQuestions = 0;

let answeredQuestions = 0;

let revealState = false;


/* ==========================================================
   TIMER CONSTANTS
========================================================== */

const TIMER_RADIUS = 78;

const TIMER_CIRCUMFERENCE =
    2 * Math.PI * TIMER_RADIUS;


/* ==========================================================
   INITIALIZE
========================================================== */

window.addEventListener(
    "DOMContentLoaded",
    initialiseQuiz
);


/* ==========================================================
   INITIAL SETUP
========================================================== */

function initialiseQuiz() {

    calculateQuestionCount();

    bindEvents();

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

    ui.revealButton.addEventListener(
        "click",
        revealAnswer
    );

    ui.nextButton.addEventListener(
        "click",
        nextQuestion
    );

    ui.prevButton.addEventListener(
        "click",
        previousQuestion
    );

    ui.timerButton.addEventListener(
        "click",
        startTimer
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

function showScreen(name) {

    Object.values(screens).forEach(screen => {
        screen.classList.remove("active");
    });

    screens[name].classList.add("active");

}


/* ==========================================================
   QUESTION COUNT
========================================================== */

function calculateQuestionCount() {

    totalQuestions = 0;

    quiz.forEach(round => {
        totalQuestions += round.questions.length;
    });

}


/* ==========================================================
   ROUND INTRO
========================================================== */

function showCurrentRoundIntro() {

    const round = quiz[currentRound];

    ui.roundNumber.innerText =
        `ROUND ${currentRound + 1}`;

    ui.roundTitle.innerText =
        round.title;

    ui.roundDescription.innerText =
        round.description;

    showScreen("round");

}


/* ==========================================================
   BEGIN ROUND
========================================================== */

function beginCurrentRound() {

    loadQuestion();

    showScreen("quiz");

}


/* ==========================================================
   LOAD QUESTION
========================================================== */

 {

    const round =
        quiz[currentRound];

    const question =
        round.questions[currentQuestion];

    revealState = false;

    ui.answer.classList.add("hidden");

    ui.nextBtn.innerText = "Reveal";

    ui.question.innerHTML =
        question.question;

    ui.answer.innerHTML =
        question.answer;
function loadQuestion()
    ui.roundBadge.innerHTML =
        round.title;

    ui.questionCount.innerHTML =
        `Question ${currentQuestion + 1} / ${round.questions.length}`;

    if (question.type === "image") {

        ui.image.src = question.image;

        ui.image.style.display = "block";

    } else {

        ui.image.style.display = "none";

    }

    resetTimer(round.time);

    updateProgressBar();

}

/* ==========================================================
   REVEAL ANSWER
========================================================== */

function revealAnswer() {
    stopTimer();
    if (revealState)
        return;

    revealState = true;

    ui.answer.classList.remove("hidden");
    ui.nextBtn.innerText = "Next →";

    ui.answer.classList.add("fade");

    answeredQuestions++;
}


/* ==========================================================
   NEXT QUESTION
========================================================== */

function nextQuestion()
{
    // If answer hasn't been revealed yet,
    // reveal it instead of moving forward.
    if (!revealState)
    {
        revealAnswer();
        return;
    }

    const round = getCurrentRound();

    currentQuestion++;

    if (currentQuestion >= round.questions.length)
    {
        currentRound++;

        if (currentRound >= quiz.length)
        {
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
            quiz[currentRound].questions.length - 1;

        loadQuestion();
    }
}


/* ==========================================================
   FINISH QUIZ
========================================================== */

function finishQuiz() {
    showScreen("finish");

    const total =
        document.getElementById("finalTotal");

    if (total) {
        total.innerHTML =
            `${answeredQuestions} Answers Revealed`;
    }
}


/* ==========================================================
   RESTART
========================================================== */

function restartQuiz() {
    stopTimer();

    currentRound = 0;

    currentQuestion = 0;

    answeredQuestions = 0;

    revealState = false;

    showScreen("welcome");

    updateProgressBar();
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

    ui.progress.style.width =
        percent + "%";
}


/* ==========================================================
   ROUND COMPLETE CHECK
========================================================== */

function isRoundComplete() {
    return (
        currentQuestion >=
        quiz[currentRound].questions.length - 1
    );
}


/* ==========================================================
   CURRENT QUESTION
========================================================== */

function getCurrentQuestion() {
    return quiz[currentRound]
        .questions[currentQuestion];
}


/* ==========================================================
   CURRENT ROUND
========================================================== */

function getCurrentRound() {
    return quiz[currentRound];
}


/* ==========================================================
   SHOW IMAGE
========================================================== */

function displayImage(imagePath) {
    ui.image.src = imagePath;

    ui.image.style.display = "block";
}


/* ==========================================================
   HIDE IMAGE
========================================================== */

function hideImage() {
    ui.image.style.display = "none";
}


/* ==========================================================
   ENABLE BUTTONS
========================================================== */

function enableButtons() {
    ui.nextButton.disabled = false;
    ui.prevButton.disabled = false;
    ui.revealButton.disabled = false;
}


/* ==========================================================
   DISABLE BUTTONS
========================================================== */

function disableButtons() {
    ui.nextButton.disabled = true;
    ui.prevButton.disabled = true;
    ui.revealButton.disabled = true;
}


/* ==========================================================
   UPDATE QUESTION HEADER
========================================================== */

function updateQuestionHeader() {
    const round = getCurrentRound();

    ui.roundBadge.innerText =
        round.title;

    ui.questionCount.innerText =
        `Question ${currentQuestion + 1} of ${round.questions.length}`;
}


/* ==========================================================
   LOAD CURRENT STATE
========================================================== */

function refreshQuestion() {
    const q = getCurrentQuestion();

    updateQuestionHeader();

    ui.question.innerHTML =
        q.question;

    ui.answer.innerHTML =
        q.answer;

    ui.answer.classList.add("hidden");

    revealState = false;

    if (q.type === "image") {
        displayImage(q.image);
    } else {
        hideImage();
    }

    updateProgressBar();
}


/* ==========================================================
   GO TO ROUND
========================================================== */

function goToRound(index) {
    if (index < 0)
        return;

    if (index >= quiz.length)
        return;

    currentRound = index;

    currentQuestion = 0;

    showCurrentRoundIntro();
}


/* ==========================================================
   GO TO QUESTION
========================================================== */

function goToQuestion(index) {
    const round = getCurrentRound();

    if (index < 0)
        return;

    if (index >= round.questions.length)
        return;

    currentQuestion = index;

    loadQuestion();
}

/* ==========================================================
   TIMER ENGINE
========================================================== */

function resetTimer(seconds) {
    stopTimer();

    secondsLeft = seconds;

    ui.timerText.innerHTML = secondsLeft;

    ui.timerCircle.style.strokeDasharray =
        TIMER_CIRCUMFERENCE;

    ui.timerCircle.style.strokeDashoffset = 0;

    setTimerColor("green");
}


/* ==========================================================
   START TIMER
========================================================== */

function startTimer() {
    stopTimer();

    const maxTime = secondsLeft;

    timer = setInterval(() => {

        secondsLeft--;

        ui.timerText.innerHTML = secondsLeft;

        const progress =
            (maxTime - secondsLeft) / maxTime;

        const offset =
            TIMER_CIRCUMFERENCE * progress;

        ui.timerCircle.style.strokeDashoffset =
            offset;

        updateTimerColour();

        if (secondsLeft <= 0) {
            stopTimer();

            ui.timerText.innerHTML = "⏰";

            flashTimer();

            revealAnswer();
        }

    }, 1000);

}


/* ==========================================================
   STOP TIMER
========================================================== */

function stopTimer() {
    if (timer) {
        clearInterval(timer);

        timer = null;
    }
}


/* ==========================================================
   TIMER COLOUR
========================================================== */

function updateTimerColour() {

    if (secondsLeft <= 10) {
        setTimerColor("red");
    } else if (secondsLeft <= 20) {
        setTimerColor("yellow");
    } else {
        setTimerColor("green");
    }

}


/* ==========================================================
   APPLY TIMER COLOUR
========================================================== */

function setTimerColor(colour) {

    switch (colour) {

        case "green":

            ui.timerCircle.style.stroke =
                "#22c55e";

            break;

        case "yellow":

            ui.timerCircle.style.stroke =
                "#facc15";

            break;

        case "red":

            ui.timerCircle.style.stroke =
                "#ef4444";

            break;

    }

}


/* ==========================================================
   TIMER FINISHED
========================================================== */

function flashTimer() {

    ui.timerCircle.classList.add("pulse");

    setTimeout(() => {

        ui.timerCircle.classList.remove("pulse");

    }, 1200);

}


/* ==========================================================
   KEYBOARD SHORTCUTS
========================================================== */

function keyboardShortcuts(e) {

    switch (e.key) {

        case "ArrowRight":

            nextQuestion();

            break;

        case "ArrowLeft":

            previousQuestion();

            break;

        case " ":

            e.preventDefault();

            revealAnswer();

            break;

        case "t":

        case "T":

            startTimer();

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

function toggleFullscreen() {

    if (!document.fullscreenElement) {

        document.documentElement.requestFullscreen();

    } else {

        document.exitFullscreen();

    }

}


/* ==========================================================
   FADE ANIMATION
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
   LOAD WITH ANIMATION
========================================================== */

const originalLoadQuestion = loadQuestion;

loadQuestion = function() {

    originalLoadQuestion();

    animateQuestion();

};


/* ==========================================================
   PRELOAD IMAGES
========================================================== */

function preloadImages() {

    quiz.forEach(round => {

        round.questions.forEach(question => {

            if (question.type === "image") {

                const img = new Image();

                img.src = question.image;

            }

        });

    });

}


/* ==========================================================
   INITIAL PRELOAD
========================================================== */

preloadImages();


/* ==========================================================
   BEFORE UNLOAD
========================================================== */

window.addEventListener("beforeunload", () => {

    stopTimer();

});


/* ==========================================================
   RESIZE HANDLER
========================================================== */

window.addEventListener("resize", () => {

    updateProgressBar();

});

/* ==========================================================
   PRESENTER HELPERS
========================================================== */

function presenterMessage(text) {
    const el = document.getElementById("presenterMessage");

    if (!el) return;

    el.innerText = text;

    el.classList.add("show");

    setTimeout(() => {
        el.classList.remove("show");
    }, 2500);
}


/* ==========================================================
   SOUND EFFECTS
========================================================== */

const sounds = {

    reveal: document.getElementById("soundReveal"),

    timer: document.getElementById("soundTimer"),

    finish: document.getElementById("soundFinish")

};

function playSound(name) {
    if (!sounds[name]) return;

    sounds[name].currentTime = 0;

    sounds[name].play().catch(() => {});
}


/* ==========================================================
   OVERRIDE REVEAL
========================================================== */

const oldReveal = revealAnswer;

revealAnswer = function() {

    oldReveal();

    playSound("reveal");

}


/* ==========================================================
   OVERRIDE FINISH
========================================================== */

const oldFinish = finishQuiz;

finishQuiz = function() {

    playSound("finish");

    launchConfetti();

    oldFinish();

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

    canvas.width =
        window.innerWidth;

    canvas.height =
        window.innerHeight;

    const pieces = [];

    for (let i = 0; i < 200; i++) {

        pieces.push({

            x: Math.random() * canvas.width,

            y: -Math.random() * canvas.height,

            r: Math.random() * 8 + 4,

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

        pieces.forEach(p => {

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

        if (frame < 250) {

            requestAnimationFrame(
                animate
            );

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
   IMAGE ZOOM
========================================================== */

ui.image.addEventListener(
    "click",
    () => {

        if (ui.image.style.display === "none")
            return;

        const overlay =
            document.createElement("div");

        overlay.className = "image-overlay";

        const img =
            document.createElement("img");

        img.src = ui.image.src;

        overlay.appendChild(img);

        document.body.appendChild(
            overlay
        );

        overlay.onclick = () => {

            overlay.remove();

        };

    }
);


/* ==========================================================
   HOST NOTES
========================================================== */

function getHostNote() {

    const q = getCurrentQuestion();

    return q.note || "";

}

function showHostNote() {

    const note = getHostNote();

    if (note === "")
        return;

    presenterMessage(note);

}


/* ==========================================================
   QUESTION STATISTICS
========================================================== */

function getQuizStats() {

    return {

        round: currentRound + 1,

        question: currentQuestion + 1,

        totalQuestions,

        revealed: answeredQuestions

    };

}


/* ==========================================================
   DEBUG
========================================================== */

window.quizStats =
    getQuizStats;

window.quiz =
    quiz;


/* ==========================================================
   PRINT SHORTCUT
========================================================== */

document.addEventListener(
    "keydown",
    e => {

        if (
            e.ctrlKey &&
            e.key === "p"
        ) {

            e.preventDefault();

            console.table(
                getQuizStats()
            );

        }

    }
);


/* ==========================================================
   AUTO START TIMER (OPTIONAL)
========================================================== */

const AUTO_START_TIMER = true;

const oldLoad = loadQuestion;

loadQuestion = function() {

    oldLoad();

    if (AUTO_START_TIMER) {

        startTimer();

    }

};


/* ==========================================================
   READY
========================================================== */

console.log(
    "%cInternet Hunt V2 Ready",
    "color:#38bdf8;font-size:18px;font-weight:bold"
);

console.log(
    "Keyboard Shortcuts:"
);

console.log(
    "→ Next"
);

console.log(
    "← Previous"
);

console.log(
    "Space Reveal"
);

console.log(
    "T Timer"
);

console.log(
    "F Fullscreen"
);

console.log(
    "Ctrl+P Stats"
);

/* ==========================================================
   END OF FILE
========================================================== */