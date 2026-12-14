# ML Model Portal

Interactive web portal for learning 10 machine-learning models. Each page has:

1. **ทำความเข้าใจโมเดล** — a short explanation with an interactive data-type selector
2. **ปรับจูนพารามิเตอร์** — a live lab to tune the model's key hyperparameters

| # | Model | Lab |
|---|-------|-----|
| 1 | Linear Regression | degree, Ridge λ, Normal Equation vs Gradient Descent |
| 2 | Decision Tree | max_depth, min_samples_split/leaf, criterion |
| 3 | Random Forest | n_estimators, max_depth, max_features, bootstrap |
| 4 | MLP / ANN | layers, neurons, activation, optimizer, learning rate |
| 5 | RNN | hidden units, layers, window, learning rate (TensorFlow.js) |
| 6 | LSTM | hidden units, layers, window, learning rate (TensorFlow.js) |
| 7 | Transformer | heads, d_model, temperature, causal mask, positional encoding |
| 8 | SVM | kernel, C, gamma, degree |
| 9 | kNN | k, distance metric, weighting |
| 10 | K-Means | K, init, step-by-step animation, elbow method |

Built with plain HTML/CSS/JavaScript; all models run in the browser. No build step — open `index.html` or serve the folder statically.
