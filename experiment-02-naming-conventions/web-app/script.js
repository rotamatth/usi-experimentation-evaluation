// Global Variables
let currentTask = 0;
let totalTasks = 16; // Matches the total number of sentences
let taskData = [];
let startTime;
let demographicsCompleted = false; // Track if demographics is completed
let currentCallback = null; // Store callback globally
let optionButtons = [];
let awaitingInput = false;
let demographics = {};
let inTraining = false;
let waitingForEnter = false; // Indicates if we're waiting for ENTER key
let totalIncorrectAnswers = 0;
let totalKeyPresses = 0;

// Training Variables
let trainingSentence = "";
let trainingCorrectAnswer = "";
let trainingOptionType = "";

// Task Orders
const taskOrder1 = [
  "normal", "camel", "normal", "camel",
  "normal", "camel", "normal", "camel",
  "normal", "camel", "normal", "camel",
  "normal", "camel", "normal", "camel"
];
const taskOrder2 = [
  "camel", "normal", "camel", "normal",
  "camel", "normal", "camel", "normal",
  "camel", "normal", "camel", "normal",
  "camel", "normal", "camel", "normal"
];

let currentTaskOrder = taskOrder1;
let taskOrderUsed = 'taskOrder1';

// Function to alternate task order across runs using localStorage
function setNextTaskOrder() {
  // Retrieve the last used task order from localStorage
  const lastTaskOrderUsed = localStorage.getItem('lastTaskOrderUsed');

  if (lastTaskOrderUsed === 'taskOrder1') {
    currentTaskOrder = taskOrder2;
    taskOrderUsed = 'taskOrder2';
  } else {
    currentTaskOrder = taskOrder1;
    taskOrderUsed = 'taskOrder1';
  }

  // Store the current task order as the last used for next run
  localStorage.setItem('lastTaskOrderUsed', taskOrderUsed);
}

// Initialize with the alternating task order
setNextTaskOrder();

// Sentences
const sentences = [
  "move south",
  "find north",
  "run fast",
  "jump high",
  "climb the tall hill",
  "swim across the river",
  "read the long book",
  "write a short story",
  "listen to the beautiful morning birds",
  "stand on the edge of glory",
  "build a house near the lake",
  "drive the car down the road",
  "explore the dense forest during a stormy night",
  "play the piano under the soft moonlight",
  "travel to distant lands with endless curiosity",
  "imagine the future world with advanced technology",
];

const correctAnswers = {
  "move south": { normal: "move-south", camel: "moveSouth" },
  "find north": { normal: "find-north", camel: "findNorth" },
  "run fast": { normal: "run-fast", camel: "runFast" },
  "jump high": { normal: "jump-high", camel: "jumpHigh" },
  "climb the tall hill": { normal: "climb-the-tall-hill", camel: "climbTheTallHill" },
  "swim across the river": { normal: "swim-across-the-river", camel: "swimAcrossTheRiver" },
  "read the long book": { normal: "read-the-long-book", camel: "readTheLongBook" },
  "write a short story": { normal: "write-a-short-story", camel: "writeAShortStory" },
  "listen to the beautiful morning birds": {
    normal: "listen-to-the-beautiful-morning-birds",
    camel: "listenToTheBeautifulMorningBirds",
  },
  "stand on the edge of glory": {
    normal: "stand-on-the-edge-of-glory",
    camel: "standOnTheEdgeOfGlory",
  },
  "build a house near the lake": {
    normal: "build-a-house-near-the-lake",
    camel: "buildAHouseNearTheLake",
  },
  "drive the car down the road": {
    normal: "drive-the-car-down-the-road",
    camel: "driveTheCarDownTheRoad",
  },
  "explore the dense forest during a stormy night": {
    normal: "explore-the-dense-forest-during-a-stormy-night",
    camel: "exploreTheDenseForestDuringAStormyNight",
  },
  "play the piano under the soft moonlight": {
    normal: "play-the-piano-under-the-soft-moonlight",
    camel: "playThePianoUnderTheSoftMoonlight",
  },
  "travel to distant lands with endless curiosity": {
    normal: "travel-to-distant-lands-with-endless-curiosity",
    camel: "travelToDistantLandsWithEndlessCuriosity",
  },
  "imagine the future world with advanced technology": {
    normal: "imagine-the-future-world-with-advanced-technology",
    camel: "imagineTheFutureWorldWithAdvancedTechnology",
  },
};

// Normal options
const options = [
  ["move-south", "move-source", "more-south", "mover-sound"],
  ["find-north", "fined-north", "find-noth", "fine-north"],
  ["run-fast", "ran-fast", "run-far", "running-fast"],
  ["jump-high", "jump-higher", "jump-hike", "jump-height"],
  ["climb-the-tall-hill", "climb-a-hall-hill", "clime-the-tall-hall", "climb-the-hall-hill"],
  ["swim-across-the-river", "swam-across-the-river", "swim-across-the-ocean", "swim-beyond-the-river"],
  ["read-the-long-book", "reed-the-long-book", "read-the-short-book", "read-the-longest-book"],
  ["write-a-short-story", "wrote-a-short-story", "write-the-short-story", "write-a-long-story"],
  ["listen-to-the-beautiful-morning-birds", "listen-to-the-beautiful-night-birds", "hear-the-beautiful-morning-birds", "listen-to-the-long-morning-birds"],
  ["stand-on-the-edge-of-glory", "stand-on-the-end-of-glory", "stand-on-the-edge-of-pride", "stand-on-the-tip-of-glory"],
  ["build-a-house-near-the-lake", "built-a-house-near-the-lake", "build-a-home-near-the-river", "build-a-house-close-to-the-lake"],
  ["drive-the-car-down-the-road", "drives-the-car-down-the-road", "drive-the-bike-down-the-road", "drive-the-car-up-the-road"],
  ["explore-the-dense-forest-during-a-stormy-night", "explored-the-dense-forest-during-a-stormy-night", "explore-the-wet-forest-during-a-stormy-night", "explore-the-dense-jungle-during-a-stormy-night"],
  ["play-the-piano-under-the-soft-moonlight", "plays-the-piano-under-the-soft-moonlight", "play-the-violin-under-the-soft-moonlight", "play-the-piano-under-the-bright-moonlight"],
  ["travel-to-distant-lands-with-endless-curiosity", "travels-to-distant-lands-with-endless-curiosity", "travel-to-distant-horizons-with-endless-curiosity", "travel-to-distant-lands-with-limited-curiosity"],
  ["imagine-the-future-world-with-advanced-technology", "imagines-the-future-world-with-advanced-technology", "imagine-the-present-world-with-advanced-technology", "imagine-the-future-world-with-ancient-technology"],
];

// Camel-case options
const camelOptions = [
  ["moveSouth", "moveSource", "moreSouth", "moverSound"],
  ["findNorth", "finedNorth", "findNoth", "fineNorth"],
  ["runFast", "ranFast", "runFar", "runningFast"],
  ["jumpHigh", "jumpHigher", "jumpHike", "jumpHeight"],
  ["climbTheTallHill", "climbAHallHill", "climeTheTallHall", "climbTheHallHill"],
  ["swimAcrossTheRiver", "swamAcrossTheRiver", "swimAcrossTheOcean", "swimBeyondTheRiver"],
  ["readTheLongBook", "reedTheLongBook", "readTheShortBook", "readTheLongestBook"],
  ["writeAShortStory", "wroteAShortStory", "writeTheShortStory", "writeALongStory"],
  ["listenToTheBeautifulMorningBirds", "listenToTheBeautifulNightBirds", "hearTheBeautifulMorningBirds", "listenToTheLongMorningBirds"],
  ["standOnTheEdgeOfGlory", "standOnTheEndOfGlory", "standOnTheEdgeOfPride", "standOnTheTipOfGlory"],
  ["buildAHouseNearTheLake", "builtAHouseNearTheLake", "buildAHomeNearTheRiver", "buildAHouseCloseToTheLake"],
  ["driveTheCarDownTheRoad", "drivesTheCarDownTheRoad", "driveTheBikeDownTheRoad", "driveTheCarUpTheRoad"],
  ["exploreTheDenseForestDuringAStormyNight", "exploredTheDenseForestDuringAStormyNight", "exploreTheWetForestDuringAStormyNight", "exploreTheDenseJungleDuringAStormyNight"],
  ["playThePianoUnderTheSoftMoonlight", "playsThePianoUnderTheSoftMoonlight", "playTheViolinUnderTheSoftMoonlight", "playThePianoUnderTheBrightMoonlight"],
  ["travelToDistantLandsWithEndlessCuriosity", "travelsToDistantLandsWithEndlessCuriosity", "travelToDistantHorizonsWithEndlessCuriosity", "travelToDistantLandsWithLimitedCuriosity"],
  ["imagineTheFutureWorldWithAdvancedTechnology", "imaginesTheFutureWorldWithAdvancedTechnology", "imagineThePresentWorldWithAdvancedTechnology", "imagineTheFutureWorldWithAncientTechnology"],
];

// Shuffling function that ensures the correct answer is included
function shuffleArray(array, correctAnswer) {
  // Ensure the correct answer is included in the array
  if (!array.includes(correctAnswer)) {
    array[array.length - 1] = correctAnswer; // Replace the last element if missing
  }

  // Fisher-Yates Shuffle Algorithm
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1)); // Generate a random index
    [array[i], array[j]] = [array[j], array[i]];   // Swap elements
  }

  return array;
}

// Generate shuffled options arrays
const shuffledOptions = options.map((taskOptions, index) =>
  shuffleArray([...taskOptions], correctAnswers[sentences[index]].normal)
);

const shuffledCamelOptions = camelOptions.map((taskOptions, index) =>
  shuffleArray([...taskOptions], correctAnswers[sentences[index]].camel)
);

// Verify that the correct answers are included
sentences.forEach((sentence, index) => {
  const normalCorrect = correctAnswers[sentence].normal;
  const camelCorrect = correctAnswers[sentence].camel;

  if (!shuffledOptions[index].includes(normalCorrect)) {
    console.error(`Correct normal answer "${normalCorrect}" missing in shuffled options for sentence "${sentence}"`);
  }

  if (!shuffledCamelOptions[index].includes(camelCorrect)) {
    console.error(`Correct camel answer "${camelCorrect}" missing in shuffled camel options for sentence "${sentence}"`);
  }
});


// Functions
function normalizeSentence(sentence, format) {
  const normalized = sentence.trim().replace(/\s+/g, " "); // Normalize spaces
  if (format === "normal") {
    return normalized.replace(/\s+/g, "-").toLowerCase(); // Replace spaces with hyphens
  }
  if (format === "camel") {
    return normalized
      .split(" ")
      .map((word, i) =>
        i === 0 ? word.toLowerCase() : word[0].toUpperCase() + word.slice(1)
      )
      .join(""); // Camel case
  }
  throw new Error(`Unknown format: ${format}`);
}

function setupOptions(choices, targetSentence, callback, optionsContainerId) {
  console.log("Setting up options for:", targetSentence);

  // Do not set awaitingInput here
  currentCallback = callback;

  const optionsContainer = document.querySelector(optionsContainerId);
  optionsContainer.innerHTML = ""; // Clear previous options
  optionButtons = [];

  const currentOptionType = inTraining ? trainingOptionType : currentTaskOrder[currentTask];
  const correctAnswer = inTraining ? trainingCorrectAnswer : correctAnswers[targetSentence][currentOptionType];

  // Validate that the correct answer exists in the provided choices
  if (!choices.includes(correctAnswer)) {
    console.error(
      `Correct answer "${correctAnswer}" is missing in the provided choices!`
    );
    return; // Stop if the correct answer is not in choices
  }

  console.log(
    `Expected Correct Answer: "${correctAnswer}" | Choices:`,
    choices
  );

  choices.forEach((choice, idx) => {
    const btn = document.createElement("button");
    btn.innerText = choice;
    btn.dataset.index = idx;
    btn.disabled = false; // Enable buttons for input

    const label = document.createElement("span");
    label.innerText = (idx + 1) + ". "; // Number the options
    label.style.marginRight = "10px";

    const optionDiv = document.createElement("div");
    optionDiv.appendChild(label);
    optionDiv.appendChild(btn);
    optionsContainer.appendChild(optionDiv);

    // Add event listener for button click
    btn.addEventListener("click", () => {
      awaitingInput = false;
      handleChoice(idx, targetSentence);
    });

    optionButtons.push(btn);
  });
}


function handleKeyPress(event) {
  const key = event.key;

  // Debugging: Log the key press and current flags
  console.log(`Key pressed: ${key}, waitingForEnter: ${waitingForEnter}, awaitingInput: ${awaitingInput}, inTraining: ${inTraining}`);

  // Handle the Enter key for starting tasks/training
  if (waitingForEnter && key === "Enter") {
    waitingForEnter = false; // Reset waiting flag

    if (inTraining) {
      // Transition to show training options
      document.getElementById("training-options").style.display = "block";
      document.getElementById("training-instructions").style.display = "none";
    } else {
      // Transition to show task options
      document.getElementById("task-options").style.display = "block";
      document.getElementById("task-instructions").style.display = "none";
    }

    startTime = Date.now(); // Start the timer
    awaitingInput = true; // Set flag to accept input
    console.log("Enter key pressed: Transition complete");
    return;
  }

  // Ignore keypress if we're not awaiting input
  if (!awaitingInput) {
    console.log("Key press ignored: Not awaiting input");
    return;
  }

  // Handle number keys for selecting options
  const index = parseInt(key) - 1; // Convert key to index (1-based)
  if (index >= 0 && index < optionButtons.length) {
    totalKeyPresses++; // Increment total keypress count
    awaitingInput = false; // Disable further input until next phase
    handleChoice(index, inTraining ? trainingSentence : sentences[currentTask]);
  } else {
    console.log("Invalid key press: Not a valid option number");
  }
}

function handleChoice(idx, targetSentence) {
  const selectedButton = optionButtons[idx];
  const currentOptionType = inTraining ? trainingOptionType : currentTaskOrder[currentTask];

  // Fetch the correct answer from the predefined mapping or training answer
  const correctAnswer = inTraining ? trainingCorrectAnswer : correctAnswers[targetSentence][currentOptionType];

  // Get the user's selected answer directly
  const userAnswer = selectedButton.innerText.trim();

  console.log(
    `Task ${inTraining ? "Training" : currentTask + 1}:`,
    `Target Sentence: "${targetSentence}"`,
    `| User Answer: "${userAnswer}"`,
    `| Expected: "${correctAnswer}"`,
    `| Match: ${userAnswer === correctAnswer}`
  );

  const endTime = Date.now();
  const timeTaken = (endTime - startTime) / 1000; // Convert milliseconds to seconds

  if (inTraining) {
    if (userAnswer === correctAnswer) {
      alert("Correct! Now proceed to the demographics.");
      if (currentCallback) currentCallback();
    } else {
      alert("Incorrect. Please try again.");
      awaitingInput = true;
      totalIncorrectAnswers++; // Increment incorrect answers for training
    }
    return;
  }

  if (userAnswer === correctAnswer) {
    // Store task data only if the answer is correct
    taskData.push({
      task: currentTask + 1,
      sentence: targetSentence,
      choice: userAnswer,
      correct: true,
      time: timeTaken // Store time in seconds
    });
    alert("Correct!");
    if (currentCallback) currentCallback();
  } else {
    alert("Incorrect. Please try again.");
    awaitingInput = true;
    totalIncorrectAnswers++; // Increment incorrect answers for tasks
  }
}

// Logging results in the console for testing
function finishExperiment() {
  hideAllSections();
  document.querySelector("#thank-you").classList.remove("hidden");
  document.querySelector("#thank-you").classList.add("active");

  // Log the results for debugging
  console.log(`Total Key Presses: ${totalKeyPresses}`);
  console.log(`Total Incorrect Answers: ${totalIncorrectAnswers}`);
  console.log("Demographics Data:", demographics);
  console.log("Task Data:", taskData);

  // Prepare data for sending to the server
  const dataToSend = {
    demographics: demographics,
    taskOrder: taskOrderUsed,
    taskData: taskData,
    totalKeyPresses: totalKeyPresses,
    totalIncorrectAnswers: totalIncorrectAnswers,
  };

  // Send the data to the server
  sendDataToServer(dataToSend);

  // Optionally show the download button
  showDownloadButton();
}

function nextTask() {
  if (currentTask >= totalTasks) {
    finishExperiment();
    return;
  }

  // Update the task number in the UI
  document.getElementById('current-task').innerText = currentTask + 1;
  document.getElementById('total-tasks').innerText = totalTasks;

  // Reset timers and flags
  awaitingInput = false;
  waitingForEnter = true;

  // Show the instruction
  document.getElementById('task-instructions').style.display = 'block';

  // Hide the options container initially
  document.getElementById('task-options').style.display = 'none';

  console.log(`Task ${currentTask + 1}/${totalTasks}`);
  const taskSentence = sentences[currentTask];

  // Use shuffled options based on task order
  const taskOptions =
    currentTaskOrder[currentTask] === "camel"
      ? shuffledCamelOptions[currentTask]
      : shuffledOptions[currentTask];

  // Update the sentence in the UI
  document.getElementById('task-sentence').innerText = taskSentence;

  // Set up options but hide them until ENTER is pressed
  setupOptions(taskOptions, taskSentence, () => {
    currentTask++;
    nextTask();
  }, "#task-options");
}

function hideAllSections() {
  document.querySelectorAll(".page").forEach((section) => {
    section.classList.add("hidden");
    section.classList.remove("active");
  });
}
document.addEventListener('keydown', handleKeyPress);

function startTraining() {
  hideAllSections(); // Hide all other sections
  const trainingSection = document.querySelector("#training");
  trainingSection.classList.remove("hidden");
  trainingSection.classList.add("active");

  // Set phase flags
  inTraining = true; // Mark as training phase
  waitingForEnter = true; // Enable waiting for Enter key
  awaitingInput = false; // Disable immediate input

  // Set training sentence and correct answer
  trainingSentence = "go west";
  trainingCorrectAnswer = "go-west";
  trainingOptionType = "normal";

  const trainingOptions = ["go-west", "go-east", "go-south", "go-north"];
  const shuffledTrainingOptions = shuffleArray([...trainingOptions]);

  // Update UI with training sentence and instructions
  document.getElementById("training-sentence").innerText = trainingSentence;
  document.getElementById("training-instructions").style.display = "block"; // Show instructions
  document.getElementById("training-options").style.display = "none"; // Hide options initially

  // Set up options for the training phase
  setupOptions(
    shuffledTrainingOptions,
    trainingSentence,
    () => {
      inTraining = false; // Mark training as completed
      showDemographics(); // Move to demographics form
    },
    "#training-options"
  );
}

function showDemographics() {
  hideAllSections();
  document.querySelector("#demographics").classList.remove("hidden");
  document.querySelector("#demographics").classList.add("active");

  const demographicsForm = document.querySelector("#demographics-form");
  demographicsForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const formData = new FormData(demographicsForm);
    demographics = {
      age: formData.get("age"),
      gender: formData.get("gender"),
      codingExperience: formData.get("codingExperience"),
      englishLevel: formData.get("englishLevel"),
      dyslexia: formData.get("dyslexia"),
      epileptic: formData.get("epileptic"),
      perfectSight: formData.get("perfectSight"),
    };
    // Proceed to tasks
    startTasks();
  });
}

function startTasks() {
  hideAllSections();
  document.querySelector("#tasks").classList.remove("hidden");
  document.querySelector("#tasks").classList.add("active");
  nextTask();
}

function sendDataToServer(data) {
  fetch("/submit-data", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  })
    .then((response) => {
      if (response.ok) {
        console.log("Data successfully sent to the server.");
      } else {
        console.error("Error sending data to the server.");
        showDownloadButton();
      }
    })
    .catch((error) => {
      console.error("Network error:", error);
      showDownloadButton();
    });
}

function showDownloadButton() {
  const downloadButton = document.getElementById("download-results-button");
  if (downloadButton) {
    downloadButton.style.display = "inline-block"; // Make the button visible
  }
}

function downloadResults() {
  // Prepare data to save
  const dataToSave = {
    demographics: demographics,
    taskOrder: taskOrderUsed,
    taskData: taskData,
    totalKeyPresses: totalKeyPresses,
    totalIncorrectAnswers: totalIncorrectAnswers,
  };

  // Convert data to CSV format
  const csvContent = generateCSV(dataToSave);

  // Create a Blob from the CSV data
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });

  // Create a link to download the CSV file
  const link = document.createElement("a");
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "results.csv");
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  alert("Your results have been downloaded as 'results.csv'. Please send this file back to us.");
}

function generateCSV(data) {
  let csvLines = [];

  // Calculate total time
  const totalTime = data.taskData.reduce((sum, task) => sum + parseFloat(task.time), 0).toFixed(2);

  // Add headers
  const headers = [
    "Age",
    "Gender",
    "CodingExperience",
    "EnglishLevel",
    "Dyslexia",
    "Epileptic",
    "PerfectSight",
    "TaskOrder",
    ...data.taskData.map((_, i) => `Task${i + 1}Time`),
    "TotalTime", // Add TotalTime to headers
    "TotalKeyPresses",
    "TotalIncorrectAnswers",
  ];
  csvLines.push(headers.join(","));

  // Add data
  const demographicsData = [
    data.demographics.age,
    data.demographics.gender,
    data.demographics.codingExperience,
    data.demographics.englishLevel,
    data.demographics.dyslexia,
    data.demographics.epileptic,
    data.demographics.perfectSight,
    data.taskOrder,
  ];

  const taskTimes = data.taskData.map((task) => task.time.toFixed(2));
  const allData = demographicsData.concat(taskTimes, totalTime, data.totalKeyPresses, data.totalIncorrectAnswers);
  csvLines.push(allData.join(","));

  return csvLines.join("\n");
}