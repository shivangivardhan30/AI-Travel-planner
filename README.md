# AI Study Planner

An AI-powered Study Planner that helps students automatically generate a balanced study schedule based on available daily study hours and remaining days before each exam.

## Features

- **Dynamic Priority Engine**: Subjects with closer exam dates get more study time automatically.
- **Modern Glassmorphism Design**: Provides a sleek, highly responsive, and beautiful user experience out of the box with `Outfit` typography and dark mode aesthetics.
- **Easy Print / PDF**: Native support for downloading your study schedule via the browser's PDF engine for a clean output.

## Tech Stack
- Frontend: Vanilla HTML, CSS (Custom Design System), and JavaScript.
- Backend: Node.js (Express)

## How to Run Locally

You will need Node.js installed on your computer.

1. **Navigate to the project directory**:
   ```bash
   cd "C:\Users\hp\Documents\project 1\AIstudyPlanner"
   ```

2. **Start the Application**:
   Using the path to node.exe (since node might not be in your user shell's path directly):
   ```bash
   node server.js
   ```
   Or if node is globally available:
   ```bash
   node server.js
   ```

3. **Visit the App**:
   Open your browser and navigate to `http://localhost:5000`. You will see the beautiful app ready to use!

## How the Algorithm Works
The system calculates a "priority" based on the relationship `Priority = 1 / Days_Left`. Subjects with exams closer in date have a smaller `Days_Left`, leading to a higher priority score. Total daily study hours are then proportionally allocated across the subjects relative to their priority scores.

## Resume Bullet Points
If you wish to feature this on a resume, here are a few bullets:

- **AI Study Planner for Students**
- Developed a full-stack web application that dynamically generates automated study schedules based on exam deadlines and study hours.
- Implemented a time-allocation scheduling logic to optimize study time by assigning higher priority proportional to impending exam dates.
- Engineered a modular codebase using HTML, CSS, JavaScript, and Node.js (Express) with a modern glassmorphism frontend.
