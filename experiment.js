const jsPsych = initJsPsych({display_element: 'jspsych-target'});

const COLOURS = CONFIG.colours;
const KEY_FOR = CONFIG.keys;
const COLOUR_FOR_KEY = Object.fromEntries(Object.entries(KEY_FOR).map(([c, k]) => [k, c]));
const REPS_CONGRUENT = CONFIG.repsCongruent;
const REPS_INCONGRUENT = CONFIG.repsIncongruent;


const stimulusHtml = (word, ink) =>
  `<div class="word ink-${ink}" id="stim">${word.toUpperCase()}</div>`;

function buildTrialList() {
  const list = [];
  for (const colour of COLOURS) {
    for (let i = 0; i < REPS_CONGRUENT; i++)
      list.push({ word: colour, ink_colour: colour, condition: 'congruent' });
    for (const word of COLOURS) {
      if (word === colour) continue;
      for (let i = 0; i < REPS_INCONGRUENT; i++)
        list.push({ word: word, ink_colour: colour, condition: 'incongruent' });
    }
  }
  return jsPsych.randomization.shuffle(list);
}

const instructions = {
  type: jsPsychHtmlKeyboardResponse,
  stimulus: `
    <div class="instructions">
      <h2>Stroop task</h2>
      <p>On each trial a colour word (RED, GREEN, BLUE or YELLOW) will appear.</p>
      <p>Your job is to respond to the <strong>ink colour</strong> the word is printed in
         and <strong>ignore what the word says</strong>.</p>
      <p>Press <kbd>R</kbd> for red, <kbd>G</kbd> for green, <kbd>B</kbd> for blue,
         <kbd>Y</kbd> for yellow. The key reminder stays at the bottom of the screen.</p>
      <p>Respond as quickly and accurately as you can.</p>
      <p>Press <kbd>SPACE</kbd> to begin.</p>
    </div>`,
  choices: [' ']
};

function makeTrials() {
  const trials = [];
  buildTrialList().forEach((t, i) => {
    trials.push({
      type: jsPsychHtmlKeyboardResponse,
      stimulus: '<div class="word fixation">+</div>',
      choices: 'NO_KEYS',
      trial_duration: CONFIG.fixationMs
    });
    trials.push({
      type: jsPsychHtmlKeyboardResponse,
      stimulus: stimulusHtml(t.word, t.ink_colour),
      choices: Object.keys(COLOUR_FOR_KEY),
      response_ends_trial: true,
      on_finish: (data) => {
        data.key_pressed = data.response;                       // rt is timed from word onset
        data.correct = data.response === KEY_FOR[data.ink_colour];
        data.rt_ms = Math.round(data.rt);
      },
      data: Object.assign({ task: 'stroop', trial_number: i + 1 }, t)
    });
  });
  return trials;
}

const CSV_COLUMNS = CONFIG.csvColumns;

function buildCSV() {
  const rows = jsPsych.data.get().filter({ task: 'stroop' }).values();
  const lines = [CSV_COLUMNS.join(',')];
  rows.forEach(r => lines.push(CSV_COLUMNS.map(c => r[c]).join(',')));
  return lines.join('\n') + '\n';
}

function downloadCSV() {
  const blob = new Blob([buildCSV()], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = CONFIG.csvFilename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(a.href);
}

const endScreen = {
  type: jsPsychHtmlKeyboardResponse,
  stimulus: `
    <div class="instructions">
      <h2>Finished - thank you!</h2>
      <p>Click the button to download your results as a CSV file.</p>
      <p><button class="download" id="download-btn">Download results (CSV)</button></p>
    </div>`,
  choices: 'NO_KEYS',
  on_load: () => document.getElementById('download-btn').addEventListener('click', downloadCSV)
};

jsPsych.run([instructions, ...makeTrials(), endScreen]);