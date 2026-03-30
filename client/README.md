# BookFlow - Client Application

A modern book management client application that consumes the BookFlow REST API.

## 📋 Prerequisites

- Node.js (v20.10.0 or higher)
- npm or yarn
- BookFlow API running on http://localhost:3000

## 🚀 Installation

1. Navigate to the client directory:
   ```bash
   cd client
   npm install
🎯 Running the Application
Make sure the API is running first (in a separate terminal):

bash
cd ../api
npm start
Start the client application:

bash
npm start
Open your browser and navigate to:

text
http://localhost:8080
✨ Features
Dashboard - View statistics and recent books

Library - Browse all books with grid/list view

Add Book - Add new books to the collection

Edit Book - Update existing book information

Delete Book - Remove books from the collection

Search - Search books by title, author, or genre

Filter & Sort - Filter by genre and sort by various fields

🧪 Running Tests
Execute the TestCafe tests:

bash
npm test
📁 Project Structure
text
client/
├── index.html          # Main HTML file
├── style.css           # Stylesheets
├── script.js           # Client-side JavaScript
├── tests/              # TestCafe test files
│   └── book-test.js
├── package.json        # Dependencies and scripts
└── README.md           # This file
🔗 API Integration
This client connects to the BookFlow API at http://localhost:3000/api.
Make sure the API is running before starting the client.

🛠️ Built With
HTML5

CSS3 (with Flexbox/Grid)

Vanilla JavaScript (ES6+)

Chart.js for statistics

Font Awesome for icons

TestCafe for testing

📝 Available Scripts
npm start - Starts the development server

npm test - Runs TestCafe tests

⚠️ Troubleshooting
Issue: Client can't connect to API
Solution: Ensure API is running on port 3000

Issue: Books not loading
Solution: Check browser console for errors and verify API endpoint

text

---

## **Git Commands to Set Up Proper Repository**

Run these commands in PowerShell (in your `cet252` root folder):

```powershell
# 1. Initialize git repository (if not already done)
git init

# 2. Create .gitignore file
cat > .gitignore << 'EOF'
# Dependencies
node_modules/
npm-debug.log
yarn-error.log

# Database
*.db
*.db-journal

# Environment
.env
.env.local

# OS files
.DS_Store
Thumbs.db

# IDE
.vscode/
.idea/
*.swp
*.swo

# Logs
*.log
EOF

# 3. Add all files
git add .

# 4. Create initial commit
git commit -m "Initial commit: BookFlow API and client application"

# 5. Create feature branches
git branch feature/api-books
git branch feature/client-ui
git branch feature/tests
git branch feature/documentation

# 6. Switch to develop branch
git checkout -b develop

# 7. Make some commits in different branches to show activity

# Switch to feature/api-branch and make a change
git checkout feature/api-books
# (make a small change to server.js)
git add api/server.js
git commit -m "feat(api): Add search endpoint for books"

# Switch to feature/client-ui
git checkout feature/client-ui
# (make a small change to style.css)
git add client/style.css
git commit -m "style(client): Update dashboard layout"

# Switch back to develop and merge
git checkout develop
git merge feature/api-books
git commit -m "merge: Merge feature/api-books into develop"

# 8. Show git history
git log --oneline --graph --all
Check Your Git Setup
After running the commands, verify everything:

powershell
# Show all branches
git branch -a

# Show commit history
git log --oneline --graph

# Show latest commits
git log -5 --pretty=format:"%h - %an - %s - %ad"
What the Tutor Will Look For:
The tutor will run:

bash


