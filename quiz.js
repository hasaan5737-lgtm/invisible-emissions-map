'use strict';

const quizQuestions = [
  {
    prompt: 'Why is reducing methane emissions particularly important for near-term climate action?',
    options: [
      'Methane remains in the atmosphere longer than carbon dioxide.',
      'Methane has a high warming potential and a relatively short atmospheric lifetime.',
      "Methane is the largest component of Earth's atmosphere.",
      'Methane mitigation eliminates the need to reduce carbon dioxide emissions.',
    ],
    answer: 1,
    explanation: "Methane's high warming potential and relatively short atmospheric lifetime make its mitigation particularly valuable for slowing near-term global warming.",
  },
  {
    prompt: 'Which of the following are major sources of human-caused methane emissions?',
    options: [
      'Solar and wind energy',
      'Ocean currents and rainfall',
      'Agriculture, fossil fuel operations and waste',
      'Earthquakes and volcanic activity',
    ],
    answer: 2,
    explanation: 'Agriculture, fossil fuel operations and waste management account for the majority of human-caused methane emissions.',
  },
  {
    prompt: 'How do many satellite instruments detect methane emissions?',
    options: [
      "By measuring methane's absorption of specific wavelengths of light",
      'By photographing visible methane clouds',
      'By measuring sound waves from industrial facilities',
      'By measuring atmospheric temperature alone',
    ],
    answer: 0,
    explanation: 'Methane absorbs radiation at characteristic wavelengths, allowing satellite instruments to identify elevated atmospheric methane concentrations.',
  },
  {
    prompt: 'Does the absence of a satellite-detected methane plume prove that no emissions occurred?',
    options: ['Yes', 'No'],
    answer: 1,
    explanation: 'Cloud cover, observation frequency, instrument sensitivity and other factors can prevent satellites from detecting existing emissions.',
  },
  {
    prompt: "Does the campaign's dataset of 50 major methane sources represent a complete inventory of global methane emissions?",
    options: [
      'Yes, it includes every major source worldwide.',
      'Yes, it can be used to calculate total national emissions.',
      'No, but it includes all agricultural emissions.',
      'No, it represents selected sources identified and characterized through satellite monitoring.',
    ],
    answer: 3,
    explanation: "The dataset represents selected major point sources identified by UNEP's MARS programme. It cannot establish total national or global emissions.",
  },
  {
    prompt: 'Why is international cooperation important after satellites detect methane emissions?',
    options: [
      'Satellites automatically repair methane leaks.',
      'Only space agencies are responsible for reducing methane emissions.',
      'Governments, international organizations and industrial operators must cooperate to translate scientific evidence into mitigation.',
      'International cooperation eliminates the need for further monitoring.',
    ],
    answer: 2,
    explanation: 'Satellite observations provide evidence, but meaningful mitigation requires stakeholder engagement, corrective action and continued monitoring.',
  },
];

function startKnowledgeQuiz() {
  const card = document.getElementById('quiz-card');
  const progressLabel = document.getElementById('quiz-progress-label');
  const progress = document.getElementById('quiz-progress');
  const questionView = document.getElementById('quiz-question-view');
  const questionHeading = document.getElementById('quiz-question');
  const options = document.getElementById('quiz-options');
  const feedback = document.getElementById('quiz-feedback');
  const next = document.getElementById('quiz-next');
  const result = document.getElementById('quiz-result');
  const scoreHeading = document.getElementById('quiz-score');
  const restart = document.getElementById('quiz-restart');
  const total = quizQuestions.length;

  let current = 0;
  let score = 0;
  let answered = false;

  function showQuestion(focusHeading) {
    answered = false;
    const question = quizQuestions[current];
    progress.value = current + 1;
    progressLabel.textContent = 'Question ' + (current + 1) + ' of ' + total;
    questionHeading.textContent = question.prompt;
    feedback.replaceChildren();
    next.hidden = true;

    const choices = question.options.map((option, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'quiz-option';
      const letter = document.createElement('span');
      letter.className = 'quiz-letter';
      letter.textContent = 'ABCD'[index];
      const label = document.createElement('span');
      label.textContent = option;
      button.append(letter, label);
      button.addEventListener('click', () => answerQuestion(index, choices));
      return button;
    });
    options.replaceChildren(...choices);

    result.hidden = true;
    questionView.hidden = false;
    if (focusHeading) questionHeading.focus();
  }

  function answerQuestion(index, choices) {
    if (answered) return;
    answered = true;
    const question = quizQuestions[current];
    const isCorrect = index === question.answer;
    if (isCorrect) score++;

    choices.forEach((button, choiceIndex) => {
      button.setAttribute('aria-disabled', 'true');
      if (choiceIndex !== index) button.tabIndex = -1;
    });
    choices[question.answer].classList.add('quiz-option-correct');
    if (!isCorrect) choices[index].classList.add('quiz-option-incorrect');

    const outcome = document.createElement('strong');
    outcome.textContent = isCorrect ? 'Correct.' : 'Incorrect. The correct answer is ' + 'ABCD'[question.answer] + '.';
    const explanation = document.createElement('p');
    explanation.textContent = question.explanation;
    feedback.replaceChildren(outcome, explanation);
    next.textContent = current + 1 === total ? 'See my score' : 'Next question';
    next.hidden = false;
  }

  next.addEventListener('click', () => {
    if (!answered) return;
    if (current + 1 < total) {
      current++;
      showQuestion(true);
      return;
    }

    progressLabel.textContent = 'Quiz complete';
    questionView.hidden = true;
    scoreHeading.textContent = 'You scored ' + score + ' out of ' + total;
    result.hidden = false;
    scoreHeading.focus();
  });

  restart.addEventListener('click', () => {
    current = 0;
    score = 0;
    showQuestion(true);
  });

  progress.max = total;
  showQuestion(false);
  card.hidden = false;
}

startKnowledgeQuiz();
