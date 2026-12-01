# FDAFinal — Excel / SQL Exam Practice

A small study site built from `excel-sql-exam-practice.pdf` (70 questions). No build step, no dependencies.

## Run it

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8765
```

then visit <http://127.0.0.1:8765>.

## Tabs

- **Review** (`index.html`) — flashcards. Flip a card, mark it ✓ *Know* or ✗ *Still learning*, and ★ star the ones giving you trouble. Filter by section, starred, still learning, not yet reviewed, or known. Progress and stars are saved in your browser (localStorage).
- **Quiz** (`quiz.html`) — open-response quiz. Choose all questions or only starred ones, a section, and how many questions. Answers are auto-graded against the key points of the model answer; differences are highlighted and you can override any grade as correct/incorrect.

## How grading works

Each answer in `js/data.js` marks its key points like `[[shown text::synonym::synonym]]`. A key point counts as covered when your answer contains all the words of any one synonym (word endings and small typos are ignored). An answer is marked correct when enough key points are covered (60% by default, or `need` per question). Edit `js/data.js` to change an answer, add synonyms, or adjust how strict a question is.

The PDF has no answer key, so the answers were written for this site — double-check them against your course materials.

## Tests

```bash
node tests/grader.test.js
# or, without Node, using macOS's built-in engine:
/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc js/data.js js/grader.js tests/grader.test.js
```
