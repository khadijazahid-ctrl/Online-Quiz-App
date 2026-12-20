// Usage: npm run seed
// Creates the admin account (if missing) and 12 sample quizzes.
// Re-running is safe: it replaces only quizzes with the same titles, so quizzes
// you create from the admin page are kept.
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Quiz = require('./models/Quiz');

// q(question text, [options], index of the correct option starting from 0)
const q = (text, options, correctIndex) => ({ text, options, correctIndex });

const quizzes = [
  {
    title: 'JavaScript Basics', category: 'Programming', timeLimitMinutes: 4,
    description: 'Core language behavior every web developer should know.',
    questions: [
      q('Which keyword declares a block-scoped variable that can be reassigned?', ['var', 'let', 'const', 'static'], 1),
      q('What does typeof null return?', ['"null"', '"undefined"', '"object"', '"number"'], 2),
      q('Which method adds an item to the end of an array?', ['push()', 'pop()', 'shift()', 'unshift()'], 0),
      q('What is the result of "5" + 3?', ['8', '"53"', 'NaN', 'Error'], 1),
      q('Which method converts a JSON string into an object?', ['JSON.stringify()', 'JSON.parse()', 'JSON.object()', 'JSON.toObject()'], 1),
    ],
  },
  {
    title: 'Python Basics', category: 'Programming', timeLimitMinutes: 4,
    description: 'Syntax and core concepts of Python.',
    questions: [
      q('Which keyword defines a function in Python?', ['func', 'def', 'function', 'lambda'], 1),
      q('What is the output of len([1, 2, 3])?', ['2', '3', '4', 'Error'], 1),
      q('Which data type is immutable?', ['list', 'dict', 'tuple', 'set'], 2),
      q('Which symbol starts a single-line comment?', ['//', '#', '/*', '--'], 1),
      q('What is the result of 7 // 2?', ['3.5', '3', '4', '2'], 1),
    ],
  },
  {
    title: 'HTML & CSS Essentials', category: 'Web', timeLimitMinutes: 4,
    description: 'Markup and styling fundamentals.',
    questions: [
      q('Which tag creates a hyperlink?', ['<link>', '<a>', '<href>', '<url>'], 1),
      q('Which CSS property changes text color?', ['font-color', 'text-color', 'color', 'foreground'], 2),
      q('What does display: flex enable?', ['Flexbox layout', 'Table layout', 'Floating text', 'Print styles'], 0),
      q('Which tag defines the largest heading?', ['<h6>', '<h1>', '<head>', '<header>'], 1),
      q('Which lists the CSS box model from inside to outside?', ['Content, padding, border, margin', 'Content, margin, padding, border', 'Padding, content, border, margin', 'Border, padding, content, margin'], 0),
    ],
  },
  {
    title: 'React Essentials', category: 'Web', timeLimitMinutes: 5,
    description: 'Components, hooks and rendering in React.',
    questions: [
      q('Which hook adds state to a function component?', ['useEffect', 'useState', 'useRef', 'useMemo'], 1),
      q('What does JSX stand for?', ['JavaScript XML', 'Java Syntax Extension', 'JSON XML', 'JavaScript Extra'], 0),
      q('Which attribute should each item rendered with map() have?', ['id', 'key', 'index', 'name'], 1),
      q('When does useEffect with an empty dependency array run?', ['On every render', 'Only after the first render', 'Never', 'Only on unmount'], 1),
      q('How do you pass data from a parent component to a child?', ['Props', 'Cookies', 'Route params only', 'Class names'], 0),
    ],
  },
  {
    title: 'Databases & SQL', category: 'Databases', timeLimitMinutes: 4,
    description: 'Relational database concepts and basic queries.',
    questions: [
      q('Which command retrieves data from a table?', ['GET', 'SELECT', 'FETCH', 'OPEN'], 1),
      q('What does a primary key do?', ['Uniquely identifies each row', 'Encrypts a table', 'Allows duplicate rows', 'Links two databases'], 0),
      q('Which clause filters rows before grouping?', ['ORDER BY', 'GROUP BY', 'WHERE', 'LIMIT'], 2),
      q('What is the purpose of a JOIN?', ['Combine rows from related tables', 'Delete duplicate rows', 'Create a backup', 'Rename a column'], 0),
      q('Which of these is not a SQL database?', ['PostgreSQL', 'MySQL', 'MongoDB', 'SQLite'], 2),
    ],
  },
  {
    title: 'MongoDB Basics', category: 'Databases', timeLimitMinutes: 4,
    description: 'Documents, collections and common operators.',
    questions: [
      q('How does MongoDB store data?', ['Tables and rows', 'Documents in BSON format', 'Plain text files', 'Spreadsheets'], 1),
      q('Which SQL concept is closest to a MongoDB collection?', ['Row', 'Table', 'Column', 'Index'], 1),
      q('Which method inserts a single document?', ['insertOne()', 'addRow()', 'push()', 'createTable()'], 0),
      q('What is the default unique identifier field called?', ['_id', 'id', 'uid', 'key'], 0),
      q('Which operator means "greater than"?', ['$gt', '$more', '$big', '$max'], 0),
    ],
  },
  {
    title: 'Data Structures', category: 'Computer Science', timeLimitMinutes: 5,
    description: 'Stacks, queues, trees and complexity.',
    questions: [
      q('Which data structure follows LIFO order?', ['Queue', 'Stack', 'Array', 'Tree'], 1),
      q('What is the time complexity of binary search?', ['O(n)', 'O(log n)', 'O(n²)', 'O(1)'], 1),
      q('What is the average lookup time in a hash table?', ['O(1)', 'O(n)', 'O(log n)', 'O(n log n)'], 0),
      q('Which data structure follows FIFO order?', ['Stack', 'Queue', 'Heap', 'Trie'], 1),
      q('Which graph traversal visits nodes level by level?', ['DFS', 'BFS', 'Inorder', 'Postorder'], 1),
    ],
  },
  {
    title: 'Operating Systems', category: 'Computer Science', timeLimitMinutes: 4,
    description: 'Processes, memory and scheduling.',
    questions: [
      q('Which component decides which process gets the CPU next?', ['Scheduler', 'Compiler', 'Linker', 'Assembler'], 0),
      q('What is a deadlock?', ['Processes waiting on each other forever', 'CPU overheating', 'A full disk', 'A network outage'], 0),
      q('What does virtual memory do?', ['Uses disk space to extend RAM', 'Speeds up the CPU cache', 'Stores GPU textures', 'Replaces the BIOS'], 0),
      q('Which of these is not a standard process state?', ['Running', 'Ready', 'Waiting', 'Compiling'], 3),
      q('What is the kernel?', ['The core of the OS that manages hardware', 'A text editor', 'A web browser', 'An antivirus tool'], 0),
    ],
  },
  {
    title: 'Computer Networks', category: 'Computer Science', timeLimitMinutes: 4,
    description: 'Protocols, ports and the OSI model.',
    questions: [
      q('Which OSI layer handles routing?', ['Data link', 'Network', 'Transport', 'Session'], 1),
      q('What is the default port for HTTPS?', ['80', '21', '443', '25'], 2),
      q('What does DNS do?', ['Translates domain names to IP addresses', 'Encrypts email', 'Assigns MAC addresses', 'Blocks malware'], 0),
      q('Which protocol is connectionless?', ['TCP', 'UDP', 'HTTP', 'FTP'], 1),
      q('How long is an IPv4 address?', ['16 bits', '32 bits', '64 bits', '128 bits'], 1),
    ],
  },
  {
    title: 'Machine Learning Fundamentals', category: 'AI', timeLimitMinutes: 5,
    description: 'Concepts behind training and evaluating models.',
    questions: [
      q('Which technique helps reduce overfitting?', ['Adding more layers', 'Dropout', 'Training longer', 'Using a smaller dataset'], 1),
      q('Which task is an example of supervised learning?', ['Clustering customers', 'Image classification with labels', 'Dimensionality reduction', 'Anomaly detection without labels'], 1),
      q('What does the learning rate control?', ['Batch size', 'Size of each weight update', 'Number of epochs', 'Number of features'], 1),
      q('Which metric suits a heavily imbalanced classification problem best?', ['Accuracy', 'F1 score', 'Mean squared error', 'R-squared'], 1),
      q('What does gradient descent minimize?', ['The dataset', 'The loss function', 'The number of parameters', 'The learning rate'], 1),
    ],
  },
  {
    title: 'Neural Networks & Deep Learning', category: 'AI', timeLimitMinutes: 5,
    description: 'Layers, activations and training basics.',
    questions: [
      q('Which activation function outputs values between 0 and 1?', ['ReLU', 'Sigmoid', 'Tanh', 'Softplus'], 1),
      q('What does backpropagation compute?', ['Gradients of the loss', 'Dataset labels', 'The learning rate', 'The batch size'], 0),
      q('Which type of network is most commonly used for images?', ['Convolutional neural network', 'Decision stump', 'Linear regression', 'K-means'], 0),
      q('Which layer converts scores into class probabilities?', ['Dropout', 'Pooling', 'Softmax', 'Flatten'], 2),
      q('What is an epoch?', ['One full pass over the training data', 'One mini-batch', 'One neuron', 'One layer'], 0),
    ],
  },
  {
    title: 'General Knowledge', category: 'General', timeLimitMinutes: 3,
    description: 'A quick mixed round.',
    questions: [
      q('What is the capital of Australia?', ['Sydney', 'Canberra', 'Melbourne', 'Perth'], 1),
      q('Which is the largest planet in our solar system?', ['Earth', 'Saturn', 'Jupiter', 'Neptune'], 2),
      q('What is the chemical formula of water?', ['H2O', 'CO2', 'NaCl', 'O2'], 0),
      q('Which is the largest ocean?', ['Atlantic', 'Indian', 'Pacific', 'Arctic'], 2),
      q('How many sides does a hexagon have?', ['5', '6', '7', '8'], 1),
    ],
  },
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);

  let admin = await User.findOne({ email: 'admin@quiz.app' });
  if (!admin) {
    admin = await User.create({
      name: 'Admin', email: 'admin@quiz.app', role: 'admin',
      password: await bcrypt.hash('admin123', 12),
    });
    console.log('Admin created: admin@quiz.app / admin123  (change this password)');
  }

  await Quiz.deleteMany({ title: { $in: quizzes.map((x) => x.title) } });
  await Quiz.insertMany(quizzes.map((x) => ({ ...x, createdBy: admin._id })));

  console.log(`${quizzes.length} quizzes created`);
  process.exit(0);
})();