const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');

const app = express();
const port = 3000; // Or any port you prefer

// Middleware to parse JSON bodies
app.use(bodyParser.json());

// Serve static files (your HTML, CSS, JS files)
app.use(express.static(__dirname));

// Serve index.html at the root path
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/index.html');
});

// Endpoint to receive data
app.post('/submit-data', (req, res) => {
  const data = req.body;

  // Process and save the data
  saveDataToCSV(data, (error) => {
    if (error) {
      console.error('Error writing to results.csv:', error);
      res.sendStatus(500);
    } else {
      console.log('Data appended to results.csv');
      res.sendStatus(200);
    }
  });
});

function saveDataToCSV(data, callback) {
  // Extract demographics data
  const demographicsData = [
    data.demographics.age,
    data.demographics.gender,
    data.demographics.codingExperience,
    data.demographics.englishLevel,
    data.demographics.dyslexia,
    data.demographics.epileptic,
    data.demographics.perfectSight,
    data.taskOrder
  ];

  // Extract task times
  const taskTimes = data.taskData.map(task => task.time.toFixed(2));

  // Calculate total time
  const totalTime = data.taskData.reduce((sum, task) => sum + parseFloat(task.time), 0).toFixed(2);

  // Combine all data
  const allData = demographicsData.concat(taskTimes, totalTime, data.totalKeyPresses, data.totalIncorrectAnswers);

  // Convert to CSV format
  const csvLine = allData.join(',');

  // Check if file exists
  const filePath = 'results.csv';
  const headers = generateCSVHeaders(data.taskData.length);

  // If the file doesn't exist, write headers
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, headers);
  }

  // Append to results.csv
  fs.appendFile(filePath, csvLine + '\n', (err) => {
    if (err) {
      callback(err);
    } else {
      callback(null);
    }
  });
}

function generateCSVHeaders(taskCount) {
  const headers = [
    'Age',
    'Gender',
    'CodingExperience',
    'EnglishLevel',
    'Dyslexia',
    'Epileptic',
    'PerfectSight',
    'TaskOrder',
    ...Array.from({ length: taskCount }, (_, i) => `Task${i + 1}Time`),
    'TotalTime', 
    'TotalKeyPresses',
    'TotalIncorrectAnswers',
  ];
  return headers.join(',') + '\n';
}

// Start the server
app.listen(port, () => {
  console.log(`Server listening at http://localhost:${port}`);
});
