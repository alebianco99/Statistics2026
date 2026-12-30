# Statistics 2026

Interactive portfolio for the **Statistics** course (2026), featuring interactive simulations, visualizations, and mathematical proofs covering cryptography and cryptanalysis, probability theory, numerical integration and approximations, statistical inference, correlation and regression, concentration inequalities, and stochastic processes. Each module can be explored directly through the live web interface.

**Live Demo:** [https://alebianco99.github.io/Statistics2026/](https://alebianco99.github.io/Statistics2026/)  
**Repository:** [https://github.com/alebianco99/Statistics2026](https://github.com/alebianco99/Statistics2026)

## Technical Stack

- **HTML5 / CSS3** for layout, structure, and mathematical notation using native HTML entities and tags.
- **Vanilla JavaScript (ES6+)** with zero external libraries or frameworks.
- **HTML5 Canvas API** for real-time simulations, trajectory plots, histograms, density overlays, and regression visualizations.

## Homework Overview

| Folder | Module | Topics Covered |
| :--- | :--- | :--- |
| `hw1/` | **HW 1.1** | **Elliptic Curve Scalar Multiplication and Public Key Generation** - Visualization on a 17x17 finite field Canvas, point addition/doubling data tables, and Hamming distance analysis. |
| `hw2/` | **HW 1.2** | **From Wallet Seed to Ethereum Address** - Interactive end-to-end pipeline from BIP-39 mnemonic seed to EIP-55 checksummed Ethereum address. |
| `hw2_2/` | **Homework 2** | **Cryptographic Schemes, Statistical Cryptanalysis and Key Space Vulnerabilities** - Caesar cipher cryptanalysis via Chi-Square frequency analysis across varying text lengths vs. brute-force attack on Toy ECC. |
| `hw3/` | **Homework 3** | **Stochastic Penetration Processes, LLN and CLT** - Simulation of `n` systems and `m` attackers under Bernoulli and Rademacher models; comparison of total (`S_n`), average (`S_n/n`), and normalized (`S_n/sqrt(n)`) scores with Law of Large Numbers and Central Limit Theorem analysis. |
| `hw4/` | **Homework 4** | **Welford's Recurrence Formulas and Sampling Distributions** - Mathematical derivation and 3-line core online implementation of Welford's algorithm for mean and variance (4.1), extended to `m` hackers and `n` systems to verify unbiasedness of sampling mean and variance (4.2). |
| `hw5/` | **Homework 5** | **Riemann vs Lebesgue Integration and Normal CDF Computation** - Domain vs. range-preimage numerical integration on continuous, improper, and pathological functions such as Dirichlet and Thomae (Ex 1); Standard Normal CDF evaluation via Liouville's theorem, Simpson's rule, `erf` power series, and Abramowitz-Stegun approximation (Ex 2). |
| `hw6/` | **Homework 6** | **Statistical Independence, Contingency Tables and Chi-Square Test** - Programmatic construction of bivariate `(X, F)` contingency tables, marginal and conditional distributions, expected counts under independence, Chi-Square statistic with exact p-value computation, and discussion of association vs. causality. |
| `hw7/` | **Homework 7** | **Modes of Convergence and Bayesian Inference** - Comparison of almost sure, in probability, mean-square (`L^2`), and in distribution convergence, role of `sqrt(n)` via variance additivity in LLN and CLT; conditional probability, Bayes' theorem, and interactive Beta-Binomial updating. |
| `hw8/` | **Homework 8** | **Correlation, Linear Regression and Geometric Mean of Slopes** - OLS derivation of `a` and `b`, dual regression lines (`Y` on `X` and `X` on `Y`), verification that Pearson's `r` equals the signed geometric mean of both slopes, and proof that independence implies uncorrelation. |
| `hw9/` | **Homework 9** | **Poisson Processes, Cauchy-Schwarz Inequality and Parabolic Regression** - Simulation and proofs for Exponential interarrival and Gamma arrival distributions in a Poisson process (1.A); proofs of Cauchy-Schwarz and Holder inequalities (1.B); least-squares quadratic regression comparing `R^2` against `r^2` (2). |
| `hw10/` | **Homework 10** | **Geometric Brownian Motion, Ornstein-Uhlenbeck and Inequalities** - Exact discretization and trajectory comparison between GBM and mean-reverting OU processes; proof of the Poisson limit of the Multinomial distribution; unified and continuous proofs of Markov's and Chebyshev's inequalities. |

## Repository Structure

```text
Statistics2026/
├── index.html          # Main navigation portal
├── style.css           # Shared styling across all modules
├── statistics.ico      # Site favicon
├── hw1/                # HW 1.1 - ECC Scalar Multiplication
├── hw2/                # HW 1.2 - Ethereum Address Pipeline
├── hw2_2/              # Homework 2 - Caesar Cryptanalysis and Toy ECC
├── hw3/                # Homework 3 - Stochastic Processes, LLN and CLT
├── hw4/                # Homework 4 - Welford's Algorithm and Sampling Stats
├── hw5/                # Homework 5 - Riemann/Lebesgue and Normal CDF
├── hw6/                # Homework 6 - Statistical Independence and Chi-Square
├── hw7/                # Homework 7 - Convergence Modes and Bayes' Theorem
├── hw8/                # Homework 8 - Correlation and Dual Linear Regression
├── hw9/                # Homework 9 - Poisson Process, Inequalities, Parabola
└── hw10/               # Homework 10 - GBM, OU, Multinomial Limit, Markov/Chebyshev
