import { C, N, Q, R, T } from "./build";

const NG = R("Andrew Ng: Machine Learning Specialization", "https://www.coursera.org/specializations/machine-learning-introduction", "Regression, classification, trees, clustering");
const CX = R("CampusX: 100 Days of ML", "https://www.youtube.com/playlist?list=PLKnIA16_Rmvbr7zKYQuBfsVkjoLcJgxHH", "Algorithm-by-algorithm, with code");
const SQ = R("StatQuest: machine learning", "https://www.youtube.com/playlist?list=PLblh5JKOoLUICTaGLRoHQDuF_7q2GfuJF", "Each algorithm explained visually");
const SK = R("scikit-learn user guide", "https://scikit-learn.org/stable/user_guide.html", "Authoritative reference for every estimator");
const KG = R("Kaggle Learn: Intro and Intermediate ML", "https://www.kaggle.com/learn", "Hands-on notebooks");
const GML = R("Google ML Crash Course", "https://developers.google.com/machine-learning/crash-course", "Short modules with exercises");

T("ml-foundations", "ml", "Machine learning", "Foundations: the learning problem, bias–variance, validation", "What a model is, how it is trained and how you know it generalises.", `
**Types of learning.** Supervised: labelled data; regression (numeric target) or classification (category). Unsupervised: no labels; clustering, dimensionality reduction, anomaly detection. Semi-supervised and self-supervised: few or automatically generated labels. Reinforcement: an agent learns from rewards.

**The supervised recipe.** Features X, target y, a model family, a loss function measuring error, and an optimiser that picks parameters to minimise loss on training data. Parameters are learned (weights); hyperparameters are set by you (tree depth, learning rate).

**Generalisation.** What matters is error on unseen data.

- **Underfitting (high bias)**: too simple; poor on training and test. Fix: richer features, more complex model, less regularisation, train longer.
- **Overfitting (high variance)**: memorises noise; great on training, poor on test. Fix: more data, simpler model, regularisation, early stopping, dropout, bagging, feature selection, cross-validation.

**Bias–variance decomposition.** Expected test error = bias² + variance + irreducible noise. Increasing complexity lowers bias and raises variance; the best model balances them.

**Data splits.** Train (fit), validation (tune and choose), test (final, used once). Typical 70/15/15 or 80/20 with cross-validation on the training part.

**k-fold cross-validation.** Split training data into k folds; train on k − 1, validate on the last; rotate; average. Stratified k-fold keeps class proportions. Time series: split by time (train on the past, validate on the future), never shuffle. Grouped data (several rows per customer): keep a group in one fold.

**Data leakage.** Information unavailable at prediction time sneaks into training, giving unrealistically good validation scores.

- Target leakage: a feature recorded after or because of the outcome ("collections call made" when predicting default).
- Train–test contamination: fitting a scaler, imputer or encoder on all data before splitting. Fit preprocessing inside a pipeline, on training folds only.
- Duplicates or the same entity on both sides of the split.

Signs: validation performance too good to be true, a single feature with near-perfect importance, a large drop in production.

**Learning curves.** Training and validation error against training-set size. Both high and close: bias. A wide gap: variance.

**Baselines.** Always compare with a trivial model (predict the mean or the majority class) and a simple model (linear or logistic).

**No free lunch.** No algorithm is best for every problem; choose by data size, feature types, interpretability and latency needs.

**Parametric vs non-parametric.** Parametric models have a fixed number of parameters (linear, logistic); non-parametric models grow with the data (k-NN, trees).

**End-to-end project outline** (what "walk me through your project" expects): problem and metric → data and source → cleaning → features → split strategy → baseline → model choice and why → tuning → results vs baseline → error analysis (false positives and negatives) → deployment and monitoring → limitations and next steps.
`, { resources: [NG, GML, CX], categories: ["ml/optimization"] });
Q(1, "Predicting house price from area and location is…", ["classification", "regression", "clustering", "reinforcement learning"], 1, "The target is numeric.");
Q(1, "Training accuracy 99%, test accuracy 70%. The model is…", ["underfitting", "overfitting", "well calibrated", "too simple"], 1, "A large train–test gap is high variance.");
Q(2, "Training error and validation error are both high and close together. This indicates…", ["high variance", "high bias", "data leakage", "a perfect model"], 1, "The model is too simple; more data will not help much.");
Q(2, "Which does NOT reduce overfitting?", ["Collecting more training rows", "Raising the penalty on weights", "Adding many more features", "Stopping the training earlier"], 2, "Extra features increase capacity.", ["More rows make it harder to fit noise, so this does reduce overfitting.", "Regularisation limits how closely the model can follow noise.", null, "Early stopping ends the fit before the model starts to learn noise."]);
Q(2, "Fitting StandardScaler on the whole dataset before the train/test split is…", ["best practice", "data leakage", "required for trees", "harmless always"], 1, "Test-set statistics leak into training. Fit on train only, inside a pipeline.");
Q(2, "For a time series, validation data should be…", ["a random 20% of the days, spread over all years", "the most recent period, after the training period", "the oldest period, before the training period", "every fifth day, so that all seasons are covered"], 1, "Random splits let the model peek at the future.", ["The model would then train on days that come after the validation days.", null, "You will use the model on the future, so test it on later data and not on earlier data.", "The days just before and after would be in training and give the answer away."]);
N(2, "5-fold cross-validation on 1,000 rows: how many rows are used for training in each fold?", 800, 0, "Four of five folds.");
Q(2, "Tree depth and learning rate are examples of…", ["parameters", "hyperparameters", "features", "labels"], 1, "Set before training, tuned on validation data.");
Q(3, "Predicting loan default with the feature 'number of recovery calls made' is a problem because…", ["calls are counts, and a classifier needs scaled inputs", "the value is known only after a default: target leakage", "it has too many zeros, because most loans are repaid", "it is strongly correlated with the target in training"], 1, "It would not exist at decision time.", ["Scaling may matter, but it doesn't make the feature unusable. Here the timing does.", null, "Many zeros are no problem. The zeros are there because the calls start only after a default.", "A strong link is welcome if it is known in time. This one isn't."]);
Q(2, "Expected test error decomposes into…", ["bias + variance + training error", "bias² + variance + irreducible noise", "bias² + variance, both zero for a perfect model", "bias² × variance + irreducible noise"], 1, "The bias–variance decomposition.", ["Bias enters squared, and training error is not one of the parts.", null, "Even a perfect model can't predict the noise in the target.", "The parts are added and not multiplied."]);
Q(2, "The test set should be used…", ["to tune hyperparameters", "once, for the final estimate", "for feature selection", "for early stopping"], 1, "Reusing it turns it into another validation set.");
Q(3, "Several rows belong to each customer. To avoid optimistic validation you should…", ["use stratified k-fold, so that each fold has the same share of positives", "use group k-fold, so that each customer is in one fold only", "shuffle the rows well before you split them into folds", "use more folds, so that each model trains on more of the rows"], 1, "Otherwise the model sees the same customer in train and validation.", ["This balances the classes. The same customer can still be in training and validation.", null, "Shuffling spreads each customer over all folds, which is the problem.", "With more folds a customer is still on both sides."]);
C("Underfitting vs overfitting", "High bias: bad on train and test. High variance: good on train, bad on test.");
C("Bias–variance decomposition", "Test error = bias² + variance + irreducible noise.");
C("Three kinds of leakage", "Target leakage; preprocessing fitted on all data; the same entity on both sides of the split.");
C("Train / validation / test", "Fit / tune and select / final one-time estimate.");
C("Project walkthrough order", "Problem → data → cleaning → features → split → baseline → model → tuning → results → errors → deployment → limits.");

T("ml-linear", "ml", "Machine learning", "Linear models, gradient descent and regularisation", "Linear and logistic regression as optimisation problems.", `
**Linear regression.** ŷ = w·x + b. Loss: mean squared error, MSE = (1/n) Σ (y − ŷ)². MSE is convex, so there is one minimum. Closed form (normal equation): w = (XᵀX)⁻¹Xᵀy; impractical for very many features, so use gradient descent.

**Gradient descent.** Repeat w ← w − η ∇L(w), where η is the learning rate.

- Too small: slow. Too large: overshoots or diverges.
- Batch: the whole dataset per step (stable, slow). Stochastic (SGD): one sample (noisy, fast). Mini-batch: a small batch (the usual choice).
- Feature scaling makes the loss surface rounder and convergence faster.
- For MSE with one feature: ∂L/∂w = −(2/n) Σ x (y − ŷ).

**Logistic regression.** p = σ(w·x + b), σ(z) = 1 / (1 + e⁻ᶻ). Loss: log loss (binary cross-entropy) = −[y log p + (1 − y) log(1 − p)], averaged. It is convex and equals the negative log-likelihood. MSE with a sigmoid is non-convex, which is why it is not used. The decision boundary is linear. Multi-class: softmax (multinomial) or one-vs-rest.

**Regularisation** adds a penalty on weight size to reduce variance.

- **L2 (Ridge)**: λ Σ w². Shrinks all weights smoothly, none exactly to zero; handles correlated features by sharing weight.
- **L1 (Lasso)**: λ Σ |w|. Drives some weights exactly to zero: built-in feature selection. Among correlated features it tends to keep one.
- **Elastic net**: both.
- Larger λ: simpler model, more bias, less variance. In scikit-learn's LogisticRegression, C = 1/λ, so smaller C is stronger regularisation.
- Scale features first, and do not penalise the intercept.

Why L1 gives zeros: its constraint region is a diamond with corners on the axes, and the loss contours tend to touch a corner. With orthonormal features, ridge divides each coefficient by (1 + λ) and lasso subtracts λ from its magnitude, stopping at zero (soft-thresholding).

**Polynomial features** let a linear model fit curves; high degrees overfit.

**Interpreting.** Linear: a one-unit increase in x changes ŷ by w, other features fixed. Logistic: changes the log-odds by w; e^w is the odds ratio.

**When linear models are the right choice.** Small or wide data, a need for interpretability and speed, as a baseline, and in regulated settings such as credit scoring where logistic regression scorecards are standard.
`, { resources: [NG, SQ, SK], categories: ["ml/regularization", "ml/optimization"] });
N(1, "w = 2, gradient = 3, learning rate 0.1. Updated w?", 1.7, 0.001, "2 − 0.1 × 3.");
N(2, "Minimising f(w) = w² from w = 4 with learning rate 0.1. w after one step?", 3.2, 0.001, "Gradient 2w = 8; 4 − 0.8.");
Q(2, "A learning rate that is far too large typically causes…", ["slow but steady convergence", "the loss to oscillate or diverge", "underfitting", "perfect accuracy"], 1, "Steps overshoot the minimum.");
Q(1, "Which penalty can set coefficients exactly to zero?", ["L2 (Ridge)", "L1 (Lasso)", "Both", "Neither"], 1, "Lasso performs feature selection.");
Q(2, "Increasing the regularisation strength λ…", ["reduces bias and increases variance", "increases bias and reduces variance", "reduces both bias and variance", "reduces training error and test error"], 1, "The model becomes simpler.", ["This happens when you lower λ.", null, "A stronger penalty makes the model simpler. That costs bias.", "Training error rises, because the fit is held back."]);
Q(2, "Logistic regression uses log loss rather than MSE because…", ["MSE can't be computed between a 0/1 label and a probability", "log loss is convex here and equals maximum likelihood", "log loss needs no gradient, so training is a single step", "log loss ignores confident mistakes, so outliers matter less"], 1, "MSE composed with a sigmoid is non-convex.", ["It can. It is called the Brier score.", null, "Logistic regression has no closed formula. It is fitted step by step with gradients.", "It is the other way round: confident mistakes cost the most."]);
N(2, "σ(0), the sigmoid at zero?", 0.5, 0.001, "1/(1 + 1).");
N(3, "True label 1, predicted probability 0.8. Log loss for this example? (3 decimals, natural log)", 0.223, 0.002, "−ln(0.8).");
Q(2, "In scikit-learn's LogisticRegression, a smaller C means…", ["weaker regularisation", "stronger regularisation", "more iterations", "a larger learning rate"], 1, "C is the inverse of the penalty strength.");
Q(2, "Why scale features before ridge or lasso?", ["Without scaling, plain least squares gives wrong predictions", "The penalty depends on coefficient size, and so on the units", "Scaling removes outliers, which the penalty can't handle", "The penalty can be used only for values between 0 and 1"], 1, "Otherwise features on large scales are penalised less.", ["Plain least squares gives the same predictions in any units. The penalty is what changes.", null, "Scaling keeps outliers. They are as extreme as before.", "The penalty works for any numbers. It is only unfair between units."]);
N(3, "The columns of X are orthonormal and the lasso minimises ½‖y − Xβ‖² + λ‖β‖₁ with λ = 0.5. One OLS coefficient is 0.8. What is its lasso value?", 0.3, 0.001, "Soft-threshold: 0.8 − 0.5.");
Q(2, "Mini-batch gradient descent is preferred to batch because it…", ["always reaches the global minimum of the loss", "is cheaper per step and still fairly stable", "uses the exact gradient of the whole data set", "needs no learning rate, because batches are small"], 1, "A compromise between batch and stochastic.", ["No gradient method promises this for a loss with several minima.", null, "Batch gradient descent does. A mini-batch gives an estimate.", "It needs one, and it is often the most important setting."]);
N(2, "Predictions 3, 5 and actuals 2, 7. Mean squared error?", 2.5, 0.001, "(1 + 4)/2.");
Q(3, "Two highly correlated features under ridge regression tend to…", ["split it so that one gets all of it", "share the weight between them", "both get a weight of exactly zero", "get large weights with opposite signs"], 1, "The squared penalty prefers spreading weight.", ["This is typical for lasso.", null, "Ridge makes weights smaller but doesn't set them to zero.", "This happens without a penalty. Ridge prevents it."]);
C("Gradient descent update", "w ← w − η ∇L(w)");
C("L1 vs L2", "L1: sparse, feature selection. L2: smooth shrinkage, shares weight among correlated features.");
C("Log loss", "−[y ln p + (1 − y) ln(1 − p)]");
C("Batch vs SGD vs mini-batch", "All data per step / one sample / small batch: stable-slow, noisy-fast, the usual compromise.");

T("ml-classifiers", "ml", "Machine learning", "k-NN, Naive Bayes and SVM", "Three classic classifiers and when each fits.", `
**k-nearest neighbours.** Store the training data; to predict, find the k closest points and take a majority vote (classification) or average (regression).

- Distance: Euclidean √Σ(a − b)², Manhattan Σ|a − b|, cosine for text and embeddings.
- Scale features, or large-range features dominate the distance.
- Small k: flexible, noisy (high variance). Large k: smooth (high bias). Choose k by cross-validation; use an odd k for binary problems.
- No training cost but slow prediction and heavy memory; suffers from the curse of dimensionality (in many dimensions all points are far apart).

**Naive Bayes.** Apply Bayes' rule assuming features are conditionally independent given the class:

P(class | x) ∝ P(class) × Π P(xᵢ | class)

- Variants: Gaussian (continuous features), Multinomial (word counts), Bernoulli (binary features).
- Fast, works with little data and many features; a strong baseline for text (spam filtering).
- The independence assumption is rarely true, so the probabilities are poorly calibrated, but the ranking of classes is often right.
- Laplace smoothing adds 1 to counts so an unseen word does not zero out the product.

**Support vector machine.** Find the hyperplane that separates the classes with the largest margin. The points on the margin are the support vectors; only they determine the boundary.

- Soft margin: parameter C trades margin width against misclassification. Small C: wider margin, more regularisation. Large C: fit the training data harder.
- Kernel trick: compute similarities as if in a higher-dimensional space without building it. Kernels: linear, polynomial, RBF (Gaussian). RBF's gamma sets how far one point's influence reaches: high gamma means wiggly boundaries.
- Loss: hinge loss, max(0, 1 − y·f(x)).
- Scale features. Works well on medium-sized, high-dimensional data; slow on very large datasets; not naturally probabilistic.

**Decision boundaries.** Logistic regression and linear SVM: straight lines. k-NN, kernel SVM, trees: non-linear.

**Generative vs discriminative.** Naive Bayes models how each class generates features (P(x | y)) and applies Bayes' rule; logistic regression and SVM model the boundary (P(y | x)) directly.

**Multi-class.** One-vs-rest trains one classifier per class; one-vs-one trains one per pair.
`, { resources: [SQ, SK, CX] });
N(1, "Euclidean distance between (1, 2) and (4, 6)?", 5, 0.001, "√(9 + 16).");
N(1, "Manhattan distance between (1, 2) and (4, 6)?", 7, 0.001, "3 + 4.");
Q(2, "In k-NN, a very small k leads to…", ["high bias", "high variance", "no predictions", "faster training"], 1, "The prediction follows individual noisy points.");
Q(2, "Why must features be scaled for k-NN?", ["The number of neighbours must match the range", "Features with large ranges dominate the distance", "Votes are counted only for values from 0 to 1", "Training doesn't converge with large numbers"], 1, "Salary in rupees would swamp age in years.", ["k is a count of neighbours and has nothing to do with units.", null, "Votes count classes, whatever the units are.", "k-NN has no training steps that could converge."]);
Q(2, "The 'naive' assumption in Naive Bayes is that…", ["features are independent of the class label itself", "features are independent of each other within a class", "all classes have the same prior probability", "each feature follows a normal distribution"], 1, "It lets the likelihood factorise.", ["Then no feature could help to predict the class.", null, "The priors come from the data and may differ.", "Only the Gaussian version assumes this. Others use counts."]);
Q(2, "Laplace smoothing in Naive Bayes prevents…", ["a large weight for a word that is common in all classes", "a zero probability for a value never seen in a class", "a wrong prior when one class has far more rows", "a result above 1 when many features are multiplied"], 1, "A single zero would wipe out the whole product.", ["Such a word has similar probabilities everywhere. Smoothing doesn't aim at it.", null, "Smoothing works on the feature counts and not on the class shares.", "A product of probabilities can't exceed 1."]);
Q(2, "In an SVM the support vectors are…", ["the points farthest from the boundary", "the points on or inside the margin", "the centres of the two classes", "all points that the model gets right"], 1, "Only they define the boundary.", ["You could remove these, and the boundary would stay the same.", null, "Class centres play no part in an SVM.", "Most of these lie far away and have no influence."]);
Q(2, "The kernel trick lets an SVM…", ["train on millions of rows faster than a linear model can", "work in a space of many dimensions without computing its coordinates", "drop the features that do not help to separate the classes", "turn its scores into probabilities without any extra step"], 1, "It replaces dot products with kernel functions.", ["Kernel SVMs get slow with many rows, because they compare pairs of rows.", null, "A kernel doesn't choose features. It compares rows by similarity.", "SVM scores need an extra step, such as Platt scaling."]);
Q(3, "With an RBF kernel, a very large gamma tends to cause…", ["underfitting", "overfitting", "linear boundaries", "no effect"], 1, "Each point influences only its close neighbourhood.");
N(3, "Spam prior 0.4. P('free' | spam) = 0.5, P('free' | ham) = 0.1. P(spam | 'free')? (3 decimals)", 0.769, 0.002, "0.2 / (0.2 + 0.06).");
Q(2, "Which model is generative?", ["Logistic regression", "Naive Bayes", "Linear SVM", "k-NN"], 1, "It models P(x | y) and P(y).");
Q(2, "k-NN is called a lazy learner because…", ["it stops training as soon as the error is low enough", "it stores the data and does the work when it predicts", "it looks at only a small random part of the features", "it predicts the most common class of the whole data set"], 1, "It simply stores the data.", ["This describes early stopping. k-NN has no training loop.", null, "Random forests do this. k-NN uses all features in the distance.", "It uses the most common class among the neighbours."]);
C("k in k-NN", "Small k: low bias, high variance. Large k: high bias, low variance. Always scale.");
C("Naive Bayes formula", "P(class | x) ∝ P(class) × Π P(xᵢ | class)");
C("SVM in one line", "Maximum-margin separator; C controls slack; kernels give non-linear boundaries.");
C("Generative vs discriminative", "Model P(x | y)P(y) vs model P(y | x) directly.");

T("ml-trees", "ml", "Machine learning", "Decision trees, random forests and boosting", "Splitting criteria, bagging vs boosting, XGBoost and its relatives.", `
**Decision tree.** Recursively split the data on the feature and threshold that best purify the child nodes; predict the majority class (or mean) of a leaf.

Impurity for a node with class proportions pᵢ:

- Gini = 1 − Σ pᵢ². Range 0 (pure) to 0.5 (binary, 50/50).
- Entropy = −Σ pᵢ log₂ pᵢ. Range 0 to 1 bit for binary.
- Information gain = parent impurity − weighted average impurity of the children. Choose the split with the highest gain.
- Regression trees minimise variance (MSE) within children.

Trees need no scaling, handle non-linearities and interactions, and are easy to explain. A single deep tree overfits. Control with max_depth, min_samples_split, min_samples_leaf, max_leaf_nodes, or cost-complexity pruning.

**Ensembles** combine many models.

**Bagging** (bootstrap aggregating): train models on bootstrap samples (rows drawn with replacement) and average. Reduces variance. Each bootstrap sample leaves out about 37% of rows; these out-of-bag rows give a free validation estimate.

**Random forest** = bagging of deep trees plus a random subset of features at each split (≈ √p for classification). The feature randomness decorrelates the trees, so averaging helps more. Robust, little tuning, parallel. More trees never overfit, they only cost time.

**Boosting** builds trees sequentially, each correcting the errors of the ensemble so far. Reduces bias.

- AdaBoost: re-weights misclassified points.
- Gradient boosting: each new shallow tree fits the negative gradient of the loss (the residuals for MSE), added with a learning rate.
- XGBoost: regularised objective, second-order gradients, built-in handling of missing values, column and row subsampling. LightGBM: histogram-based, leaf-wise growth, very fast. CatBoost: ordered boosting and native categorical handling.
- Key hyperparameters: n_estimators, learning_rate (lower needs more trees), max_depth, subsample, colsample_bytree, min_child_weight, L1/L2 penalties. Use early stopping on a validation set.
- Too many boosting rounds can overfit, unlike a random forest.

**Bagging vs boosting.** Parallel vs sequential; variance vs bias; deep trees vs shallow trees; robust vs needs tuning.

**Stacking.** A meta-model learns to combine the predictions of several base models.

**Feature importance.** Impurity-based importance is biased toward high-cardinality features; permutation importance and SHAP values are more reliable. SHAP attributes each prediction to features and is the usual way to explain boosted models.

**When to use what.** Tabular data with mixed features: gradient boosting is usually the strongest. Need a quick, safe baseline: random forest. Need full transparency: a shallow tree or a linear model.
`, { resources: [SQ, SK, R("XGBoost documentation", "https://xgboost.readthedocs.io/en/stable/tutorials/model.html", "Introduction to boosted trees"), CX] });
N(1, "A node has 6 positives and 2 negatives. Gini impurity? (3 decimals)", 0.375, 0.002, "1 − (0.75² + 0.25²).");
N(2, "Entropy (bits) of a node with 4 positives and 4 negatives?", 1, 0.001, "Maximum for a binary node.");
N(3, "Parent: 10 samples, 5 + / 5 −. Split into a pure child of 4 (all +) and a child of 6 (1 + / 5 −). Information gain using Gini? (3 decimals)", 0.333, 0.003, "Parent 0.5. Right child Gini = 1 − (1/36 + 25/36) = 0.278. Weighted: 0.6 × 0.278 = 0.167. Gain 0.333.");
Q(1, "Random forest reduces which component of error compared with a single tree?", ["bias", "variance", "noise", "none"], 1, "Averaging decorrelated trees lowers variance.");
Q(2, "What makes a random forest different from plain bagging of trees?", ["Each tree is trained on the errors of the tree before", "Each split looks at a random subset of the features", "Each tree is trained on a random sample of the rows", "Each tree is cut back until it has only a few leaves"], 1, "Feature subsampling decorrelates the trees.", ["This is boosting.", null, "Bagging does this too, so it is no difference.", "Forest trees are usually grown deep. Small trees are typical for boosting."]);
Q(2, "In gradient boosting, each new tree is fitted to…", ["a new random sample of the rows, with the labels as they are", "the errors (negative gradient) of the trees so far", "the rows that all trees so far have predicted correctly", "the average prediction of the trees so far"], 1, "It corrects what the ensemble still gets wrong.", ["This is how a random forest is built.", null, "There is nothing left to learn from these.", "This would repeat what the model already says."]);
Q(2, "Lowering the learning rate in boosting generally requires…", ["fewer trees", "more trees", "deeper trees", "no change"], 1, "Each tree contributes less.");
Q(2, "Which statement is true?", ["Adding trees to a random forest causes overfitting", "Adding too many boosting rounds can overfit", "Boosting trains trees in parallel", "Random forests need feature scaling"], 1, "Use early stopping for boosting.");
Q(2, "About what share of rows is left out of each bootstrap sample (out-of-bag)?", ["5%", "37%", "50%", "63%"], 1, "(1 − 1/n)ⁿ → 1/e ≈ 0.368.");
Q(2, "Decision trees do not need feature scaling because…", ["a split uses distances, which scaling doesn't change", "a split depends only on the order of the values", "each tree scales the features at its root", "impurity can be computed only for raw values"], 1, "Rescaling a feature moves the threshold but leaves the same rows on each side of the split.", ["Trees use no distances, and scaling would change them.", null, "Nothing is scaled inside a tree.", "Impurity is computed from the labels on each side of a split."]);
Q(3, "Impurity-based feature importance is known to be biased toward…", ["features with only two values", "features with many distinct values", "features measured in large units", "features that few others are correlated with"], 1, "More split points give more chances to reduce impurity by luck.", ["These offer a single split, so they tend to be rated too low.", null, "Units don't change the splits of a tree.", "Correlated features share their importance, but this isn't why the measure is biased. The number of possible split points is."]);
Q(2, "Which library handles categorical features natively with ordered boosting?", ["XGBoost", "CatBoost", "scikit-learn's DecisionTree", "statsmodels"], 1, "CatBoost.");
Q(2, "Bagging mainly reduces ___; boosting mainly reduces ___.", ["bias; variance", "variance; bias", "noise; bias", "variance; noise"], 1, "The standard contrast.");
Q(3, "XGBoost handles missing values by…", ["filling them with the median before the first split", "learning at each split to which side they should go", "leaving out every row that has a missing value", "always sending them to the left side of a split"], 1, "Sparsity-aware split finding.", ["This is a common step for other models. XGBoost needs no filling.", null, "The rows stay in. Only their direction is learned.", "The side is chosen at each split by which one lowers the loss more."]);
C("Gini and entropy", "Gini = 1 − Σp². Entropy = −Σ p log₂ p. Information gain = parent − weighted children.");
C("Bagging vs boosting", "Parallel, reduces variance, deep trees vs sequential, reduces bias, shallow trees.");
C("Random forest's two sources of randomness", "Bootstrap rows and a random feature subset at each split.");
C("Key boosting hyperparameters", "n_estimators, learning_rate, max_depth, subsample, colsample_bytree; use early stopping.");
C("Reliable feature importance", "Permutation importance or SHAP, not raw impurity importance.");

T("ml-unsupervised", "ml", "Machine learning", "Clustering, PCA and anomaly detection", "k-means, hierarchical, DBSCAN, dimensionality reduction.", `
**k-means.**

1. Choose k and initial centroids (k-means++ spreads them out).
2. Assign each point to the nearest centroid.
3. Move each centroid to the mean of its points.
4. Repeat until assignments stop changing.

It minimises within-cluster sum of squares (inertia). Scale features. Sensitive to initialisation (run several times) and outliers; assumes roughly spherical, similar-sized clusters; you must choose k.

**Choosing k.** Elbow method: plot inertia against k and look for the bend. Silhouette score: (b − a) / max(a, b) per point, where a is the mean distance to its own cluster and b to the nearest other cluster; ranges from −1 to 1, higher is better. Business sense matters too: can each segment be acted on?

**Hierarchical clustering.** Agglomerative: start with every point as a cluster and repeatedly merge the closest pair. Linkage: single (nearest points), complete (farthest), average, Ward (minimum variance increase). The dendrogram shows the merges; cut it to pick the number of clusters. No need to preset k; O(n²) memory.

**DBSCAN.** Density-based: a core point has at least min_samples neighbours within eps; clusters are connected dense regions; isolated points are labelled noise. Finds arbitrary shapes and outliers and needs no k, but struggles when densities vary.

**Gaussian mixture models.** Soft clustering: each point gets a probability of belonging to each cluster; fitted by expectation–maximisation.

**PCA (principal component analysis).** Finds orthogonal directions of maximum variance.

1. Standardise the features.
2. Compute the covariance matrix.
3. Its eigenvectors are the principal components; the eigenvalues are the variance each explains.
4. Project onto the top components.

Explained variance ratio = eigenvalue / sum of eigenvalues; keep enough components for, say, 95%. Uses: visualisation, noise reduction, speeding up models, removing multicollinearity. Costs: components are linear combinations that are hard to interpret; it is unsupervised, so it may discard variance that mattered for the target.

**t-SNE and UMAP** are non-linear methods for 2-D visualisation; distances between far clusters are not meaningful.

**Anomaly detection.** Z-score or IQR on a single variable; Isolation Forest (anomalies are isolated in few random splits); Local Outlier Factor; one-class SVM; autoencoder reconstruction error. Used for fraud and monitoring.

**Association rules** (market-basket analysis). Support = share of baskets containing the itemset; confidence(A → B) = support(A and B) / support(A); lift = confidence / support(B). Lift above 1 means A and B occur together more than chance.

**Customer segmentation: RFM.** Recency, frequency, monetary value: a simple, explainable segmentation before any clustering.
`, { resources: [SQ, SK, CX] });
Q(1, "k-means requires you to specify…", ["the labels", "the number of clusters", "the distance threshold eps", "nothing"], 1, "k is a hyperparameter.");
Q(2, "The elbow method plots…", ["the average silhouette score against k", "within-cluster sum of squares against k", "the number of points per cluster against k", "the explained variance against the components"], 1, "Look for the bend where gains level off.", ["This is another method. There you look for the highest point and not for a bend.", null, "Cluster sizes don't show how tight the clusters are.", "This is the scree plot of PCA."]);
Q(2, "Why scale features before k-means or PCA?", ["The methods accept only values between 0 and 1 as input", "Features with large ranges would dominate the distances and variances", "The number of clusters or components depends on the units", "Without scaling the methods would not come to an end"], 1, "Otherwise one feature decides everything.", ["They accept any numbers.", null, "You choose this number. The units change which clusters come out.", "They end in both cases, but with a result ruled by the units."]);
Q(2, "Which algorithm can label points as noise and find non-spherical clusters?", ["k-means", "DBSCAN", "PCA", "Linear regression"], 1, "Density-based clustering.");
N(2, "PCA eigenvalues are 4, 2, 1, 1. Variance explained by the first component, in %?", 50, 0.01, "4 / 8.");
N(2, "PCA eigenvalues are 4, 2, 1, 1. How many components are needed to explain at least 75% of the variance?", 2, 0, "(4 + 2)/8 = 75%.");
Q(2, "Principal components are…", ["the original features, sorted by their variance", "uncorrelated linear combinations of the features", "groups of features that are highly correlated", "directions that separate the classes best"], 1, "Directions of maximum variance, uncorrelated with each other.", ["A component mixes features. It is not one of them.", null, "A component gives every feature a weight. It doesn't form groups.", "PCA doesn't know the classes. This describes linear discriminant analysis."]);
N(3, "1-D points 1, 2, 9, 10 with initial centroids at 1 and 2. After one assignment and update step, what is the larger centroid?", 7, 0.001, "Point 1 → centroid 1; points 2, 9, 10 → centroid 2, whose mean is 7.");
N(2, "A point has mean intra-cluster distance a = 2 and nearest-cluster distance b = 5. Silhouette value?", 0.6, 0.001, "(5 − 2)/5.");
Q(2, "Lift of 2.0 for the rule bread → butter means…", ["half of the baskets with bread also have butter", "butter is twice as likely in baskets with bread as in all baskets", "bread and butter are together in twice as many baskets as bread alone", "butter is in twice as many baskets as bread"], 1, "Lift = confidence / support(B).", ["This would be a confidence of 0.5.", null, "Lift compares probabilities and not these two counts.", "This compares the two supports. Lift compares baskets with bread to all baskets."]);
N(3, "1,000 baskets: 200 contain A, 100 contain both A and B. Confidence of A → B?", 0.5, 0.001, "100 / 200.");
Q(2, "An Isolation Forest flags anomalies because they…", ["are farther than a set distance from the nearest centre", "are separated from the rest by few random splits", "get the lowest share of votes from the trees", "have the largest error in a model of the target"], 1, "Short average path length.", ["This is an approach with clusters. An isolation forest uses no distance.", null, "The trees don't vote on classes. The length of the path counts.", "There is no target. The method is unsupervised."]);
Q(3, "A weakness of PCA before a supervised model is that…", ["it makes the features more correlated with each other", "it ignores the target and may drop a direction that predicts it", "it needs the target, so it can't be used on new data", "it keeps the directions that have the lowest variance"], 1, "Variance is not the same as predictive power.", ["The components are uncorrelated.", null, "It doesn't use the target. The fitted directions apply to new data.", "It keeps those with the highest variance."]);
C("k-means loop", "Assign to nearest centroid → recompute centroids → repeat. Minimises within-cluster squared distance.");
C("Choosing k", "Elbow on inertia; silhouette score; whether segments are actionable.");
C("PCA steps", "Standardise → covariance → eigenvectors (components) and eigenvalues (variance) → project.");
C("Support, confidence, lift", "P(A∧B); P(A∧B)/P(A); confidence / P(B).");

T("ml-metrics", "ml", "Machine learning", "Evaluation metrics", "Confusion matrix, precision–recall, ROC, regression and ranking metrics.", `
**Confusion matrix** (binary): TP, FP, FN, TN.

- Accuracy = (TP + TN) / total. Misleading when classes are imbalanced.
- Precision = TP / (TP + FP): of those flagged, how many were right. Matters when false positives are costly (spam filter, blocking a card).
- Recall (sensitivity, TPR) = TP / (TP + FN): of the actual positives, how many were caught. Matters when misses are costly (fraud, disease, default).
- Specificity (TNR) = TN / (TN + FP). False-positive rate = 1 − specificity.
- F1 = 2PR / (P + R): harmonic mean, low if either is low. Fβ weights recall β times as much (F2 for recall-heavy problems).

**Threshold.** Most models output a score; the threshold converts it into a decision. Lowering it raises recall and usually lowers precision. Choose it from the costs: with calibrated probabilities, flag when p > c_FP / (c_FP + c_FN).

**ROC curve.** TPR against FPR over all thresholds. AUC is the probability that a random positive is scored above a random negative: 0.5 is random, 1.0 perfect. It is threshold-free and insensitive to class balance.

**Precision–recall curve.** More informative than ROC under heavy imbalance, because it ignores the large pool of true negatives. A random model's PR-AUC equals the positive rate.

**Log loss** measures the quality of probabilities, penalising confident mistakes heavily. **Calibration**: among cases predicted at 0.8, do 80% happen? Check with a reliability curve; fix with Platt scaling or isotonic regression.

**Multi-class.** Macro average: unweighted mean across classes (treats rare classes equally). Micro: pooled counts. Weighted: by class frequency.

**Credit-risk metrics.** KS = maximum gap between the cumulative distributions of bads and goods across score bands. Gini = 2 × AUC − 1. Lift and gain charts by decile.

**Regression.**
- MAE = mean |error|: robust, in the target's units.
- MSE / RMSE: penalise large errors more.
- MAPE = mean |error / actual|: scale-free; breaks near zero.
- R² = 1 − SS_res / SS_tot.

**Ranking and recommendation.** Precision@k, recall@k, MAP, NDCG.

**Clustering.** Silhouette, inertia; with labels, adjusted Rand index.

**Choosing a metric.** Start from the business cost of each error, pick the metric that reflects it, and report a baseline. Offline metrics are a proxy; the real test is an online experiment.
`, { resources: [SQ, SK, GML], categories: ["ml/metrics", "ml/credit", "python/metrics"] });
N(1, "TP = 40, FP = 10. Precision?", 0.8, 0.001, "40/50.");
N(1, "TP = 40, FN = 20. Recall? (3 decimals)", 0.667, 0.002, "40/60.");
N(2, "Precision 0.8 and recall 0.667. F1? (3 decimals)", 0.727, 0.002, "2PR/(P + R).");
N(2, "TP 30, FP 10, FN 30, TN 930. Accuracy?", 0.96, 0.001, "960/1000.");
Q(2, "A fraud model on data with 0.5% fraud reaches 99.5% accuracy. This…", ["shows that the model finds nearly every fraud", "is also reached by predicting \"no fraud\" for everything", "means that 0.5% of the fraud alerts are wrong", "shows that the test set must overlap with training"], 1, "Accuracy is uninformative under heavy imbalance.", ["Accuracy doesn't say this. Look at the recall.", null, "This would be about precision. 0.5% is the share of all rows predicted wrongly.", "High accuracy is normal when 99.5% of the rows are of one class."]);
Q(2, "For a cancer-screening test, which metric matters most?", ["Precision", "Recall", "Specificity", "Accuracy"], 1, "Missing a case is the costly error.");
Q(2, "Lowering the decision threshold will…", ["raise recall or leave it as it is", "raise precision or leave it as it is", "lower recall or leave it as it is", "change the ROC-AUC of the model"], 0, "More cases are flagged positive.", [null, "Precision often falls, because weaker cases are now called positive.", "This happens when you raise the threshold.", "AUC covers all thresholds, so choosing one doesn't change it."]);
Q(2, "ROC-AUC of 0.5 means the model…", ["is right in half of its predictions", "ranks no better than chance", "ranks every pair the wrong way round", "finds half of all positive cases"], 1, "The diagonal.", ["AUC is about ranking pairs. Accuracy also depends on the threshold and the class shares.", null, "That would be 0.", "That would be a recall of 0.5 at some threshold."]);
Q(2, "Under heavy class imbalance, which curve is more informative?", ["ROC", "Precision–recall", "Learning curve", "Lift is undefined"], 1, "PR focuses on the positive class.");
N(2, "A model has AUC 0.74. Gini coefficient?", 0.48, 0.001, "2 × 0.74 − 1.");
N(2, "Errors are −2, 1, 3. Mean absolute error?", 2, 0.001, "(2 + 1 + 3)/3.");
N(3, "Errors are −2, 1, 3. RMSE? (2 decimals)", 2.16, 0.01, "√(14/3).");
Q(2, "RMSE compared with MAE…", ["gives large errors more weight", "gives all errors the same weight", "is in squared units of the target", "is always lower or equal to it"], 0, "Squaring emphasises big misses.", [null, "This describes MAE.", "This is MSE. The root brings the units back.", "RMSE is always at least as large as MAE."]);
Q(3, "Missing a fraud costs ₹5,000; a false alarm costs ₹100. With calibrated probabilities the cost-minimising threshold is about…", ["0.50", "0.25", "0.02", "0.98"], 2, "100 / (100 + 5,000) ≈ 0.0196.");
Q(2, "Macro-averaged F1 differs from weighted F1 in that it…", ["gives every row the same weight, whatever its class", "gives every class the same weight, whatever its size", "gives each class a weight by its number of rows", "uses only the class with the fewest rows"], 1, "It highlights performance on rare classes.", ["This is close to micro-averaging.", null, "This is the weighted F1.", "It uses all classes and takes the plain average."]);
Q(3, "A model is well calibrated if…", ["the positives get a higher probability than the negatives on average", "of the cases with predicted probability p, about a share p is positive", "its average precision and its average recall are about equal", "a threshold of 0.5 gives the highest accuracy on the test data"], 1, "Calibration concerns the probabilities themselves.", ["This is about ranking. A model can rank well and still be badly calibrated.", null, "This says nothing about the meaning of the probabilities.", "This can hold by chance for a model whose probabilities are wrong."]);
N(2, "TN = 900, FP = 100. Specificity?", 0.9, 0.001, "900/1000.");
C("Precision and recall", "Precision = TP/(TP + FP). Recall = TP/(TP + FN).");
C("When accuracy misleads", "Imbalanced classes: predicting the majority scores high.");
C("ROC-AUC meaning", "Probability a random positive is ranked above a random negative.");
C("Gini from AUC", "Gini = 2·AUC − 1");
C("MAE vs RMSE vs MAPE", "Robust / penalises large errors / scale-free but breaks near zero.");

T("ml-features", "ml", "Machine learning", "Feature engineering, imbalance, tuning and pipelines", "Preparing data properly and building the model without leakage.", `
**Encoding categories.**
- One-hot: a column per level; fine for low cardinality. Drop one level for linear models.
- Ordinal: integers for ordered categories (low < medium < high).
- Target (mean) encoding: replace a level with the average target; powerful for high cardinality but leaks unless computed out-of-fold.
- Frequency encoding; hashing for very many levels.
- Weight of evidence (credit scoring): WoE = ln(% of goods / % of bads) per bin. Information value = Σ (%good − %bad) × WoE; below 0.02 useless, 0.1–0.3 medium, above 0.5 suspicious.

**Scaling.** Standardisation (z-score), min–max to [0, 1], robust scaling (median and IQR). Needed for distance-based and gradient-based models (k-NN, SVM, k-means, PCA, neural nets, regularised linear models); not for trees.

**Transformations.** Log or Box–Cox for skew; binning; polynomial and interaction terms; ratios (debt-to-income); date parts and time since an event; rolling aggregates (spend in the last 30 days); text length and counts.

**Feature selection.** Filter (correlation, chi-square, mutual information), wrapper (recursive feature elimination), embedded (L1, tree importance). Remove near-constant and duplicate features; check multicollinearity for linear models.

**Class imbalance.**
- Use the right metric (PR-AUC, recall at a precision).
- Class weights (class_weight='balanced') make minority errors cost more.
- Resampling: random undersampling of the majority, oversampling of the minority, SMOTE (synthesises minority points between neighbours). Resample the training folds only, never validation or test.
- Threshold tuning after training.
- Stratified splits. For extreme rarity, treat as anomaly detection.

**Hyperparameter tuning.** Grid search (exhaustive), random search (better with many parameters), Bayesian optimisation (Optuna). Tune with cross-validation on training data; keep the test set untouched.

**Pipelines** chain preprocessing and model so that every step is fitted on training folds only:

\`\`\`
from sklearn.model_selection import train_test_split, cross_val_score, GridSearchCV
from sklearn.pipeline import Pipeline
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import f1_score, roc_auc_score

X, y = df.drop(columns="target"), df["target"]
num = X.select_dtypes("number").columns
cat = X.columns.difference(num)
pre = ColumnTransformer([
    ("num", Pipeline([("imp", SimpleImputer(strategy="median")), ("sc", StandardScaler())]), num),
    ("cat", Pipeline([("imp", SimpleImputer(strategy="most_frequent")),
                      ("oh", OneHotEncoder(handle_unknown="ignore"))]), cat)])
clf = Pipeline([("pre", pre), ("model", LogisticRegression(max_iter=1000, class_weight="balanced"))])
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)
clf.fit(X_tr, y_tr)
print(f1_score(y_te, clf.predict(X_te)), roc_auc_score(y_te, clf.predict_proba(X_te)[:, 1]))
grid = GridSearchCV(clf, {"model__C": [0.01, 0.1, 1, 10]}, cv=5, scoring="roc_auc").fit(X_tr, y_tr)
\`\`\`

One reported assessment asked candidates to write this from memory, imports included.

**Explainability.** Coefficients, partial dependence, permutation importance, SHAP. In lending, reason codes for a decline are a regulatory expectation.
`, { resources: [SK, KG, R("Feature Engineering and Selection (free book)", "http://www.feat.engineering/", "Kuhn and Johnson")], categories: ["ml/credit"] });
Q(1, "Which model needs feature scaling the least?", ["k-NN", "SVM", "Random forest", "Neural network"], 2, "Tree splits depend only on ordering.");
Q(2, "One-hot encoding a column with 5,000 distinct values is a problem mainly because…", ["it puts the 5,000 values in a false order", "it gives a very wide and mostly empty matrix", "it lets the target leak into the features", "it merges rare values, so their effect is lost"], 1, "Consider target, frequency or hashing encodings.", ["Integer codes would do that. One-hot columns have no order.", null, "One-hot encoding doesn't use the target. Target encoding can leak.", "Each value keeps its own column. Merging would be a remedy."]);
Q(2, "Target encoding must be computed out-of-fold because otherwise…", ["the encoding would give a different number in every fold", "the label of each row would leak into its own feature", "rare categories would all get the same encoded value", "the encoded values would no longer be between 0 and 1"], 1, "A form of target leakage.", ["It does differ between folds, and that is what the method wants.", null, "They would get values close to their own few labels, which is the risk.", "The mean of 0/1 labels is always between 0 and 1."]);
Q(2, "SMOTE should be applied…", ["to the full dataset before splitting", "to the training folds only", "to the test set", "after prediction"], 1, "Synthetic points must not appear in validation or test.");
Q(2, "`class_weight='balanced'` makes the model…", ["copy rows of the rare class until both are equal", "count errors on the rare class more", "remove rows of the common class until both are equal", "lower the decision threshold to the rare class's share"], 1, "Weights are inversely proportional to class frequency.", ["This is oversampling. Weights leave the rows as they are.", null, "This is undersampling.", "The threshold stays at 0.5. The loss changes."]);
N(2, "A bin has 20% of all goods and 60% of all bads. With weight of evidence = ln(share of goods ÷ share of bads), what is its value? (2 decimals)", -1.1, 0.01, "ln(0.2/0.6).");
N(3, "Two bins: (20% goods, 60% bads) and (80% goods, 40% bads). Information value? (2 decimals)", 0.72, 0.01, "(−0.4)(−1.10) + (0.4)(0.69).");
Q(2, "Random search often beats grid search because…", ["it uses each result to choose the next point to try", "it tries more distinct values of the settings that matter", "it tries every combination, but in a random order", "it doesn't need a validation set to compare settings"], 1, "Grids waste trials on unimportant parameters.", ["Bayesian optimisation does this. Random search doesn't learn.", null, "It tries only a part of them.", "Every search needs data to compare the settings on."]);
Q(2, "The main purpose of a scikit-learn Pipeline is to…", ["try several models and keep the one with the best score", "make sure that preprocessing is fitted on training folds only", "run the preprocessing steps in parallel to save time", "store the training data together with the fitted model"], 1, "It prevents leakage and keeps steps together.", ["A search such as GridSearchCV does this.", null, "The steps of a pipeline run one after the other.", "It stores what was learned and not the data."]);
Q(2, "`OneHotEncoder(handle_unknown='ignore')` is needed because…", ["a category may be missing in the training data as NaN", "a category may appear that was not in the training data", "a category may be so rare that its column is mostly zero", "a category may be stored as a number instead of a text"], 1, "Unknown levels become all zeros instead of raising an error.", ["A NaN seen in training counts as a category of its own. The option is about unseen ones.", null, "Such a category was seen, so it has a column. min_frequency deals with rare ones.", "The type doesn't matter if the value was seen in training."]);
Q(2, "`train_test_split(..., stratify=y)` ensures…", ["both parts have the same number of rows", "both parts have the same class shares", "no row appears in both parts of the data", "the split is the same in every new run"], 1, "Important for imbalanced data.", ["test_size sets the sizes.", null, "This holds for every split, with or without stratify.", "random_state does this."]);
Q(3, "A feature has information value 0.9. The right reaction is…", ["keep it, because a higher value is always better", "check whether it is recorded only after the outcome", "drop it, because values near 1 mean a weak feature", "cut it into more bins, so that the value goes up further"], 1, "Very high IV usually signals leakage.", ["Values above about 0.5 are rare for real features. Look for leakage first.", null, "Weak features have values below about 0.1.", "More bins raise the number without making the feature better."]);
Q(2, "A log transform of a right-skewed feature…", ["increases the skew", "compresses the long tail", "removes missing values", "one-hot encodes it"], 1, "It makes the distribution more symmetric.");
C("Which models need scaling?", "Distance- and gradient-based: k-NN, SVM, k-means, PCA, neural nets, regularised linear models. Not trees.");
C("Handling imbalance", "Right metric, class weights, resample training folds only, tune the threshold.");
C("WoE and IV", "WoE = ln(%good / %bad). IV = Σ (%good − %bad) · WoE.");
C("Pipeline + ColumnTransformer", "Impute and scale numerics, impute and one-hot categoricals, then the model: all fitted on training folds only.");

T("ml-timeseries", "ml", "Machine learning", "Time series and forecasting", "Components, smoothing, ARIMA ideas and proper validation.", `
**Components.** Trend (long-term direction), seasonality (fixed-period pattern), cyclical movements (irregular period), and noise. Additive: y = trend + seasonal + residual. Multiplicative: y = trend × seasonal × residual (seasonal swings grow with the level; take logs to make it additive).

**Stationarity.** Constant mean, variance and autocorrelation over time. Many models need it. Make a series stationary by differencing (yₜ − yₜ₋₁), seasonal differencing, or a log transform. Test with the augmented Dickey–Fuller test.

**Smoothing.**
- Moving average of window k: the mean of the last k values. Forecast for the next period = that mean.
- Simple exponential smoothing: Fₜ₊₁ = α yₜ + (1 − α) Fₜ. Larger α reacts faster; smaller α smooths more.
- Holt adds a trend term; Holt–Winters adds seasonality.

**Autoregressive models.**
- AR(p): yₜ = c + φ₁ yₜ₋₁ + … + φₚ yₜ₋ₚ + ε.
- MA(q): depends on past forecast errors.
- ARIMA(p, d, q): AR and MA on a series differenced d times. SARIMA adds seasonal terms.
- ACF (autocorrelation) and PACF plots suggest q and p.

**Seasonal index.** Average for the season / overall average. Deseasonalise by dividing; forecast = trend forecast × index.

**Machine-learning approach.** Turn the series into a table: lag features (yₜ₋₁, yₜ₋₇), rolling means, calendar features (month, weekday, holiday), then use gradient boosting. Prophet fits trend plus seasonality plus holidays with little tuning.

**Validation.** Never shuffle. Use a time-based split or walk-forward (expanding window) validation. Features must use only information available at forecast time.

**Metrics.** MAE, RMSE, MAPE, and comparison against a naive forecast (last value, or the same period last year).

**Residuals** should look like white noise: no pattern left.

**Anomalies in a series.** Points far from a rolling mean in units of rolling standard deviation; sudden level shifts.

**Finance uses.** Volatility is the standard deviation of returns, annualised by × √252 for daily data. Value at risk: the loss not exceeded with a given confidence over a horizon; parametric VaR = z × σ × value.
`, { resources: [R("Forecasting: Principles and Practice (free book)", "https://otexts.com/fpp3/", "Hyndman and Athanasopoulos"), SQ] });
N(1, "Sales: 100, 120, 110. 3-period moving-average forecast for the next period?", 110, 0.001, "330/3.");
N(2, "Exponential smoothing with α = 0.3: previous forecast 100, actual 120. Next forecast?", 106, 0.001, "0.3 × 120 + 0.7 × 100.");
N(2, "AR(1): yₜ = 5 + 0.6 yₜ₋₁. If the last value is 20, the forecast is…", 17, 0.001, "5 + 12.");
N(2, "Quarter 4 averages 150 while the overall quarterly average is 120. Seasonal index for Q4, as a ratio?", 1.25, 0.001, "150/120.");
Q(2, "A series whose seasonal swings grow as the level rises is best modelled as…", ["additive", "multiplicative", "stationary", "white noise"], 1, "Or additive after a log transform.");
Q(2, "Differencing a series is done to…", ["remove noise by averaging neighbours", "remove the trend and get a stable mean", "make the size of the swings constant", "fill the gaps between observations"], 1, "ARIMA's 'I' (integrated) term.", ["This is a moving average. Differencing makes noise larger.", null, "Taking logs helps with this.", "Differencing uses neighbours but fills nothing."]);
Q(2, "Correct validation for forecasting:", ["train on random months and validate on the others", "train on earlier periods and validate on later ones", "train on later periods and validate on earlier ones", "train and validate on all periods to use every row"], 1, "Walk-forward keeps time order.", ["The model would know months that come after the validation months.", null, "In real use you know the past and not the future.", "Then nothing is left to show how it does on new data."]);
Q(2, "A larger α in exponential smoothing makes forecasts…", ["react more slowly to recent values", "react faster to recent values", "follow the trend further into the future", "repeat the seasonal pattern more closely"], 1, "More weight on the latest observation.", ["This is what a small α does.", null, "Simple smoothing gives a flat forecast for any α.", "Simple smoothing has no seasonal part."]);
N(3, "Daily return volatility is 1%. Annualised volatility using 252 trading days, in %? (1 decimal)", 15.9, 0.1, "1 × √252.");
N(3, "Portfolio ₹10,00,000, daily volatility 2%. One-day 95% parametric VaR (z = 1.645), in ₹?", 32900, 5, "1.645 × 0.02 × 10,00,000.");
Q(2, "A good naive benchmark for monthly sales with yearly seasonality is…", ["the value of the month before", "the value of the same month last year", "the average of all months so far", "the average of the last three months"], 1, "The seasonal naive forecast.", ["This misses the season: December doesn't look like January.", null, "This misses both the season and the trend.", "This follows the level but misses the season."]);
N(2, "Actuals 100 and 200; forecasts 110 and 180. MAPE in %?", 10, 0.01, "(10% + 10%)/2.");
C("Exponential smoothing", "Fₜ₊₁ = α·yₜ + (1 − α)·Fₜ");
C("ARIMA(p, d, q)", "p autoregressive lags, d differences, q moving-average error lags.");
C("Time-series validation", "Split by time; walk forward; never shuffle.");
C("Additive vs multiplicative", "Constant seasonal swing vs swing proportional to the level.");

T("dl-basics", "ml", "Deep learning", "Neural network fundamentals", "Neurons, activations, backpropagation, optimisers, regularisation.", `
**Neuron.** a = f(w·x + b): a weighted sum passed through a non-linear activation. Layers of neurons compose into a network; without non-linearities the whole stack collapses to one linear map.

**Activations.**
- Sigmoid 1/(1 + e⁻ᶻ): output in (0, 1); saturates, giving vanishing gradients. Use at the output for binary classification.
- Tanh: output in (−1, 1), zero-centred; still saturates.
- ReLU max(0, z): cheap, no saturation for positive inputs; the default for hidden layers. "Dying ReLU": units stuck at zero. Leaky ReLU and GELU address this.
- Softmax: turns a vector of scores into probabilities summing to 1; multi-class output.

**Loss.** Regression: MSE. Binary: binary cross-entropy. Multi-class: categorical cross-entropy.

**Training.** Forward pass computes predictions and loss. Backpropagation applies the chain rule backwards to get the gradient of the loss with respect to every weight. The optimiser updates the weights.

**Optimisers.** SGD; momentum (accumulates velocity to damp oscillation); RMSProp (per-parameter adaptive step); Adam (momentum plus adaptive step: the usual default). Learning-rate schedules and warm-up help.

**Vocabulary.** Epoch: one pass over the training data. Batch size: samples per update. Iteration: one update. 1,000 samples with batch size 100 gives 10 iterations per epoch.

**Vanishing and exploding gradients.** Gradients shrink or blow up as they pass through many layers. Remedies: ReLU-family activations, careful initialisation (He for ReLU, Xavier/Glorot for tanh), batch normalisation, residual (skip) connections, gradient clipping, LSTM/GRU cells for sequences.

**Regularisation.**
- Dropout: randomly zero a fraction of activations during training; disabled at inference.
- Weight decay (L2).
- Early stopping on validation loss.
- Data augmentation (flips, crops, noise).
- Batch normalisation normalises layer inputs per mini-batch: faster, more stable training with a mild regularising effect.

**Counting parameters.** A dense layer with n inputs and m units has n × m weights + m biases.

**Why deep learning.** It learns features from raw data (images, text, audio) and scales with data and compute. On small tabular datasets, gradient-boosted trees usually win.

**Universal approximation.** A network with one sufficiently wide hidden layer can approximate any continuous function; depth makes this efficient.

**Transfer learning.** Start from a model pre-trained on a large dataset; freeze early layers and fine-tune the last ones on your data.

**PyTorch training loop.**

\`\`\`
for xb, yb in loader:
    optimizer.zero_grad()
    loss = criterion(model(xb), yb)
    loss.backward()
    optimizer.step()
\`\`\`
`, { resources: [R("Andrew Ng: Deep Learning Specialization", "https://www.coursera.org/specializations/deep-learning", "Course 1 covers these fundamentals"), R("3Blue1Brown: neural networks", "https://www.youtube.com/playlist?list=PLZHQObOWTQDNU6R1_67000Dx_ZCJB-3pi", "Intuition for backpropagation"), R("Kaggle: Intro to Deep Learning", "https://www.kaggle.com/learn/intro-to-deep-learning", "Hands-on")] });
Q(1, "Which activation is the usual first choice for the hidden layers of a CNN or a plain feed-forward network?", ["sigmoid", "ReLU", "softmax", "linear"], 1, "Cheap, and it does not saturate for positive inputs. Transformers mostly use smoother relatives such as GELU or SwiGLU.");
N(1, "ReLU(−3) + ReLU(2)?", 2, 0.001, "0 + 2.");
Q(2, "Without non-linear activations, a deep network is equivalent to…", ["a decision tree with one split per layer", "a single linear model", "a sum of as many linear models as layers", "a polynomial with one degree per layer"], 1, "A composition of linear maps is linear.", ["A tree makes hard splits. Linear layers can't.", null, "The layers are multiplied, and their product is one matrix.", "Without activations no powers of the inputs appear."]);
Q(2, "Which output activation and loss suit a 5-class classification problem?", ["sigmoid with binary cross-entropy", "softmax with categorical cross-entropy", "softmax with mean squared error", "no activation with mean absolute error"], 1, "Softmax gives a probability distribution over classes.", ["This suits labels that can be true together. Here exactly one of five is right.", null, "It runs, but it learns slowly when the model is confidently wrong.", "This suits a number and not a class."]);
N(2, "A dense layer with biases has 10 inputs and 5 units. How many trainable parameters?", 55, 0, "50 weights + 5 biases.");
N(2, "2,000 training samples, batch size 50. Iterations per epoch?", 40, 0, "2000/50.");
Q(2, "Dropout at inference time is…", ["applied with the same rate", "turned off", "doubled", "applied to the outputs only"], 1, "All units are used; activations are scaled appropriately.");
Q(2, "Vanishing gradients are most associated with…", ["ReLU with large positive inputs", "sigmoid or tanh in deep networks", "large batches with a low learning rate", "skip connections in deep networks"], 1, "Their derivatives are below 1 and multiply across layers.", ["There the slope of ReLU is 1, so gradients pass unchanged.", null, "Batch size doesn't make gradients shrink from layer to layer.", "They are a remedy, because gradients can go around layers."]);
Q(2, "Backpropagation computes gradients using…", ["the chain rule, from the input on to the output", "the chain rule, from the output back to the input", "small changes to each weight, one after the other", "the inverse of the matrix of second derivatives"], 1, "It reuses intermediate derivatives layer by layer.", ["The result would be right, but it needs one pass per weight. Backpropagation starts at the loss.", null, "This is a numerical gradient. It is used only to check.", "This belongs to Newton's method."]);
Q(2, "Adam combines…", ["momentum and a step size that all parameters share", "momentum and a step size for each parameter", "weight decay and early stopping in one method", "second derivatives and a line search per step"], 1, "It tracks running means of gradients and squared gradients.", ["This is SGD with momentum.", null, "Both can be used with Adam, but they are not part of it.", "Adam uses only gradients and their squares."]);
Q(2, "Batch normalisation mainly…", ["sets a random part of the units to zero to prevent overfitting", "keeps layer inputs in a stable range, which speeds up training", "gives every batch the same share of each class", "raises the batch size step by step during training"], 1, "It also regularises slightly.", ["This is dropout.", null, "This would be stratified sampling.", "It uses the batch as it comes."]);
N(3, "Softmax of scores (0, 0): probability of the first class?", 0.5, 0.001, "Equal scores give equal probabilities.");
Q(3, "Residual (skip) connections help very deep networks because they…", ["leave out layers at random in training", "give gradients a direct path back", "cut the number of weights in each block", "stop the training of layers that are done"], 1, "The idea behind ResNet.", ["This is stochastic depth. A skip connection is always there.", null, "An addition has no weights, and none are removed.", "This is freezing."]);
Q(2, "You train each of these from scratch on a small table of numbers and categories. Which is usually strongest?", ["a deep neural network", "gradient-boosted trees", "a CNN", "an RNN"], 1, "Deep learning trained from scratch needs far more data. Pre-trained table models are a newer alternative worth testing.");
C("Activation functions", "Sigmoid (0,1), tanh (−1,1), ReLU max(0,z), softmax → probabilities.");
C("Epoch / batch / iteration", "One pass over the data / samples per update / one update.");
C("Fixes for vanishing gradients", "ReLU, good initialisation, batch norm, residual connections, LSTM/GRU.");
C("Regularisation in deep learning", "Dropout, weight decay, early stopping, data augmentation, batch norm.");

T("dl-architectures", "ml", "Deep learning", "CNNs, RNNs and sequence models", "Architectures for images and sequences.", `
**Convolutional neural networks (images).**

- A convolution slides a small filter (kernel) across the image, computing dot products to produce a feature map. The same weights are used at every position (parameter sharing), and each output depends on a local patch (local connectivity). This makes CNNs efficient and translation-tolerant.
- Output size per dimension = (W − K + 2P) / S + 1, with input W, kernel K, padding P, stride S.
- Parameters in a conv layer = (K × K × input channels + 1) × number of filters.
- Pooling (max or average) downsamples, reducing size and adding tolerance to small shifts.
- Typical stack: [conv → ReLU → pool] repeated, then flatten and dense layers, then softmax.
- Early layers learn edges and textures; deeper layers learn parts and objects.
- Landmarks: LeNet, AlexNet, VGG (small 3×3 filters stacked), ResNet (skip connections allow very deep nets), EfficientNet.
- Data augmentation (flip, crop, rotate, colour jitter) and transfer learning from ImageNet weights are standard.
- Tasks: classification, object detection (YOLO, Faster R-CNN), segmentation (U-Net).

**Recurrent neural networks (sequences).**

- An RNN processes one element at a time, carrying a hidden state: hₜ = f(W xₜ + U hₜ₋₁).
- Trained by backpropagation through time; long sequences cause vanishing or exploding gradients, so plain RNNs forget long-range context.
- **LSTM** adds a cell state and three gates (forget, input, output) that control what to keep, add and expose. **GRU** is a lighter version with two gates (update, reset).
- Bidirectional RNNs read both directions.
- Encoder–decoder (seq2seq): one network encodes the input into a vector, another generates the output. The single-vector bottleneck motivated attention.

**Attention.** Let the decoder look at all encoder states and weight them by relevance to the current step. Transformers take this further by dropping recurrence entirely (next topic).

**Embeddings.** Dense vectors representing discrete items (words, users, products) so that similar items are close. Learned as part of the model or pre-trained.

**Autoencoders.** An encoder compresses the input to a small code and a decoder reconstructs it; used for dimensionality reduction, denoising and anomaly detection (high reconstruction error).

**Recommendation.** Collaborative filtering (users who liked X also liked Y), matrix factorisation (user and item embeddings whose dot product predicts the rating), content-based methods, and two-tower neural models. Cold start is the problem of new users or items with no history.

**Choosing.** Images: CNN (or vision transformer with lots of data). Text: transformers. Short numeric sequences or small data: LSTM/GRU or boosted trees on lag features. Tabular: boosted trees.
`, { resources: [R("CS231n notes", "https://cs231n.github.io/convolutional-networks/", "Convolutional networks explained"), R("Colah: Understanding LSTMs", "https://colah.github.io/posts/2015-08-Understanding-LSTMs/", "The standard LSTM explainer"), R("Kaggle: Computer Vision", "https://www.kaggle.com/learn/computer-vision", "Hands-on CNNs")] });
N(2, "Input 32×32, kernel 5×5, stride 1, no padding. Output width?", 28, 0, "(32 − 5)/1 + 1.");
N(2, "Input 28×28, kernel 3×3, padding 1, stride 1. Output width?", 28, 0, "(28 − 3 + 2)/1 + 1: 'same' padding.");
N(3, "A conv layer has 16 filters of size 3×3 over 3 input channels. Number of parameters including biases?", 448, 0, "(3 × 3 × 3 + 1) × 16.");
N(2, "A 2×2 max-pool with stride 2 on a 28×28 feature map gives a width of…", 14, 0, "Halves each spatial dimension.");
Q(1, "Parameter sharing in a CNN means…", ["all filters of a layer have the same weights", "one filter is used at every position of the image", "all layers of the network use the same filter", "the weights are copied from a trained network"], 1, "It cuts parameters and gives translation tolerance.", ["Then they would all find the same thing. Each filter has its own weights.", null, "Each layer has filters of its own.", "This is transfer learning."]);
Q(2, "Max pooling is used to…", ["enlarge the map and sharpen the edges", "shrink the map and allow small shifts", "learn which positions are important", "bring all values to the same average"], 1, "It keeps the strongest activation in each window.", ["Pooling makes the map smaller.", null, "Pooling has nothing to learn. It takes the maximum.", "This is the job of normalisation."]);
Q(2, "Plain RNNs struggle with long sequences mainly because of…", ["a number of weights that grows with the length", "gradients that vanish or explode over many steps", "a memory that keeps every earlier word in full", "steps that can be computed only in parallel"], 1, "LSTM and GRU gates address this.", ["The same weights are used at every step.", null, "They have only one state of fixed size, and that is a weakness.", "They can be computed only one after the other."]);
Q(2, "The three gates of an LSTM are…", ["read, write, erase", "forget, input, output", "update, reset, new", "encode, decode, attend"], 1, "GRU has update and reset gates.");
Q(2, "The bottleneck that attention was introduced to fix in seq2seq models is…", ["reading the input from both sides at the same time", "squeezing the whole input into one vector of fixed length", "having one decoder step for each word of the output", "giving each word of the input a vector of its own"], 1, "Attention lets the decoder look back at every input position.", ["Networks in both directions do this. It is no bottleneck.", null, "This is still so with attention.", "This is what attention needs to work."]);
Q(2, "In matrix-factorisation recommenders, a predicted rating is…", ["the average rating by the users most like this one", "the dot product of the user's and the item's vector", "the distance between the user's vector and the average user", "the item's average rating plus the user's average rating"], 1, "Latent factors.", ["This is user-based filtering with neighbours.", null, "The item must have a part in it.", "Biases may be added, but the match comes from the dot product."]);
Q(2, "In recommender systems, the cold-start problem refers to…", ["users who come back after a long break", "new users or items without any history", "the first slow request after a new release", "popular items that hide all other items"], 1, "Use content features or popularity as a fallback.", ["They have a history, though an old one.", null, "This is a cold start of a server.", "This is popularity bias."]);
Q(3, "An autoencoder detects anomalies by flagging inputs with…", ["low reconstruction error", "high reconstruction error", "large embeddings", "missing values"], 1, "It reconstructs normal patterns well and unusual ones badly.");
Q(2, "Transfer learning for an image task typically means…", ["training a large network and copying its answers into a small one", "starting from trained weights and tuning the last layers", "training the same network from zero on more pictures", "turning and cropping the pictures to get more of them"], 1, "Needs far less data.", ["This is distillation.", null, "Nothing is taken over from another task.", "This is data augmentation."]);
C("Conv output size", "(W − K + 2P)/S + 1");
C("Conv layer parameters", "(K·K·C_in + 1) × number of filters");
C("LSTM vs GRU", "LSTM: cell state + forget, input, output gates. GRU: update and reset gates, fewer parameters.");
C("Why CNNs for images", "Local connectivity + parameter sharing + pooling → few parameters, translation tolerance.");

T("nlp-llm", "ml", "NLP and GenAI", "NLP, transformers and LLM basics", "Text representation, attention, pre-training, prompting and fine-tuning.", `
**Classical text pipeline.** Lower-case, tokenise, remove stop words, stem (crude suffix chopping) or lemmatise (dictionary base form). Represent documents as bag of words (counts), n-grams, or TF-IDF: term frequency × log(N / document frequency), which down-weights words common to all documents. Then a linear model or Naive Bayes.

**Embeddings.** Word2vec and GloVe give each word one static vector; similar words are close and analogies emerge. Contextual embeddings (BERT and later) give a word a different vector in each sentence. Sentence embeddings represent whole passages. Similarity is usually cosine.

**Tokenisation for LLMs.** Sub-word methods (BPE, WordPiece, SentencePiece) split rare words into pieces, so the vocabulary is fixed and nothing is out of vocabulary. Cost, context limits and speed are measured in tokens; in English a token is roughly three-quarters of a word.

**Transformer.**
- Self-attention: every token builds a query, key and value vector. Attention(Q, K, V) = softmax(QKᵀ / √d) V: each token takes a weighted mix of all tokens' values, with weights from query–key similarity.
- Multi-head attention runs several attention patterns in parallel.
- Positional encodings add order information, since attention itself is order-free.
- Each block: attention, feed-forward layer, residual connections, layer normalisation.
- Processes all tokens in parallel, unlike RNNs, and captures long-range dependencies.

**Model families.**
- Encoder-only (BERT): masked language modelling; good for classification, NER, embeddings.
- Decoder-only (GPT-style): next-token prediction; text generation.
- Encoder–decoder (T5): translation, summarisation.

**Pre-training and fine-tuning.** Pre-train on huge unlabelled text, then adapt. Full fine-tuning updates all weights. Parameter-efficient fine-tuning (LoRA, QLoRA) trains small low-rank adapter matrices while the base model stays frozen. Instruction tuning and preference-based methods (RLHF, DPO) shape behaviour.

**Generation controls.** Temperature scales randomness (0 is near-deterministic; higher is more varied). Top-k and top-p (nucleus) sampling restrict the candidate tokens. Max tokens caps length. The context window is the maximum number of tokens the model can attend to at once.

**Prompting.** Clear instruction and role; context; examples (few-shot); ask for step-by-step reasoning on hard problems; specify the output format (for example a JSON schema); use delimiters around inputs. A system prompt sets standing behaviour. Structured outputs and function calling return machine-readable JSON.

**Hallucination.** Fluent but unsupported output. Reduce with grounding (retrieval), instructions to answer only from the supplied context and to say "not found", citations, lower temperature, constrained outputs, and verification.

**Evaluation.** BLEU and ROUGE (n-gram overlap) for translation and summarisation; perplexity for language models; task accuracy; human review; LLM-as-judge with a rubric, spot-checked by people.

**Classic NLP tasks.** Sentiment and intent classification, named-entity recognition, topic modelling (LDA), summarisation, question answering, speech-to-text.
`, { resources: [R("Jay Alammar: The Illustrated Transformer", "https://jalammar.github.io/illustrated-transformer/", "The clearest walkthrough of attention"), R("Hugging Face LLM Course", "https://huggingface.co/learn/llm-course/chapter1/1", "Tokenisers, transformers, fine-tuning"), R("Microsoft: Generative AI for Beginners", "https://github.com/microsoft/generative-ai-for-beginners", "Lessons 1–8 for the basics"), R("LLM interview questions", "https://github.com/KalyanKS-NLP/LLM-Interview-Questions-and-Answers", "Practise explaining answers aloud")], categories: ["llm/rag"] });
Q(1, "TF-IDF gives a low weight to words that…", ["appear in only one document", "appear in almost every document", "appear many times in this document", "do not appear in a dictionary"], 1, "The inverse-document-frequency term shrinks them.", ["These get a high weight, because they set the document apart.", null, "This raises the first part of the weight.", "TF-IDF uses counts and no dictionary."]);
Q(1, "Raising the temperature of an LLM makes its output…", ["more deterministic", "more random and varied", "shorter", "more factual"], 1, "It flattens the next-token distribution.");
Q(2, "Self-attention lets each token…", ["pass its vector on to the next token only", "weigh the other tokens when it builds its vector", "look only at the tokens inside a fixed window", "keep the same vector in every sentence"], 1, "Weights come from query–key similarity.", ["This is how a recurrent network works.", null, "This is a convolution.", "Fixed word vectors do this. Attention makes them depend on the context."]);
Q(2, "Transformers need positional encodings because…", ["attention alone ignores the order of the tokens", "attention can compare only tokens that are neighbours", "the tokens reach the model one after the other", "the vectors would be too short without them"], 0, "Without them 'dog bites man' and 'man bites dog' look the same.", [null, "It compares all tokens with each other.", "They are processed at the same time, and so the order is lost.", "The encoding is added and doesn't make vectors longer."]);
Q(2, "BERT is pre-trained mainly by…", ["next-token prediction", "masked language modelling", "image classification", "reinforcement learning"], 1, "It predicts hidden tokens using context on both sides.");
Q(2, "LoRA fine-tuning…", ["trains only the last layer and keeps all others frozen", "trains small added matrices and keeps the base model frozen", "trains all weights, but stores them with fewer bits", "trains a small model on the answers of the large one"], 1, "Far cheaper than full fine-tuning.", ["This is another cheap method. LoRA adds small matrices in many layers.", null, "Fewer bits is quantisation. LoRA leaves the base weights alone.", "This is distillation."]);
Q(2, "Sub-word tokenisation (BPE) is used because it…", ["gives every word of the language its own number", "builds rare and new words from known pieces", "turns each letter into one token", "gives words with a similar meaning the same token"], 1, "Unknown words are split into known pieces.", ["This would need a huge list, and new words would have no number.", null, "That is a character model. BPE joins frequent pairs into longer pieces.", "BPE looks at frequency and not at meaning."]);
Q(2, "Which is the most direct way to reduce hallucination about company policy?", ["Raise the temperature and take the most frequent answer", "Give it the policy text and ask for citations", "Ask it to answer only if it is very sure", "Fine-tune it on past answers of the support team"], 1, "Grounding supplies the facts.", ["Voting can help with calculations. The model still doesn't know your policy.", null, "Models are often sure of wrong answers. Without the text they can't check.", "This teaches the style. Facts stay unreliable, and policies change."]);
Q(2, "Few-shot prompting means…", ["training the model on a few examples", "putting a few worked examples in the prompt", "asking the model the same question a few times", "cutting a long task into a few prompts"], 1, "The model imitates the pattern in the prompt.", ["This is fine-tuning. A prompt changes no weights.", null, "This is sampling several answers.", "This is prompt chaining."]);
N(3, "Scaled dot-product attention with two keys scoring 0 and 0 against the query: the attention weight on the first key?", 0.5, 0.001, "Softmax of equal scores is uniform.");
Q(2, "A decoder-only model such as GPT is trained to…", ["fill in masked tokens", "predict the next token", "classify images", "cluster documents"], 1, "Autoregressive generation.");
Q(2, "The context window of an LLM is…", ["the number of different tokens it knows", "the largest number of tokens it can use at once", "the number of tokens it was trained on", "the largest number of users it can serve at once"], 1, "Prompt plus output must fit.", ["This is the vocabulary.", null, "This is the size of the training data.", "This depends on the servers."]);
Q(3, "ROUGE is mainly used to evaluate…", ["answers, by the share of claims that the source supports", "summaries, by the word sequences shared with a reference", "classifiers, by the balance of precision and recall", "language models, by how well they predict the next word"], 1, "Recall-oriented overlap.", ["This is faithfulness. ROUGE compares words and not truth.", null, "This is F1 on classes.", "This is perplexity."]);
Q(3, "In top-p (nucleus) sampling with p = 0.9, the model samples from…", ["all tokens that have a probability of at least 0.9", "the smallest set of top tokens with a total of at least 0.9", "the 90% of the vocabulary with the highest probabilities", "the full set, after dividing all scores by 0.9"], 1, "The candidate set adapts to the distribution.", ["Often no single token has that. The total counts and not the single value.", null, "The set is measured by probability and not by the number of tokens.", "This is what a temperature of 0.9 does."]);
C("Attention formula", "softmax(QKᵀ/√d) V");
C("BERT vs GPT", "Encoder, masked-token pre-training, understanding tasks vs decoder, next-token prediction, generation.");
C("Temperature / top-p", "Temperature scales randomness; top-p samples from the smallest set covering probability p.");
C("Ways to reduce hallucination", "Retrieval grounding, answer-only-from-context instruction, citations, low temperature, structured output, verification.");
C("LoRA", "Train low-rank adapters; base weights frozen.");

T("rag-agents", "ml", "NLP and GenAI", "RAG, vector search and agents", "Building LLM applications that use your own data and tools.", `
**Why RAG.** A language model knows only its training data and cannot cite sources. Retrieval-augmented generation fetches relevant passages at question time and passes them to the model as context: fresher, private knowledge, citations, and fewer hallucinations, without retraining.

**Pipeline.**
1. **Ingest**: parse documents (PDF, HTML), keep metadata (source, date, version, access rights).
2. **Chunk**: split into passages, typically a few hundred tokens with overlap. Too small loses context; too large blurs the embedding and wastes the context window. Split on structure (headings, paragraphs) where possible.
3. **Embed**: convert each chunk to a vector with an embedding model.
4. **Index**: store vectors in a vector database (FAISS, pgvector, Chroma, Pinecone, Weaviate). Approximate nearest-neighbour indexes (HNSW, IVF) trade a little recall for speed.
5. **Retrieve**: embed the query, fetch the top-k most similar chunks (cosine similarity), with metadata filters.
6. **Rerank** (optional): a cross-encoder rescores candidates; retrieve 20–50, keep 3–8.
7. **Generate**: prompt = instructions + retrieved context + question; ask for citations and for "I don't know" when the context is insufficient.

**Hybrid search.** Combine dense vectors with keyword search (BM25). Dense retrieval handles paraphrase; keywords handle exact terms, codes and names.

**Query techniques.** Query rewriting, multi-query expansion, HyDE (embed a hypothetical answer), parent–child retrieval (retrieve small chunks, pass the larger parent).

**Evaluation.** Separate retrieval from generation.
- Retrieval: recall@k, precision@k, MRR, context precision and recall.
- Generation: faithfulness (is every claim supported by the context?), answer relevance, correctness against a reference.
- Keep a fixed test set of real questions; run it on every change. Tools: RAGAS, LLM-as-judge with spot checks.

**Failure diagnosis.** Wrong answer with the right chunk retrieved: a generation or prompt problem. Right chunk missing: chunking, embedding or retrieval problem. Outdated answer: stale index or no version filter.

**RAG vs fine-tuning.** RAG for knowledge that changes or must be cited. Fine-tuning for style, format or a narrow skill. They are often combined.

**Agents.** An LLM in a loop that plans, calls tools (search, code, APIs, databases) through function calling, reads the results and decides the next step (the ReAct pattern: reason, act, observe). Components: tools with clear schemas, memory (conversation and long-term), planning, and guardrails. The Model Context Protocol (MCP) standardises how tools and data sources are exposed to models.

**Production concerns.** Latency (retrieval plus generation; stream the output), cost per query (tokens in and out), caching, rate limits and retries, prompt-injection defences (treat retrieved text as data, not instructions), PII handling, access control at retrieval time, logging and monitoring, human fallback.

**Minimal chatbot** (a reported practical round): an endpoint that accepts a message, appends it to the conversation history, calls the LLM API with a system prompt, returns JSON, and handles timeouts and errors. Be ready to explain tokens, temperature and the system prompt.
`, { resources: [R("DeepLearning.AI: LangChain, Chat with Your Data", "https://www.deeplearning.ai/short-courses/langchain-chat-with-your-data/", "Load, split, embed, retrieve, answer"), R("LangChain RAG tutorial", "https://docs.langchain.com/oss/python/langchain/rag", "Build one end to end"), R("RAG interview questions", "https://github.com/KalyanKS-NLP/RAG-Interview-Questions-and-Answers", "Chunking, hybrid search, reranking"), R("Model Context Protocol", "https://modelcontextprotocol.io/", "Introduction to MCP")], categories: ["llm/rag"] });
Q(1, "RAG stands for…", ["Random Answer Generation", "Retrieval-Augmented Generation", "Recursive Attention Graph", "Ranked Agent Group"], 1, "Retrieve relevant text, then generate from it.");
Q(2, "The main reason to use RAG instead of relying on the model alone is…", ["shorter prompts, so each call costs less", "current or private facts, with sources", "a style that fits the company", "answers without a language model"], 1, "The model's own knowledge is fixed at training time.", ["Prompts get longer, because passages are added.", null, "This is a reason for fine-tuning or a style guide in the prompt.", "The model still writes the answer."]);
Q(2, "Chunks that are too large tend to…", ["lose the sentences around the answer", "blur the embedding and waste context", "make the index larger and searches slower", "match only questions with the same words"], 1, "One vector has to represent several topics.", ["This happens with chunks that are too small.", null, "Larger chunks mean fewer entries in the index.", "This is a limit of keyword search."]);
Q(2, "Hybrid search combines…", ["search in documents and in tables", "search by meaning (vectors) and by keywords", "a small model for search and a large one for answers", "a cache for old questions and search for new ones"], 1, "Keywords catch exact terms that embeddings miss.", ["You can do both, but \"hybrid\" means vectors and keywords.", null, "This is a choice of models.", "This is caching."]);
Q(2, "A reranker is applied…", ["before the first search, to choose the right index", "after the first search, to put the best passages on top", "after the answer is written, to check its claims", "when documents are loaded, to remove copies"], 1, "A cross-encoder scores query–passage pairs.", ["This is routing.", null, "This is a check of faithfulness.", "This is cleaning."]);
N(2, "Cosine similarity of a = (1, 2, 2) and b = (2, 1, 2)? (3 decimals)", 0.889, 0.002, "8 / (3 × 3).");
Q(2, "The bot answers wrongly although the correct chunk was retrieved. The first place to look is…", ["the embedding model and the index", "the prompt and the answer step", "the size and overlap of the chunks", "the number of passages searched"], 1, "Retrieval succeeded; generation did not use it properly.", ["The right passage was found, so the search did its job.", null, "The passage reached the model in one piece.", "More passages can't add what is already there."]);
Q(2, "Faithfulness in RAG evaluation asks whether…", ["the answer covers every part of the question", "the passages support every claim in the answer", "the search found every useful passage", "the answer agrees with an expert's answer"], 1, "It measures grounding, separately from correctness of retrieval.", ["This is completeness, or answer relevance.", null, "This is the recall of the search.", "This is correctness. An answer can follow a wrong source faithfully."]);
Q(2, "When is fine-tuning preferable to RAG?", ["When the facts change every week and must be current", "When you need a fixed style or format, or one narrow task", "When each answer must name the document it comes from", "When some users may see documents that others may not"], 1, "Fine-tuning changes behaviour, not knowledge freshness.", ["You would have to train again every week. Search can use new text at once.", null, "A tuned model can't say reliably where a fact came from.", "What is in the weights can't be hidden from single users."]);
Q(2, "In an agent, function calling lets the model…", ["run code on the server without the program's help", "ask for a named tool to be run with given inputs", "learn a new skill by changing its own weights", "call a second model when it isn't sure"], 1, "The application executes the tool and returns the result.", ["The model only asks. Your program runs the tool and returns the result.", null, "The weights stay the same.", "This is possible with a tool, but it isn't what function calling is."]);
Q(3, "Prompt injection through a retrieved document is mitigated by…", ["telling the model in the system prompt never to be tricked", "treating the text as data and limiting what the tools may do", "encrypting the documents in the index", "taking documents only in formats without macros"], 1, "Never let untrusted content steer the system.", ["This helps a little, but it isn't a safe barrier.", null, "The model must read plain text, so the instruction would arrive all the same.", "The attack is in ordinary sentences and needs no macro."]);
N(3, "Top-5 retrieval returns relevant chunks at ranks 2 and 4, and there are 4 relevant chunks in total. Recall@5?", 0.5, 0.001, "2 of 4.");
N(3, "The top 5 retrieved chunks include relevant ones at ranks 2 and 4 only. Precision@5?", 0.4, 0.001, "2 of 5.");
Q(2, "HNSW and IVF are…", ["models that turn sentences into vectors", "indexes for a fast search of similar vectors", "rules for cutting documents into chunks", "measures for the quality of a search"], 1, "They make vector search fast at scale.", ["These are embedding models.", null, "These work before anything is indexed.", "Examples are recall@k and nDCG."]);
C("RAG pipeline", "Ingest → chunk → embed → index → retrieve → rerank → generate with citations.");
C("Diagnosing a wrong RAG answer", "Check retrieval first. Right chunk present: prompt/generation. Absent: chunking, embedding or search.");
C("RAG vs fine-tuning", "Knowledge that changes or must be cited vs style, format or a narrow skill.");
C("Agent loop (ReAct)", "Reason → act (call a tool) → observe → repeat.");
C("RAG metrics", "Retrieval: recall@k, precision@k, MRR. Generation: faithfulness, relevance, correctness.");

T("ml-ops", "ml", "Systems", "Deployment, MLOps and data engineering", "Serving, monitoring, pipelines and the system-design vocabulary.", `
**Serving patterns.**
- Batch (offline) inference: score many records on a schedule; write to a table. Cheap and simple; fine when predictions need not be instant (weekly churn scores).
- Online (real-time) inference: a model behind an API answers each request within a latency budget (fraud, credit decision, recommendations).
- Streaming: score events as they arrive from a queue.
- Edge: the model runs on the device.

**Packaging.** Serialise the model (joblib, pickle, ONNX), wrap it in an API (FastAPI: endpoint, request schema, validation), containerise with Docker (the image holds code and dependencies; a container is a running instance), deploy on a cloud service. Version the model together with its preprocessing and feature list.

**Release strategies.** Shadow (run alongside, do not act on output), canary (a small share of traffic), A/B test, blue–green (switch between two environments), with a rollback plan.

**Monitoring.**
- Data drift: input distributions change. Population stability index, PSI = Σ (actual% − expected%) × ln(actual% / expected%); below 0.1 stable, 0.1–0.25 watch, above 0.25 significant.
- Concept drift: the relationship between inputs and target changes.
- Prediction distribution, live performance once labels arrive, latency, error rate, data-quality checks.
- Retraining triggers: schedule, drift threshold, or performance drop.

**Training–serving skew.** Features computed differently in training and production. A feature store keeps one definition, served offline (point-in-time correct joins for training) and online (low-latency lookup).

**Experiment tracking.** MLflow records parameters, metrics and artefacts; a model registry tracks versions and stages. Reproducibility: fixed seeds, pinned dependencies, versioned data.

**CI/CD.** Automated tests and builds on every commit; automated deployment. Git: branch, commit, pull request, merge.

**Data engineering.**
- ETL (extract, transform, load) transforms before loading; ELT loads raw data and transforms inside the warehouse.
- Data warehouse (structured, modelled, SQL: BigQuery, Snowflake, Redshift) vs data lake (raw files of any type) vs lakehouse (Databricks, Delta).
- Orchestration: Airflow runs tasks as a DAG (directed acyclic graph) on a schedule with retries.
- Spark: distributed processing. DataFrames are lazily evaluated (transformations build a plan; actions run it); partitions spread work across executors; a broadcast join ships a small table to every executor to avoid a shuffle.
- Partitioning splits a table by a column (usually date) so queries scan less; clustering sorts within partitions.
- Batch vs stream processing (Kafka is the common event log).
- Slowly changing dimensions: Type 1 overwrite, Type 2 add a new row with validity dates (keeps history), Type 3 add a previous-value column.
- Data quality and governance: lineage, validation tests, PII masking, access control.

**System-design vocabulary.** Client → API → service → cache / database → queue / worker. Caching, pagination, rate limiting, load balancing, horizontal scaling, replication, latency vs throughput, p99 latency and SLAs, idempotent retries, timeouts and fallbacks.

**Answering "design an ML system".** Clarify the goal and metric → data and labels → features (batch vs real-time) → model and baseline → offline evaluation → serving path and latency budget → monitoring and retraining → risks and fallbacks.
`, { resources: [R("Made With ML", "https://madewithml.com/", "End-to-end MLOps course"), R("freeCodeCamp: FastAPI", "https://www.youtube.com/watch?v=tLKKmouUams", "Build CRUD endpoints"), R("TechWorld with Nana: Docker", "https://www.youtube.com/watch?v=pg19Z8LL06w", "Containers, images, ports"), R("Google: Rules of ML", "https://developers.google.com/machine-learning/guides/rules-of-ml", "Practical engineering advice")], categories: ["sysdesign/features"] });
Q(1, "Weekly churn scores for a retention campaign are best produced by…", ["real-time inference", "batch inference", "edge inference", "manual scoring"], 1, "No need for instant predictions.");
Q(2, "Data drift means…", ["the link between inputs and target has changed", "the inputs have a different distribution than in training", "training and serving compute a feature differently", "the model has slowly changed its own weights"], 1, "Concept drift is a change in the input–target relationship.", ["This is concept drift.", null, "This is training-serving skew.", "A deployed model stays the same unless you train it again."]);
Q(2, "A PSI of 0.3 on a key feature indicates…", ["a small shift that you can ignore", "a clear shift that you should look into", "that 30% of the rows have changed", "that the model lost 30% of its accuracy"], 1, "Above 0.25 is the usual alarm level.", ["This is the usual reading below 0.1.", null, "PSI is no share of rows. It adds up differences between bins.", "PSI looks at one feature and not at the results."]);
Q(2, "A feature store mainly prevents…", ["features that have no link with the target", "different feature logic in training and in serving", "models that are too large for the server", "labels that arrive weeks after the prediction"], 1, "Plus point-in-time correct training data.", ["A store keeps useless features just as well.", null, "This is a matter of compressing the model.", "A store can't make labels come earlier."]);
Q(2, "A Docker image is…", ["a running process that is separated from other processes", "a fixed package of code and dependencies, from which containers start", "a full copy of an operating system with its own kernel", "a text file with the steps that build the package"], 1, "A container is a running instance of an image.", ["This is a container.", null, "This is closer to a virtual machine. Containers share the host's kernel.", "This is the Dockerfile."]);
Q(2, "A canary release…", ["sends all traffic to the new version and keeps the old one ready", "sends a small share of the traffic to the new version first", "sends copies of requests to the new version and hides its answers", "sends each user to a random version to compare a metric"], 1, "Problems are caught with limited exposure.", ["This is a blue-green release.", null, "This is a shadow release.", "This is an A/B test. A canary looks for faults."]);
Q(2, "In Airflow, a DAG is…", ["one run of a workflow at a given time", "tasks with an order between them and no loops", "one step, such as a Python function", "the machine on which a task runs"], 1, "It defines what runs and in which order.", ["This is a DAG run.", null, "This is a task.", "This is a worker."]);
Q(2, "ELT differs from ETL in that…", ["changes data first and loads only the clean result", "loads raw data first and changes it in the warehouse", "loads data row by row as soon as it arrives", "leaves out the change, so that only raw data is kept"], 1, "Common with cloud warehouses.", ["This is ETL.", null, "This is streaming. Both orders can be used with it.", "The T is still there. It only comes last."]);
Q(3, "Spark's lazy evaluation means…", ["steps run one by one, as soon as each line is reached", "steps are only planned until an action needs a result", "results are kept in memory, so nothing runs twice", "data is read only when the cluster has nothing else to do"], 1, "This lets Spark optimise the whole plan.", ["This is how pandas works.", null, "This happens only if you call cache or persist.", "\"Lazy\" is about the need for a result and not about free time."]);
Q(3, "A broadcast join in Spark is appropriate when…", ["both tables are large and sorted by the join key", "one table is small enough to copy to every machine", "both tables have most of their rows under one key", "one table has no column that matches the other"], 1, "It avoids shuffling the large table.", ["This suits a sort-merge join.", null, "This is skew. Copying a large table wouldn't work.", "Then there is nothing to join on, in any way."]);
Q(2, "SCD Type 2 handles a changed customer address by…", ["writing the new address over the old one", "adding a new row with dates and keeping the old one", "keeping the old address in a second column", "changing the address in all old sales rows"], 1, "Type 1 overwrites; Type 3 keeps one previous value in a column.", ["This is type 1.", null, "This is type 3.", "The past would then look different from what it was."]);
Q(2, "p99 latency of 300 ms means…", ["the average request takes about 300 ms", "99% of the requests take 300 ms or less", "1% of the requests take 300 ms or less", "no request takes longer than 300 ms"], 1, "Tail latency.", ["The average is usually well below p99.", null, "It is the other way round: about 1% take longer.", "That would be the maximum. About 1% are slower."]);
Q(3, "Offline AUC is high but online performance is poor from day one, with no population change. The most likely cause is…", ["a slow change in what customers want", "features computed differently in production", "a test set that was too large for the model", "a server that takes too long to answer"], 1, "Drift takes time; an immediate gap points to the pipeline.", ["This would show up over time and not on the first day.", null, "A larger test set makes the offline result more reliable.", "A slow answer hurts users, but the predictions stay as good."]);
N(3, "A feature's bins had expected shares 50% / 50% and now show 60% / 40%. PSI? (3 decimals)", 0.041, 0.002, "0.1 × ln(1.2) + (−0.1) × ln(0.8) = 0.0182 + 0.0223.");
Q(2, "Partitioning a large table by date mainly helps…", ["queries for one customer over all dates", "queries with a filter on the date, which read less", "inserts, which no longer have to check for copies", "queries that need all rows of the table"], 1, "Partition pruning.", ["These still have to read every partition.", null, "Partitions don't remove such checks.", "These read everything, with or without partitions."]);
C("Batch vs online inference", "Scheduled scoring to a table vs an API answering within a latency budget.");
C("Data drift vs concept drift", "Inputs change vs the input–target relationship changes.");
C("PSI thresholds", "< 0.1 stable; 0.1–0.25 watch; > 0.25 significant.");
C("ETL vs ELT", "Transform before loading vs load raw then transform in the warehouse.");
C("SCD types", "1 overwrite; 2 new row with dates (history); 3 previous-value column.");
C("ML system design outline", "Goal and metric → data → features → model → offline eval → serving and latency → monitoring → risks.");
