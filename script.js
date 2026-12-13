
// ==========================================
// 1. ΜΕΤΑΒΛΗΤΕΣ
// ==========================================

let allQuestions = [];
let quizQuestions = [];

let currentQuestionIndex = 0;
let score = 0;
let answered = false;


// ==========================================
// 2. ΦΟΡΤΩΣΗ JSON
// ==========================================

async function loadQuestions() {
    try {
        const response = await fetch("data/questions.json");

        if (!response.ok) {
            throw new Error("Αποτυχία φόρτωσης JSON");
        }

        const data = await response.json();

        allQuestions = data.questions;

        console.log("Ερωτήσεις που φορτώθηκαν:", allQuestions.length);

        createCategories();

    } catch (error) {
        console.error("Σφάλμα:", error);

        alert(
            "Δεν ήταν δυνατή η φόρτωση των ερωτήσεων. " +
            "Έλεγξε ότι το questions.json βρίσκεται μέσα στον φάκελο data."
        );
    }
}


// ==========================================
// 3. ΕΝΑΛΛΑΓΗ ΟΘΟΝΩΝ
// ==========================================

function showScreen(screenId) {

    const screens = document.querySelectorAll(".screen");

    screens.forEach(screen => {
        screen.classList.add("hidden");
    });

    document.getElementById(screenId).classList.remove("hidden");
}


// ==========================================
// 4. ΔΗΜΙΟΥΡΓΙΑ ΚΑΤΗΓΟΡΙΩΝ
// ==========================================

function createCategories() {

    const container = document.getElementById("categories-container");

    container.innerHTML = "";

    // Βρίσκουμε τις μοναδικές κατηγορίες από τις ερωτήσεις
    const categories = [];

    allQuestions.forEach(question => {

        const exists = categories.some(category => {
            return category.id === question.category_id;
        });

        if (!exists) {
            categories.push({
                id: question.category_id,
                name: question.category
            });
        }
    });

    categories.forEach(category => {

        const button = document.createElement("button");

        button.textContent = category.name;

        button.addEventListener("click", () => {
            startCategoryQuiz(category.id);
        });

        container.appendChild(button);
    });
}


// ==========================================
// 5. ΕΝΑΡΞΗ QUIZ
// ==========================================

// Quiz με όλες τις ερωτήσεις
function startAllQuestions() {

    quizQuestions = [...allQuestions];

    startQuiz();
}


// Quiz συγκεκριμένης κατηγορίας
function startCategoryQuiz(categoryId) {

    quizQuestions = allQuestions.filter(question => {
        return question.category_id === categoryId;
    });

    startQuiz();
}


// 50 τυχαίες ερωτήσεις από όλες τις κατηγορίες
function startRandomQuiz() {

    quizQuestions = shuffleArray(allQuestions).slice(0, 50);

    startQuiz();
}


// ==========================================
// 6. ΑΝΑΚΑΤΕΜΑ
// ==========================================

function shuffleArray(array) {

    const shuffled = [...array];

    for (let i = shuffled.length - 1; i > 0; i--) {

        const j = Math.floor(Math.random() * (i + 1));

        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    return shuffled;
}


// ==========================================
// 7. ΑΡΧΙΚΟΠΟΙΗΣΗ QUIZ
// ==========================================

function startQuiz() {

    if (quizQuestions.length === 0) {
        alert("Δεν βρέθηκαν ερωτήσεις.");
        return;
    }

    currentQuestionIndex = 0;
    score = 0;
    answered = false;

    showScreen("quiz-screen");

    displayQuestion();
}


// ==========================================
// 8. ΕΜΦΑΝΙΣΗ ΕΡΩΤΗΣΗΣ
// ==========================================

function displayQuestion() {

    answered = false;

    const question = quizQuestions[currentQuestionIndex];

    // Αριθμός ερώτησης
    document.getElementById("question-counter").textContent =
        `Ερώτηση ${currentQuestionIndex + 1} / ${quizQuestions.length}`;

    // Σκορ
    document.getElementById("score").textContent =
        `Σκορ: ${score}`;

    // Κείμενο ερώτησης
    document.getElementById("question-text").textContent =
        question.question;

    // Καθαρισμός προηγούμενων απαντήσεων
    const answersContainer =
        document.getElementById("answers-container");

    answersContainer.innerHTML = "";

    // Καθαρισμός feedback
    const feedback = document.getElementById("feedback");

    feedback.textContent = "";
    feedback.className = "feedback";

    // Απόκρυψη κουμπιού επόμενης ερώτησης
    document.getElementById("next-btn").classList.add("hidden");

    // Progress bar
    const progress =
        ((currentQuestionIndex + 1) / quizQuestions.length) * 100;

    document.getElementById("progress").style.width = `${progress}%`;

    // Τυχαία σειρά απαντήσεων
    const shuffledOptions = shuffleArray(question.options);

    shuffledOptions.forEach(option => {

        const button = document.createElement("button");

        button.classList.add("answer-btn");

        button.dataset.optionLabel = option.label;

        button.textContent =
            `${option.source_label}. ${option.text}`;

        button.addEventListener("click", () => {
            checkAnswer(option, button);
        });

        answersContainer.appendChild(button);
    });
}


// ==========================================
// 9. ΕΛΕΓΧΟΣ ΑΠΑΝΤΗΣΗΣ
// ==========================================

function checkAnswer(selectedOption, selectedButton) {

    if (answered) {
        return;
    }

    answered = true;

    const question = quizQuestions[currentQuestionIndex];

    const correctAnswers = question.correct_answer;

    const feedback = document.getElementById("feedback");

    const answerButtons =
        document.querySelectorAll(".answer-btn");

    // Απενεργοποίηση όλων των απαντήσεων
    answerButtons.forEach(button => {
        button.disabled = true;
    });

    // Έλεγχος σωστής απάντησης
    const isCorrect = correctAnswers.includes(selectedOption.label);

    if (isCorrect) {

        score++;

        feedback.textContent = "Σωστή απάντηση!";
        feedback.className = "feedback correct-text";

    } else {

         // Η απάντηση που επέλεξε ο χρήστης γίνεται κόκκινη
        selectedButton.classList.add("incorrect");

        feedback.textContent = "Λάθος απάντηση!";
        feedback.className = "feedback incorrect-text";
    }

    // Εμφάνιση σωστής απάντησης
    answerButtons.forEach(button => {

    const optionLabel = button.dataset.optionLabel;

    if (correctAnswers.includes(optionLabel)) {
        button.classList.add("correct");
    }

    });
    
    // Ενημέρωση σκορ
    document.getElementById("score").textContent =
        `Σκορ: ${score}`;

    // Εμφάνιση κουμπιού επόμενης ερώτησης
    const nextButton = document.getElementById("next-btn");

    if (currentQuestionIndex === quizQuestions.length - 1) {
        nextButton.textContent = "Ολοκλήρωση Quiz";
    } else {
        nextButton.textContent = "Επόμενη ερώτηση";
    }

    nextButton.classList.remove("hidden");
}


// ==========================================
// 10. ΕΠΟΜΕΝΗ ΕΡΩΤΗΣΗ
// ==========================================

function nextQuestion() {

    if (currentQuestionIndex < quizQuestions.length - 1) {

        currentQuestionIndex++;

        displayQuestion();

    } else {

        showResults();
    }
}


// ==========================================
// 11. ΑΠΟΤΕΛΕΣΜΑΤΑ
// ==========================================

function showResults() {

    showScreen("results-screen");

    const totalQuestions = quizQuestions.length;

    const percentage = Math.round(
        (score / totalQuestions) * 100
    );

    document.getElementById("final-score").textContent =
        `Σωστές απαντήσεις: ${score} / ${totalQuestions}`;

    document.getElementById("final-percentage").textContent =
        `Ποσοστό επιτυχίας: ${percentage}%`;
}


// ==========================================
// 12. ΑΚΥΡΩΣΗ QUIZ
// ==========================================

function cancelQuiz() {

    const confirmCancel = confirm(
        "Είσαι σίγουρος ότι θέλεις να ακυρώσεις το Quiz;"
    );

    if (confirmCancel) {

        quizQuestions = [];
        currentQuestionIndex = 0;
        score = 0;
        answered = false;

        showScreen("home-screen");
    }
}


// ==========================================
// 13. ΣΥΝΔΕΣΗ ΚΟΥΜΠΙΩΝ
// ==========================================

// Όλες οι ερωτήσεις
document.getElementById("all-questions-btn")
    .addEventListener("click", startAllQuestions);


// Επιλογή κατηγορίας
document.getElementById("category-btn")
    .addEventListener("click", () => {

        showScreen("category-screen");
    });


// 50 τυχαίες ερωτήσεις
document.getElementById("random-btn")
    .addEventListener("click", startRandomQuiz);


// Επιστροφή στην αρχική οθόνη
document.getElementById("back-home-btn")
    .addEventListener("click", () => {

        showScreen("home-screen");
    });


// Επόμενη ερώτηση
document.getElementById("next-btn")
    .addEventListener("click", nextQuestion);


// Ακύρωση Quiz
document.getElementById("cancel-quiz-btn")
    .addEventListener("click", cancelQuiz);


// Νέο Quiz
document.getElementById("restart-btn")
    .addEventListener("click", () => {

        quizQuestions = [];

        showScreen("home-screen");
    });


// ==========================================
// 14. ΕΚΚΙΝΗΣΗ ΕΦΑΡΜΟΓΗΣ
// ==========================================

loadQuestions();
