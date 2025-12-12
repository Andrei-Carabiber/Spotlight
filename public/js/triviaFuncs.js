
// Trivia Quiz
// Global variable for quiz score
globalThis.triviaScore = 0;

// Randomize options order
function shuffle(arr) {
    return arr.slice().sort(() => Math.random() - 0.5);
}

function triviaQuiz() {
    const mostSkippedCount = trivia.mostSkipped[0].skipped;
    let r1, r2;

    // Generate two unique random numbers between 0 and 2 * mostSkippedCount, excluding mostSkippedCount
    do {
        r1 = Math.floor(Math.random() * (mostSkippedCount * 2 + 1));
    } while (r1 === mostSkippedCount);

    do {
        r2 = Math.floor(Math.random() * (mostSkippedCount * 2 + 1));
    } while (r2 === mostSkippedCount || r2 === r1);


    const quizData = {
        "1": {
            question: "Which of these songs did you play only once?",
            answers: [
                { text: trivia.playedOnce.playedOneTime[0]?.name + " - " + trivia.playedOnce.playedOneTime[0]?.author, correct: true },
                { text: trivia.playedOnce.twoRandom[0].name + " - " + trivia.playedOnce.twoRandom[0].author, correct: false },
                { text: trivia.playedOnce.twoRandom[1].name + " - " + trivia.playedOnce.twoRandom[1].author, correct: false }
            ]
        },
        "2": {
            question: "Which song appeared most often while shuffle was on?",
            answers: [
                { text: trivia.topFiveShuffle.random.name + " - " + trivia.topFiveShuffle.random.author, correct: false },
                { text: trivia.topFiveShuffle.topFiveShuffle[3].name + " - " + trivia.topFiveShuffle.topFiveShuffle[3].author, correct: false },
                { text: trivia.topFiveShuffle.topFiveShuffle[0].name + " - " + trivia.topFiveShuffle.topFiveShuffle[0].author, correct: true }
            ]
        },
        "3": {
            question: trivia.mostSkipped[0].name + " is your most interrupted song. How many times was it skipped?",
            answers: [
                { text: r1, correct: false },
                { text: mostSkippedCount, correct: true },
                { text: r2, correct: false }
            ]
        },
        "4": {
            question: "What was the very first song you ever played on Spotify?",
            answers: [
                { text: trivia.playedOnce.twoRandom[0].name + " - " + trivia.playedOnce.twoRandom[0].author, correct: false },
                { text: trivia.oldestSong.track + " - " + trivia.oldestSong.artist, correct: true },
                { text: trivia.playedOnce.twoRandom[1].name + " - " + trivia.playedOnce.twoRandom[1].author, correct: false }
            ]
        },
        "5": {
            question: "What day did you listen to songs the most?",
            answers: [
                { text: trivia.fiveHighestMs.highestMsDay[4].date, correct: false },
                { text: trivia.fiveHighestMs.highestMsDay[0].date, correct: true },
                { text: trivia.fiveHighestMs.highestMsDay[3].date, correct: false }
            ]
        },
        "6": {
            question: "On which day of the week do you listen to music the most?",
            answers: [
                { text: trivia.peakDays[0][0], correct: true },
                { text: trivia.peakDays[Math.floor(Math.random() * 2) + 2][0], correct: false },
                { text: trivia.peakDays[Math.floor(Math.random() * 2) + 5][0], correct: false }
            ]
        }
    };

    document.querySelectorAll(".flip-card").forEach(card => {
        const front = card.querySelector(".front");
        const closeBtn = card.querySelector(".close-btn");
        const quizCard = card.querySelector(".quiz-card");
        const id = quizCard.dataset.id;

        const qData = quizData[id];

        // Fill quiz
        const qEl = quizCard.querySelector(".quiz-question");
        const buttons = [...quizCard.querySelectorAll(".guess")];
        const answers = shuffle(qData.answers);

        qEl.textContent = qData.question;
        buttons.forEach((btn, i) => {
            btn.textContent = answers[i].text;
            btn.dataset.correct = answers[i].correct;
        });

        // Open/Close card
        front.addEventListener("click", () => card.classList.add("flipped"));
        closeBtn.addEventListener("click", () => card.classList.remove("flipped"));

        // Answer handler
        buttons.forEach(btn => {
            btn.addEventListener("click", e => {
                e.stopPropagation();
                if (card.dataset.answered === "true") return;

                card.dataset.answered = "true";
                const correct = btn.dataset.correct === "true";

                if (correct) {
                    btn.classList.add("correct");
                    window.triviaScore++;
                    showConfetti(2000);
                } else {
                    btn.classList.add("incorrect");
                    buttons.forEach(b => { if (b.dataset.correct === "true") b.classList.add("correct"); });
                    showShake(quizCard);
                }

                buttons.forEach(b => b.disabled = true);

                // Show Info button
                const moreBtn = card.querySelector(".more-btn");
                if (moreBtn) moreBtn.style.display = "inline-block";
            });
        });

        // More button shows more info about that card's topic
        const moreBtn = card.querySelector(".more-btn");
        if (moreBtn) {
            moreBtn.addEventListener("click", e => {

                const info = card.querySelector(".info-side");

                info.classList.add("active");  // show info
            });
        }

        // Back buttons takes you back to the quiz
        const backBtn = card.querySelector(".back-btn");
        if (backBtn) {
            backBtn.addEventListener("click", e => {

                const info = card.querySelector(".info-side");

                info.classList.remove("active"); // hide info
            });
        }

        // // Close button on info side flips the card
        // const infoCloseBtn = card.querySelector(".info-side .close-btn");
        // if (infoCloseBtn) {
        //   infoCloseBtn.addEventListener("click", e => {
        //     card.classList.remove("flipped");
        //     // const back = card.querySelector(".back");
        //     const info = card.querySelector(".info-side");
        //     // info.style.display = "none";
        //     // back.style.display = "flex"; // ready for next view

        //     info.classList.remove("active");   // hide info
        //   });
        // }
    });

    // For losing animation
    function showShake(el) {
        el.classList.add("shake");
        setTimeout(() => el.classList.remove("shake"), 400);
    }

    // For winning animation
    function showConfetti(duration) {
        const container = document.createElement("div");
        container.className = "confetti-container";
        for (let i = 0; i < 40; i++) {
            const p = document.createElement("div");
            p.className = "confetti-piece";
            p.style.left = Math.random() * 100 + "vw";
            p.style.animationDelay = Math.random() * 0.5 + "s";
            container.appendChild(p);
        }
        document.body.appendChild(container);
        setTimeout(() => {
            container.classList.add("confetti-fade");
            setTimeout(() => container.remove(), 700);
        }, duration);
    }
}