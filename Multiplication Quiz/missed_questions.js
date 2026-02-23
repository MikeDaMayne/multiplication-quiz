document.addEventListener('DOMContentLoaded', () => {
    const missedQuestionsList = document.getElementById('missed-questions-list');
    const clearButton = document.getElementById('clear-button');
    const totalMissedCount = document.getElementById('total-missed-count');

    function calculateAnswer(n1, n2, op) {
        if (op === '+') {
            return n1 + n2;
        } else if (op === '*') {
            return n1 * n2;
        }
        return null; // Should not happen with your current logic
    }

    function loadAndDisplayQuestions() {
        const missedQuestions = JSON.parse(localStorage.getItem('missedQuestions')) || [];

        // Clear any existing list items
        missedQuestionsList.innerHTML = '';

        if (missedQuestions.length === 0) {
            totalMissedCount.textContent = 'Total Missed: 0';
            missedQuestionsList.innerHTML = '<h2 style="text-align: center; color: #aaa;">No missed questions yet. Keep practicing!</h2>';
            return;
        }

        // Calculate the total number of all missed questions
        const totalCount = missedQuestions.reduce((sum, q) => sum + q.missCount, 0);
        totalMissedCount.textContent = `Total Missed: ${totalCount}`;

        // Sort questions by missCount in descending order
        missedQuestions.sort((a, b) => b.missCount - a.missCount);

        missedQuestions.forEach(q => {
            const listItem = document.createElement('li');
            listItem.className = 'missed-question-item';

            // Calculate the correct answer
            const answer = calculateAnswer(q.n1, q.n2, q.op);

            // Calculate the percentage of this question out of all missed questions
            const percentage = ((q.missCount / totalCount) * 100).toFixed(1);

            const questionText = document.createElement('span');
            questionText.className = 'question-text';
            questionText.textContent = `${q.n1} ${q.op === '*' ? '×' : q.op} ${q.n2}`;

            const missCountText = document.createElement('span');
            missCountText.className = 'miss-count';
            missCountText.textContent = `Missed: ${q.missCount} (${percentage}%)`;

            const details = document.createElement('div');
            details.className = 'details';
            details.textContent = `Correct Answer: ${answer}`;

            listItem.appendChild(questionText);
            questionText.appendChild(missCountText);
            listItem.appendChild(details);

            missedQuestionsList.appendChild(listItem);
        });
    }

    clearButton.addEventListener('click', () => {
        localStorage.removeItem('missedQuestions');
        loadAndDisplayQuestions();
        alert('All missed question analytics have been cleared.');
    });

    loadAndDisplayQuestions();
});