![A mountain trail leading to a summit flag](web/assets/summit.png)

# Prooftrail

**Turn your résumé into a personal practice plan for data, product or business analysis.**

[Quick start](#quick-start) · [Try a SQL challenge](#try-a-sql-challenge) · [Model and data](#model-and-data) · [Edit the app](#edit-the-app) · [Run the tests](#run-the-tests)

Prooftrail reads résumé excerpts in English or Spanish and suggests exercises for your target role. Tell Pico how many minutes you have, and it will suggest a task that fits. If you get stuck, ask for a hint.

Mentioning a skill changes its priority. To record a completed exercise, you must choose the right method and calculate the correct result.

## Quick start

1. Download the repository using **Code → Download ZIP** and extract the entire folder.
2. Open `web/index.html` from the extracted folder in Chrome or Edge. Keep the files in `web` together.
3. Choose **Data Analyst**, **Product Analyst** or **Business Analyst**.
4. Select **Start challenge** to practice immediately, or open **My profile** to personalize your path. Enter one experience per line, review the suggested skills and select **Save profile**.

The app opens in English with an empty profile and zero completed exercises. Use the globe in the top bar to switch languages. Your browser remembers your choice when local storage is available.

You can practice offline without an account, an API key or a package installation.

<details>
<summary><strong>See how one résumé line changes your plan</strong></summary>

With a fresh **Data Analyst** profile, open **Why this?** and select **Data visualization** in the live preview.

The sentence “I built charts in Power BI” moves visualization ahead of SQL. Visualization earns 3 points for the role and 4 for the résumé mention, giving it 7 points. SQL has 6. Select **Negation** to see what happens when a sentence denies experience with a skill.

The preview uses only the sentence you are testing. Close it to return to your saved plan. Your progress stays unchanged.

</details>

<details>
<summary><strong>Run a local server while editing</strong></summary>

With Node.js 18 or later installed, open a terminal in the folder containing [package.json](package.json) and run

```sh
npm start
```

Open [http://127.0.0.1:8080](http://127.0.0.1:8080) and keep the terminal open. Save your edits and refresh the browser to see them. Press **Ctrl+C** to stop the server. There is no need to run `npm install`.

Use the same browser profile and address to return to your progress. Opening the HTML file directly and using the local server can create separate histories.

</details>

## Try a SQL challenge

The customer directory contains only `C11`, `C12` and `C13`. Orders form the left table. Which join keeps every order so you can find those with no matching customer? What is the total value of those unmatched orders?

| Order | 101 | 102 | 103 | 104 | 105 | 106 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Customer | C11 | C14 | C12 | C15 | C12 | C12 |
| Amount | 85 | 65 | 60 | 20 | 40 | 50 |

**Expand your answer to check both parts.**

<details>
<summary><strong>A · INNER JOIN and 85</strong></summary>

The total is correct. Check the method. An `INNER JOIN` drops the orders that have no matching customer, so those orders disappear from the result.

</details>

<details>
<summary><strong>B · LEFT JOIN and 65</strong></summary>

The join is correct. You counted order 102. Check whether the customer on order 104 appears in the directory.

</details>

<details>
<summary><strong>C · LEFT JOIN and 85</strong></summary>

Both answers are correct. A `LEFT JOIN` keeps all orders. Customers `C14` and `C15` are missing from the directory, so orders 102 and 104 contribute **65 + 20 = 85**.

</details>

This case uses seed `42` from the [SQL tests](tests/core.test.cjs). The app generates fresh data for each new exercise and keeps the same rows when you retry.

## Model and data

The browser uses TF-IDF features and logistic regression to classify short excerpts into eight analytics skills plus an “other” category. The planner ranks exercises by target role, résumé mentions and unfinished attempts. Pico uses your question and the active exercise to select written explanations and hints.

| Method | Correct predictions | Accuracy | Macro F1 |
| --- | ---: | ---: | ---: |
| Keyword baseline | 30/54 | 55.6% | 0.613 |
| Local classifier with rejection rules | 49/54 | 90.7% | 0.909 |

The model trained on [188 synthetic phrases](ml/corpus.txt). Both methods were evaluated on the same [54 held-out synthetic phrases](ml/challenge.txt). The [full results](ml/results.json) include every misclassification. Performance on real résumés may differ.

<details>
<summary><strong>Retrain the model on Windows</strong></summary>

The app includes the trained weights. To reproduce training, use a copy of the project with Python 3.11 or 3.12 and Node.js 18 or later. Training overwrites `web/classifier.js` and `ml/parity.json`.

```powershell
py -3.11 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r ml\requirements.txt
.\.venv\Scripts\python.exe ml\train.py
npm run evaluate
npm test
```

For Python 3.12, replace `-3.11` with `-3.12` in the first command.

</details>

<details>
<summary><strong>Privacy, evidence and saved progress</strong></summary>

Your résumé and progress stay in the browser when local storage is available. Storage is unencrypted, so leave out sensitive information on shared devices. Closing Pico clears the chat.

Open **Evidence** to review completed exercises. Select **JSON** to download the results or **Print / PDF** to save a printable report. Both exports omit your résumé text. The report is a personal practice record and carries no certification.

Confirming **Reset data** erases your local profile and progress. Export any results you want to keep first.

</details>

## Edit the app

| Editor | Open | How to work |
| --- | --- | --- |
| Visual Studio Code | [Prooftrail.code-workspace](Prooftrail.code-workspace) | Open **Run and Debug**, select Microsoft Edge or Google Chrome and press **F5**. |
| Visual Studio on Windows | [Prooftrail.sln](Prooftrail.sln) | Expand **web** in Solution Explorer. Open `web/index.html` in your browser from Windows File Explorer. |
| Another editor | The **Prooftrail** folder | Edit the files in **web**, save your changes and refresh the browser. |

The Visual Studio solution groups the files as solution items. The app runs directly in the browser without a .NET build. You can also use **File → Open → Folder**.

| What to change | Source files |
| --- | --- |
| Page structure and resource loading | [index.html](web/index.html) |
| Colors, typography and responsive layout | [style.css](web/style.css) · [experience.css](web/experience.css) |
| Screens, bilingual text and profile settings | [app.js](web/app.js) |
| Skill map and priority preview | [trail.js](web/trail.js) |
| Recommendations, exercise generation and grading | [engine.js](web/engine.js) |
| Pico’s answers, hints and guided tour | [pico.js](web/pico.js) · [guide.js](web/guide.js) |
| Logo, illustrations and fonts | [assets](web/assets/) |
| Trained model weights | [classifier.js](web/classifier.js) |
| Training and evaluation | [train.py](ml/train.py) · [evaluate.cjs](ml/evaluate.cjs) |

To change the main heading, open `web/app.js`, search for “Your learning path” and edit the English text. Press **Ctrl+S** to save and **Ctrl+R** in the browser to refresh.

## Run the tests

Run these commands from the project root with Node.js 18 or later.

| Command | What it does |
| --- | --- |
| `npm test` | Tests the classifier, exercises, planner, Pico, skill map, language preferences and bundled assets. |
| `npm run evaluate` | Reports accuracy, macro F1 and prediction errors on the held-out phrases. |
| `npm run offline` | Builds `Prooftrail_App.html` with the images, fonts, styles, scripts and model embedded in one file. |

Edit the original files in `web`. Run `npm run offline` again whenever you want a portable copy of your latest changes.

## Credits

Generative AI assisted with the design, code, illustrations, synthetic data, documentation and tests. DM Sans is distributed under the [SIL Open Font License](web/assets/OFL.txt).

[Back to top](#prooftrail)

