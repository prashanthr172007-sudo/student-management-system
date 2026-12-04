# Student Management System

A beginner-friendly, responsive student records dashboard built with plain HTML, CSS, and JavaScript. Add, find, update, and remove student records from one simple interface. Records are saved in the browser, so they are still available after a refresh.

## Problem statement

Keeping student details in scattered notes or spreadsheets can make records difficult to find and update. This project provides a small, approachable interface for organizing student names, IDs, email addresses, courses, and year or semester information without requiring a server or paid service.

## Features

- Dashboard cards for total students, available courses, and active students.
- Form to add students with required fields and basic browser validation.
- Student records table with search by student name or ID.
- Edit and delete actions for each record.
- Duplicate student ID and email checks.
- Browser `localStorage` persistence.
- Responsive sidebar, layout, and table for smaller screens.
- No framework, external API, or backend required.

The course total counts the six course options included in the form. Since the form does not track enrollment status, all saved student records are counted as active students.

## Technologies used

- HTML5 for the page structure and accessible form controls.
- CSS3 for layout, styling, and responsive behavior.
- Vanilla JavaScript for record management, search, validation, and local storage.

The page uses a system font fallback. When an internet connection is available, the optional Google Fonts import in `style.css` provides DM Sans and Manrope. The application does not depend on any paid service.

## Installation and usage

1. Download or clone this project.
2. Open the `StudentManagementSystem` folder.
3. Open `index.html` in a modern web browser.
4. Enter a student's details and select **Add Student**.
5. Use the search field to find a student. Select the pencil button to edit or the trash button to delete a record.

No package installation or server setup is needed. Student data is stored in the browser's local storage for the current browser profile and device. Clearing browser data removes these records.

## Project structure

```text
StudentManagementSystem/
├── index.html
├── style.css
├── script.js
└── README.md
```

## Git practice

This project is suitable for practicing Git workflows. For example, create a feature branch, make a small change to the dashboard or styling, review the diff, and merge the branch back into your main branch.
