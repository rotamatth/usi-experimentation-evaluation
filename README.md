# Experimentation & Evaluation, USI

Two controlled experiments, each with its own setup, data and statistical analysis, for Experimentation & Evaluation at USI (fall 2024).

**Team:** Matthias Rota and Alessandro Zaccaria.
**My part:** we designed, ran and reported both experiments together.

## [Experiment 1: Sorting performance](experiment-01-sorting-performance)
Which of four sorting algorithms should go into a library? We timed them over array sizes, data types and input orders, with warm-up runs and repeated measurements, and summarized them with quartiles.

- **Finding:** QuickSort is not always the winner. SelectionSort beats it on small inputs and on reversed arrays, which are QuickSort's worst case.
- **Files:** `code/` holds our benchmark harness (`SortTest.java`, `DataProcessor.java`) and the plotting script (`graphs.py`). `data/` holds the raw measurements. [`report.pdf`](experiment-01-sorting-performance/report.pdf) is the report.
- The four algorithms under test were provided by the course and are not included.

## [Experiment 2: camelCase vs kebab-case](experiment-02-naming-conventions)
Does the naming style of identifiers affect how fast developers read them? We built a small **web app** for a within-subjects experiment: 40 participants did word-matching tasks in both styles, in counterbalanced order, while the app logged times, key presses and errors.

<img src="experiment-02-naming-conventions/figures/boxplot_comparison.png" width="60%" alt="Boxplot of task times for camelCase and kebab-case">

- **Finding:** the means are almost the same (camelCase 4.33 s, kebab-case 4.25 s). A paired t-test showed no significant difference (t = 0.47, p = 0.64).
- **Files:** `web-app/` holds the experiment (Node/Express server, HTML/JS tasks) and the analysis script `graphsPlot.py`. `figures/` holds the plots. [`report.pdf`](experiment-02-naming-conventions/report.pdf) is the report.
- **Privacy:** `data/results-anonymized.csv` contains timings only. The participants' demographic and health answers are left out, so the demographic part of `graphsPlot.py` won't run on this file.

`Java` · `Python` · `pandas` · `matplotlib` · `Node.js` · `experimental design` · `t-test`
