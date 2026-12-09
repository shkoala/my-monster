'use strict';

const $ = (selector) => document.querySelector(selector);
const asset = (file) => `./assets/${file}.${file === 'microphone' ? 'svg' : 'webp'}`;

const colours = [
  { id: 'mint', label: 'Mint', art: 'body-mint', tone: '#38b8ac' },
  { id: 'lilac', label: 'Lilac', art: 'body-lilac', tone: '#b779df' },
  { id: 'mango', label: 'Orange', art: 'body-mango', tone: '#f2a13a' },
];

const parts = [
  { id: 'eyes', label: 'Eyes', options: [
    { id: 'blue', label: 'Blue eyes', art: 'eyes-blue', x: 41.5, y: 29, width: 17 },
    { id: 'green', label: 'One green eye', art: 'eyes-green', x: 44.2, y: 26.6, width: 11.6 },
    { id: 'glow', label: 'Glowing eyes', art: 'eyes-glow', x: 41.5, y: 29.1, width: 17 },
  ] },
  { id: 'mouth', label: 'Mouth', options: [
    { id: 'open', label: 'Open mouth', art: 'mouth-open', x: 43.4, y: 41.6, width: 13.2 },
    { id: 'smile', label: 'Closed mouth', art: 'mouth-smile', x: 43.6, y: 42, width: 12.8 },
  ] },
  { id: 'arms', label: 'Arms', pair: true, options: [
    { id: 'short', label: 'Short arms', art: 'arm-short', x: 21.7, y: 47.1, width: 16 },
    { id: 'monkey', label: 'Monkey arms', art: 'arm-monkey', x: 7.5, y: 43.9, width: 30.2 },
  ] },
  { id: 'legs', label: 'Legs', pair: true, options: [
    { id: 'frog', label: 'Frog legs', art: 'leg-frog', x: 32, bottom: 21.7, width: 16.4 },
    { id: 'horse', label: 'Horse legs', art: 'leg-horse', x: 36.2, bottom: 21.7, width: 10.1 },
    { id: 'trainer', label: 'Legs with trainers', art: 'leg-trainer', x: 34.2, bottom: 21.7, width: 13.5 },
    { id: 'short', label: 'Short legs', art: 'leg-short', x: 35, bottom: 21.7, width: 13.2 },
  ] },
  { id: 'wings', label: 'Wings', pair: true, options: [
    { id: 'bat', label: 'Bat wings', art: 'wing-bat', x: 5.3, y: 25.9, width: 32.6 },
    { id: 'bird', label: 'Bird wings', art: 'wing-bird', x: 6, y: 26.5, width: 32 },
    { id: 'none', label: 'No wings' },
  ] },
  { id: 'tail', label: 'Tail', options: [
    { id: 'fish', label: 'Fish tail', art: 'tail-fish', x: 55, y: 48.5, width: 32 },
    { id: 'fluffy', label: 'Fluffy tail', art: 'tail-fluffy', x: 54.5, y: 48.5, width: 28.5 },
    { id: 'none', label: 'No tail' },
  ] },
  { id: 'accessory', label: 'Accessory', options: [
    { id: 'goggles', label: 'Goggles', art: 'goggles', x: 41.5, y: 18.1, width: 17 },
    { id: 'mic', label: 'Microphone', art: 'microphone', x: 43.5, y: 48.5, width: 13 },
    { id: 'none', label: 'No accessory' },
  ] },
];

const actions = [
  { word: 'fly', part: 'wings', options: ['bat', 'bird'], art: 'wing-bat', tint: 'violet' },
  { word: 'swim', part: 'tail', options: ['fish'], art: 'tail-fish', tint: 'blue' },
  { word: 'run', part: 'legs', options: ['horse'], art: 'leg-horse', tint: 'peach' },
  { word: 'jump', part: 'legs', options: ['frog'], art: 'leg-frog', tint: 'green' },
  { word: 'climb', part: 'arms', options: ['monkey'], art: 'arm-monkey', tint: 'peach' },
  { word: 'swing', part: 'arms', options: ['monkey'], art: 'arm-monkey', tint: 'green' },
  { word: 'sing', part: 'accessory', options: ['mic'], art: 'microphone', tint: 'violet' },
  { word: 'dance', part: 'legs', options: ['trainer'], art: 'leg-trainer', tint: 'blue' },
  { word: 'see in the dark', part: 'eyes', options: ['glow'], art: 'eyes-glow', tint: 'yellow' },
];

const initialParts = {
  colour: 'mint', eyes: 'blue', mouth: 'open', arms: 'short', legs: 'frog',
  wings: 'bat', tail: 'fish', accessory: 'goggles',
};
const names = ['Bogo', 'Dot', 'Fizz', 'Miso', 'Noodle', 'Pip', 'Tiko', 'Wobble'];
const coreActions = actions.slice(0, 5);
const state = {
  parts: { ...initialParts },
  mode: 'build',
  answersVisible: false,
  quiz: null,
};
const nameInput = $('#monster-name');
const workshop = $('#workshop');
const practiceTitle = $('#practice-title');
const puppet = $('#puppet');
const monster = $('#monster');
const modeButtons = [...document.querySelectorAll('.mode-button')];
const answerButtons = [...document.querySelectorAll('[data-answer]')];
const partRows = new Map();

function monsterName() {
  return nameInput.value.trim() || 'My monster';
}

function chosenOption(part) {
  return part.options.find((option) => option.id === state.parts[part.id]);
}

function canDo(action) {
  return action.options.includes(state.parts[action.part]);
}

function picture(file) {
  const img = document.createElement('img');
  img.src = asset(file);
  img.alt = '';
  img.draggable = false;
  return img;
}

function buildSelectors() {
  for (const colour of colours) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'swatch';
    button.dataset.colour = colour.id;
    button.style.setProperty('--swatch-colour', colour.tone);
    button.setAttribute('aria-label', colour.label);
    button.title = colour.label;
    button.addEventListener('click', () => {
      state.parts.colour = colour.id;
      updateMonster(true);
    });
    $('#swatches').append(button);
  }

  for (const part of parts) {
    const row = $('#part-template').content.firstElementChild.cloneNode(true);
    const optionLabel = row.querySelector('.option-label');
    optionLabel.setAttribute('aria-live', 'polite');
    row.querySelector('.part-label').textContent = part.label;
    row.querySelector('.part-picker').setAttribute('aria-label', part.label);
    const previous = row.querySelector('.previous');
    const next = row.querySelector('.next');
    previous.setAttribute('aria-label', `Previous ${part.label.toLowerCase()} option`);
    next.setAttribute('aria-label', `Next ${part.label.toLowerCase()} option`);
    previous.addEventListener('click', () => cyclePart(part, -1));
    next.addEventListener('click', () => cyclePart(part, 1));
    partRows.set(part.id, row);
    $('#part-list').append(row);
  }
}

function updateSelectors() {
  for (const button of $('#swatches').children) {
    button.setAttribute('aria-pressed', String(button.dataset.colour === state.parts.colour));
  }
  for (const part of parts) {
    const option = chosenOption(part);
    const row = partRows.get(part.id);
    row.querySelector('.option-label').textContent = option.label;
    const img = row.querySelector('img');
    img.hidden = !option.art;
    if (option.art) img.src = asset(option.art);
    row.querySelector('.empty-part').hidden = Boolean(option.art);
  }
}

function cyclePart(part, step) {
  const index = part.options.findIndex((option) => option.id === state.parts[part.id]);
  const next = (index + step + part.options.length) % part.options.length;
  state.parts[part.id] = part.options[next].id;
  updateMonster(true);
}

function paintLayer(layers, option, flipped = false) {
  const img = picture(option.art);
  img.className = 'layer';
  img.style.left = `${flipped ? 100 - option.x - option.width : option.x}%`;
  img.style.width = `${option.width}%`;
  if (option.bottom !== undefined) {
    img.style.bottom = `${option.bottom}%`;
  } else {
    img.style.top = `${option.y}%`;
  }
  if (flipped) img.classList.add('flipped');
  layers.append(img);
}

function describeMonster() {
  const namesOfParts = parts.map((part) => chosenOption(part).label);
  const colour = colours.find((option) => option.id === state.parts.colour);
  monster.setAttribute('aria-label', `${monsterName()}. ${colour.label} body. ${namesOfParts.join('. ')}.`);
}

function updateMonster(animate = false) {
  state.answersVisible = false;
  document.querySelectorAll('.ability-choice').forEach((b) => { b.setAttribute('aria-pressed','false'); b.disabled=false; });
  updateSelectors();
  const layers = document.createDocumentFragment();
  const paintPart = (id) => {
    const part = parts.find((item) => item.id === id);
    const option = chosenOption(part);
    if (!option.art) return;
    paintLayer(layers, option);
    if (part.pair) paintLayer(layers, option, true);
  };
  paintPart('wings');
  paintPart('tail');
  paintPart('legs');
  paintPart('arms');
  const colour = colours.find((option) => option.id === state.parts.colour);
  paintLayer(layers, { art: colour.art, x: 32.1, y: 14.5, width: 35.8 });
  paintPart('eyes');
  paintPart('mouth');
  paintPart('accessory');
  puppet.replaceChildren(layers);
  describeMonster();

  if (animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    puppet.getAnimations().forEach((animation) => animation.cancel());
    puppet.animate([
      { transform: 'translateY(0)' },
      { transform: 'translateY(-2.2%)', offset: 0.45 },
      { transform: 'translateY(0)' },
    ], { duration: 370, easing: 'cubic-bezier(.2,.6,.36,1)' });
  }
}

function displayWordList() {
  const words = actions.map((action) => {
    const item = document.createElement('li');
    item.className = `word-tile tint-${action.tint}`;
    const image = document.createElement('span');
    image.className = 'word-picture';
    image.append(picture(action.art));
    if(action.word === 'fly') { image.append(picture('wing-bird')); image.classList.add('double-wings'); }
    const label = document.createElement('span');
    label.textContent = action.word;
    const choices = document.createElement('div');
    choices.className = 'ability-choices';
    for (const value of ['yes','no']) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'ability-choice';
      button.dataset.answer = value;
      button.textContent = value === 'yes' ? 'CAN' : 'CAN’T';
      button.setAttribute('aria-pressed','false');
      button.setAttribute('aria-label', (value === 'yes' ? 'Can ' : 'Cannot ') + action.word);
      button.addEventListener('click', () => {
        for (const other of choices.children) other.setAttribute('aria-pressed',String(other === button));
        state.answersVisible = false;
        renderAnswers();
      });
      choices.append(button);
    }
    item.append(image,label,choices);
    return item;
  });
  $('#word-list').replaceChildren(...words);
}

function setSentence(element, subject, modal, verbs, listStyle) {
  const modalWord = document.createElement('strong');
  modalWord.className = modal === 'can' ? 'can-word' : 'cant-word';
  modalWord.textContent = modal;
  const list = new Intl.ListFormat('en-GB', { style: 'long', type: listStyle }).format(verbs);
  element.replaceChildren(`${subject} `, modalWord, ` ${list}.`);
}

function renderAnswers() {
  const reveal = state.answersVisible;
  $('#sentence-starters').hidden = reveal;
  $('#answers').hidden = !reveal;
  const revealButton = $('#reveal-button');
  revealButton.setAttribute('aria-expanded', String(reveal));
  revealButton.textContent = reveal ? 'Hide check' : 'Check my answers';

  actions.forEach((action, index) => {
    const row = $('#word-list').children[index];
    const buttons = [...row.querySelectorAll('.ability-choice')];
    const selected = buttons.find(b => b.getAttribute('aria-pressed') === 'true');
    const actual = canDo(action) ? 'yes' : 'no';
    for (const button of buttons) {
      button.disabled = reveal;
      button.classList.toggle('ability-correct', reveal && button.dataset.answer === actual);
      button.classList.toggle('ability-wrong', reveal && button === selected && button.dataset.answer !== actual);
    }
    row.classList.toggle('answer-correct', reveal && !!selected && selected.dataset.answer === actual);
    row.classList.toggle('answer-incorrect', reveal && !!selected && selected.dataset.answer !== actual);

  });

  if (reveal) {
    const positive = actions.filter(canDo).map((action) => action.word);
    const negative = actions.filter((action) => !canDo(action)).map((action) => action.word);
    const positiveAnswer = $('#positive-answer');
    positiveAnswer.hidden = positive.length === 0;
    if (positive.length) setSentence(positiveAnswer, monsterName(), 'can', positive, 'conjunction');
    setSentence($('#negative-answer'), positive.length ? 'It' : monsterName(), 'can’t', negative, 'disjunction');
  }
}

function setMode(mode, moveFocus = false) {
  if (mode === state.mode) return;
  state.mode = mode;
  state.answersVisible = false;
  workshop.dataset.mode = mode;
  modeButtons.forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
  });

  const building = mode === 'build';
  const speaking = mode === 'speak';
  const quizzing = mode === 'quiz';
  nameInput.readOnly = !building;
  $('#parts-panel').hidden = !building;
  $('#speaking-board').hidden = quizzing;
  $('#quiz-board').hidden = !quizzing;
  $('#reveal-button').hidden = !speaking;
  practiceTitle.textContent = building ? 'What can it do?' : speaking ? 'Tell us about it' : 'Can it do that?';
  $('#practice-instruction').textContent = building
    ? 'Look at its body parts and choose a verb.'
    : speaking ? 'Say what your monster can and can’t do.' : 'Look at your monster. Choose an answer.';
  $('#practice-next').replaceChildren(speaking ? 'Try the quiz' : 'Let’s speak', ' →');
  renderAnswers();

  if (quizzing) startQuiz();
  if (moveFocus) practiceTitle.focus();
}

function pick(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function surprise() {
  const oldParts = state.parts;
  const newParts = { colour: pick(colours).id };
  for (const part of parts) newParts[part.id] = pick(part.options).id;
  state.parts = newParts;

  // Keep at least one of the five core actions available for the speaking turn.
  if (!coreActions.some(canDo)) {
    const action = pick(coreActions);
    newParts[action.part] = pick(action.options);
  }
  if (Object.keys(oldParts).every((key) => oldParts[key] === newParts[key])) {
    newParts.colour = pick(colours.filter((colour) => colour.id !== oldParts.colour)).id;
  }

  nameInput.value = pick(names.filter((name) => name !== monsterName()));
  updateMonster(true);
  setMode('speak');
  state.answersVisible = false;
  renderAnswers();
  $('#announcement').textContent = `Meet ${monsterName()}! Say what it can and can’t do.`;
}

function shuffle(items) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const swap = Math.floor(Math.random() * (index + 1));
    [result[index], result[swap]] = [result[swap], result[index]];
  }
  return result;
}

function startQuiz() {
  state.quiz = { questions: shuffle(actions), index: 0, correct: 0, answered: false };
  $('#quiz-round').hidden = false;
  $('#quiz-results').hidden = true;
  showQuestion();
}

function showQuestion(moveFocus = false) {
  const quiz = state.quiz;
  const action = quiz.questions[quiz.index];
  quiz.answered = false;
  $('#quiz-count').textContent = `Question ${quiz.index + 1} of ${quiz.questions.length}`;
  $('#quiz-progress').max = quiz.questions.length;
  $('#quiz-progress').value = quiz.index;
  const questionPicture = $('#question-picture');
  questionPicture.className = `question-picture tint-${action.tint}`;
  questionPicture.replaceChildren(picture(action.art));
  if(action.word === 'fly') { questionPicture.append(picture('wing-bird')); questionPicture.classList.add('double-wings'); }
  $('#question-text').textContent = `Can ${monsterName() === 'My monster' ? 'your monster' : monsterName()} ${action.word}?`;
  for (const button of answerButtons) {
    button.disabled = false;
    button.classList.remove('correct', 'incorrect');
  }
  $('#quiz-feedback').textContent = '';
  $('#quiz-feedback').className = 'quiz-feedback';
  $('#quiz-next').hidden = true;
  if (moveFocus) $('#question-text').focus();
}

function answerQuestion(button) {
  const quiz = state.quiz;
  if (quiz.answered) return;
  const action = quiz.questions[quiz.index];
  const positive = canDo(action);
  const correct = (button.dataset.answer === 'yes') === positive;
  quiz.answered = true;
  if (correct) quiz.correct++;
  for (const choice of answerButtons) {
    choice.disabled = true;
    if ((choice.dataset.answer === 'yes') === positive) choice.classList.add('correct');
  }
  if (!correct) button.classList.add('incorrect');

  const feedback = $('#quiz-feedback');
  feedback.classList.add(correct ? 'is-correct' : 'is-incorrect');
  feedback.textContent = `${correct ? 'Well done!' : 'Look again.'} It ${positive ? 'can' : 'can’t'} ${action.word}.`;
  $('#quiz-progress').value = quiz.index + 1;
  const next = $('#quiz-next');
  next.textContent = quiz.index + 1 === quiz.questions.length ? 'See results →' : 'Next question →';
  next.hidden = false;
  next.focus({ preventScroll: true });
}

function advanceQuiz() {
  const quiz = state.quiz;
  if (!quiz.answered) return;
  quiz.index++;
  if (quiz.index < quiz.questions.length) {
    showQuestion(true);
    return;
  }
  $('#quiz-round').hidden = true;
  $('#quiz-results').hidden = false;
  $('#result-score').textContent = `You got ${quiz.correct} out of ${quiz.questions.length}.`;
  $('#result-heading').focus();
}

buildSelectors();
displayWordList();
updateMonster();
renderAnswers();

nameInput.addEventListener('input', describeMonster);
modeButtons.forEach((button) => button.addEventListener('click', () => setMode(button.dataset.mode)));
$('#surprise-button').addEventListener('click', surprise);
$('#practice-next').addEventListener('click', () => setMode(state.mode === 'build' ? 'speak' : 'quiz', true));
$('#reveal-button').addEventListener('click', () => {
  if (!state.answersVisible && [...document.querySelectorAll('.ability-choices')].some(group => !group.querySelector('[aria-pressed="true"]'))) {
    $('#reveal-button').textContent = 'Choose CAN or CAN’T for every verb';
    return;
  }
  state.answersVisible = !state.answersVisible;
  renderAnswers();
});
answerButtons.forEach((button) => button.addEventListener('click', () => answerQuestion(button)));
$('#quiz-next').addEventListener('click', advanceQuiz);
$('#retry-quiz').addEventListener('click', () => {
  startQuiz();
  $('#question-text').focus();
});
$('#back-to-speak').addEventListener('click', () => setMode('speak', true));
