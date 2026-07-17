/**
 * quiz.js — interactive quiz component. Marks options right/wrong,
 * disables further clicks after answering, and shows feedback.
 * Markup:
 *   <div class="quiz" data-correct="1">
 *     <p class="quiz__question">...</p>
 *     <ul class="quiz__options">
 *       <li><button class="quiz__option">A</button></li>
 *       <li><button class="quiz__option">B</button></li>
 *     </ul>
 *     <div class="quiz__feedback" data-feedback-correct="Bien" data-feedback-wrong="Explicación">
 *   </div>
 */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.quiz').forEach((quiz) => {
      const correct = Number(quiz.dataset.correct);
      const feedback = quiz.querySelector('.quiz__feedback');
      const opts = quiz.querySelectorAll('.quiz__option');
      opts.forEach((btn, i) => {
        btn.addEventListener('click', () => {
          if (quiz.dataset.answered) return;
          quiz.dataset.answered = 'true';
          opts.forEach((b, j) => {
            if (j === correct) b.classList.add('is-correct');
            if (b === btn && i !== correct) b.classList.add('is-wrong');
            b.disabled = true;
          });
          if (feedback) {
            feedback.classList.add('is-shown');
            const isCorrect = i === correct;
            feedback.classList.add(isCorrect ? 'is-correct' : 'is-wrong');
            feedback.textContent = isCorrect
              ? (feedback.dataset.feedbackCorrect || '¡Correcto!')
              : (feedback.dataset.feedbackWrong || 'Incorrecto. Revisá el material.');
          }
        });
      });
    });
  });
})();
