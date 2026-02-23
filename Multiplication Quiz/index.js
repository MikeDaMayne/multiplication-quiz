// Function shortening
const getClass = a => document.getElementsByClassName(a);
const getId = a => document.getElementById(a);
const addEvent = (a, b) => document.addEventListener(a, b);

// Variable declaration
const num1 = getClass('num')[0];
const num2 = getClass('num')[1];
const operationDisplay = getClass('x')[0];
/** @type {HTMLAudioElement} */
const correctAudio = getId('correct-audio');
/** @type {HTMLAudioElement} */
const wrongAudio = getId('wrong-audio');
const feedback = getId('feedback');
const outerTimer = getId('outer-timer');
const innerTimer = getId('inner-timer');
const acc = getId('acc');
const avgElem = getId('avg');
const mark = getId('mark');
const feedbacks = ['Great', 'Sharp', 'Keep it going', 'You are smart', 'Mm-hm', 'That\'s right', 'Uh-oh, He is too good'];
const input = getId('answer');
const html = getId('html');
const themeToggle = getId('theme-toggle');
const visualLabels = getClass('visual-label'); // Get both visual labels
const operationButtons = getClass('operation-button'); // Get all operation buttons
let questions = 0, right = 0;
const givenTime = 7;
let timeTaken = [];
let timeLeft = givenTime;
let timer;
let avg;
const nums1 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
const nums2 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
let op = '*';
const possibleOperations = ['+', '*']; // Exclude subtraction and division

// New array to store missed questions
let missedQuestions = JSON.parse(localStorage.getItem('missedQuestions')) || [];

function isLightModeActive() {
    return html.classList.contains('light-mode');
}

function updateTheme() {
    if (isLightModeActive()) {
        visualLabels[0].style.color = '#000';
        visualLabels[1].style.color = '#000';
    } else {
        visualLabels[0].style.color = '#fff';
        visualLabels[1].style.color = '#fff';
    }
}

function generateNums() {
    const n1 = nums1[Math.floor(Math.random() * nums1.length)];
    const n2 = nums2[Math.floor(Math.random() * nums2.length)];

    num1.innerText = n1;
    num2.innerText = n2;
    updateOperationDisplay();
    innerTimer.style.display = "block"; // Make timer visible for new question
    resetTimer(); // Reset the timer when a new question is generated
}

function updateOperationDisplay() {
    switch (op) {
        case '+':
            operationDisplay.textContent = '+';
            break;
        case '*':
            operationDisplay.textContent = '×';
            break;
        default:
            operationDisplay.textContent = '?';
            break;
    }
}

function operation(num1, num2, op) {
    const n1 = parseInt(num1.innerText, 10);
    const n2 = parseInt(num2.innerText, 10);
    let final;
    switch (op) {
        case '+':
            final = n1 + n2;
            break;
        case '*':
            final = n1 * n2;
            break;
        default:
            console.error(`Unsupported operation: ${op}`);
            return null;
    }
    return final;
}

function startTimer() {
    timer = setInterval(() => {
        const answer = operation(num1, num2, op);
        if (timeLeft > 0) timeLeft -= .025;
        else {
            // New: Log missed question when time runs out
            logMissedQuestion(parseInt(num1.innerText), parseInt(num2.innerText), op);

            feedback.innerText = `Time is up! The answer is ${answer}`;
            feedback.style.color = '#f00';
            html.style.animation = isLightModeActive() ? 'wrong-anim-light .5s 1' : 'wrong-anim .5s 1';
            questions++;
            wrongAudio.play();
            innerTimer.style.display = "none"; // Hide timer when time is up
            clearInterval(timer);
        }
        innerTimer.style.width = `${(timeLeft / givenTime) * 100}%`;
        innerTimer.style.backgroundColor =
            `rgb(${((givenTime - timeLeft) / givenTime) * 255}, ${(timeLeft / givenTime) * 255}, 0)`;
    }, 25);
}

function stopTimer() {
    clearInterval(timer);
}

function resetTimer() {
    stopTimer();
    timeLeft = givenTime;
    innerTimer.style.width = '100%';
    innerTimer.style.backgroundColor = '#0f0';
    startTimer();
}

function startNewQuestion() {
    generateNums();
    input.value = '';
    feedback.innerText = '';
    html.style.animation = '';
}

function logMissedQuestion(n1, n2, op) {
    const questionString = `${n1} ${op} ${n2}`;
    const existingQuestionIndex = missedQuestions.findIndex(q => q.question === questionString);

    if (existingQuestionIndex > -1) {
        missedQuestions[existingQuestionIndex].missCount++;
    } else {
        missedQuestions.push({
            question: questionString,
            n1: n1,
            n2: n2,
            op: op,
            missCount: 1
        });
    }

    localStorage.setItem('missedQuestions', JSON.stringify(missedQuestions));
}

function check(event) {
    input.focus();
    if (event.key === 'Enter') {
        if (document.activeElement !== input) input.focus();
        if (feedback.innerText === '' && input.value !== '') {
            const answer = operation(num1, num2, op);
            if (parseInt(input.value, 10) === answer) {
                timeTaken.push(givenTime - timeLeft);
                feedback.innerText = feedbacks[Math.floor(Math.random() * feedbacks.length)] + '!';
                feedback.style.color = '#0f0';
                html.style.animation = isLightModeActive() ? 'correct-anim-light .5s 1' : 'correct-anim .5s 1';
                questions++;
                right++;
                correctAudio.play();
                acc.innerText = `Accuracy: ${((right / questions) * 100).toFixed(1)}%`;
                stopTimer();
                setTimeout(startNewQuestion, 1000);
            } else {
                timeTaken.push(givenTime - timeLeft);
                feedback.innerText = `Wrong! The answer is ${answer}`;
                feedback.style.color = '#f00';
                html.style.animation = isLightModeActive() ? 'wrong-anim-light .5s 1' : 'wrong-anim .5s 1';
                questions++;
                wrongAudio.play();
                acc.innerText = `Accuracy: ${((right / questions) * 100).toFixed(1)}%`;
                // New: Log the missed question
                logMissedQuestion(parseInt(num1.innerText), parseInt(num2.innerText), op);
                stopTimer();
            }
        } else if (feedback.innerText !== '') {
            startNewQuestion();
        }
    }
    mark.innerText = `Mark: ${right} / ${questions}`;
    acc.style.color = `rgb(${((questions - right) / questions) * 255}, ${(right / questions) * 255}, 0)`;
    avg = timeTaken.length > 0 ? (timeTaken.reduce((acc, curr) => acc + curr, 0) / timeTaken.length).toFixed(2) : 0;
    avgElem.innerText = `${avg}s`;
    avg !== 0 ? avgElem.style.color = `rgb(${(avg / givenTime) * 255}, ${((givenTime - avg) / givenTime) * 255}, 0)` :
    avgElem.style.color = '#fff';
}

function toggleTheme() {
    html.classList.toggle('light-mode');
    updateTheme();
}

function handleOperationChange(event) {
    op = event.target.dataset.op;
    updateOperationDisplay();
    resetTimer(); // Reset the timer when the operation is changed
    startNewQuestion(); // Generate a new question with the selected operation
    input.focus();
}

// Initial theme setup and label update
if (localStorage.getItem('theme') === 'light') {
    html.classList.add('light-mode');
    themeToggle.checked = true;
}
updateTheme();


for (const button of operationButtons) {
    button.addEventListener('click', handleOperationChange);
}

themeToggle.addEventListener('change', toggleTheme);
addEvent('keydown', check);
startNewQuestion();
input.focus();
// FINALLY COMPLETE!!!