let r = 0,
    q = 0,
    s = 30,
    t;

const round = document.getElementById("round");
const count = document.getElementById("count");
const question = document.getElementById("question");
const answer = document.getElementById("answer");
const timer = document.getElementById("timer");
// ----------------------
// Load Current Question
// ----------------------
function load() {

    round.textContent = quiz[r].title;

    count.textContent = `Question ${q + 1} / ${quiz[r].questions.length}`;

    question.textContent = quiz[r].questions[q].question;

    answer.textContent = "✅ " + quiz[r].questions[q].answer;

    answer.classList.add("hidden");

    clearInterval(t);

    s = quiz[r].timer;

    timer.textContent = s;

    timer.style.background = "#2563EB";

    updateProgress();

}

// ----------------------
// Progress Bar
// ----------------------
function updateProgress() {

    let totalQuestions = 0;

    quiz.forEach(round => {
        totalQuestions += round.questions.length;
    });

    let completed = 0;

    for (let i = 0; i < r; i++) {
        completed += quiz[i].questions.length;
    }

    completed += q + 1;

    const percent = (completed / totalQuestions) * 100;

    document.getElementById("progress-fill").style.width = percent + "%";

}

// ----------------------
// Reveal Answer
// ----------------------
function reveal() {

    answer.classList.remove("hidden");

}

// ----------------------
// Next Question
// ----------------------
function nextQ() {

    if (q < quiz[r].questions.length - 1) {

        q++;

    } else if (r < quiz.length - 1) {

        r++;
        q = 0;

    } else {

        alert("🎉 Quiz Completed!");
        return;

    }

    load();

}

// ----------------------
// Previous Question
// ----------------------
function prevQ() {

    if (q > 0) {

        q--;

    } else if (r > 0) {

        r--;

        q = quiz[r].questions.length - 1;

    }

    load();

}

// ----------------------
// Timer
// ----------------------
function startTimer() {

    clearInterval(t);

    t = setInterval(() => {

        s--;

        timer.textContent = s;

        if (s > 10) {

            timer.style.background = "#2563EB";

        } else if (s > 5) {

            timer.style.background = "#F59E0B";

        } else {

            timer.style.background = "#DC2626";

        }

        if (s <= 0) {

            clearInterval(t);

            timer.textContent = "⏰";

            timer.style.background = "#DC2626";

        }

    }, 1000);

}

// ----------------------
// Initial Screen
// ----------------------
document.getElementById("quiz-screen").classList.add("hidden");

// ----------------------
// Start Quiz
// ----------------------
document.getElementById("start-btn").addEventListener("click", () => {

    document.getElementById("welcome-screen").classList.add("hidden");

    document.getElementById("quiz-screen").classList.remove("hidden");

    load();

});

// ----------------------
// Keyboard Shortcuts
// ----------------------
document.addEventListener("keydown", (e) => {

    switch (e.key) {

        case "ArrowRight":
            nextQ();
            break;

        case "ArrowLeft":
            prevQ();
            break;

        case " ":
            e.preventDefault();
            reveal();
            break;

        case "t":
        case "T":
            startTimer();
            break;

    }

});