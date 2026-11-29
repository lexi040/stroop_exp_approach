const CONFIG = {
  colours: ['red', 'green', 'blue', 'yellow'],
  // colour -> response key (keep in sync with the key reminder in index.html
  keys: { red: 'r', green: 'g', blue: 'b', yellow: 'y' },
  repsCongruent: 6,     // per colour: 4 colours x 6 = 24 congruent trials
  repsIncongruent: 2,   // per word/ink mismatch: 12 pairs x 2 = 24 incongruent trials
  fixationMs: 500,
  csvColumns: ['trial_number', 'word', 'ink_colour', 'condition',
               'key_pressed', 'correct', 'rt_ms'],
  csvFilename: 'stroop_results.csv'
};