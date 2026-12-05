// Stage 1: how we know a model works. Overfitting, the three splits, and precision, recall and F1. Every number below is computed here or in stages/s1.calc.ts.
// Cures here are data, model size, the L2 penalty, early stopping and k-fold; dropout is stage 2.
import type { GModule } from "../../types.ts";
import { BEST_DEG, confusion, DEGREES, fmt, POLY, SPAM } from "../../stages/s1.calc.ts";

const pct = (x: number) => `${Math.round(100 * x)}%`;
// predict: a rare class and a model that always says no
const [NALL, NPOS] = [1000, 10], accNo = (NALL - NPOS) / NALL;
// numeric: metrics from counts
const [TP, FP, FN] = [30, 10, 20], P = TP / (TP + FP), R = TP / (TP + FN), F1 = (2 * P * R) / (P + R), meanPR = (P + R) / 2;
// numeric: the walk-through at its default threshold
const c50 = confusion(0.5), c90 = confusion(0.9), c30 = confusion(0.3), c80 = confusion(0.8), c85 = confusion(0.85);
if (!(c85.precision < c80.precision)) throw new Error("precision no longer falls from 0.8 to 0.85: fix the trap below");
// explain: under, good, over
const [U, G, O] = [DEGREES[1], DEGREES[BEST_DEG], DEGREES[10]];
// output: precision and recall read off flags in code
const [OS, OL, OT] = [[0.9, 0.8, 0.6, 0.4, 0.2], [1, 0, 1, 1, 1], 0.5];
const oFlag = OS.map((s) => s >= OT), oTp = OL.filter((y, i) => y && oFlag[i]).length, oP = oTp / oFlag.filter(Boolean).length, oR = oTp / OL.filter(Boolean).length;
const r2 = (x: number) => String(Number(x.toFixed(2)));
// trap: training error never rises with degree
const trainFalls = DEGREES.every((d, i) => i === 0 || d.train <= DEGREES[i - 1].train + 1e-12);
if (!trainFalls) throw new Error("training error rose with degree: the trap below would be wrong");
// numeric: k-fold
const [NK, K] = [1200, 5];
// ROC-AUC: the chance a random positive scores above a random negative (ties count half)
const auc = (pos: number[], neg: number[]) => pos.reduce((s, a) => s + neg.reduce((t, b) => t + (a > b ? 1 : a === b ? 0.5 : 0), 0), 0) / (pos.length * neg.length);
const aucSpam = auc(SPAM.scores.filter((_, i) => SPAM.labels[i]), SPAM.scores.filter((_, i) => !SPAM.labels[i]));
const [AP, AN] = [[0.9, 0.7, 0.4], [0.8, 0.3, 0.2]], aucQ = auc(AP, AN);
const accQ = (AP.filter((s) => s >= 0.5).length + AN.filter((s) => s < 0.5).length) / (AP.length + AN.length);
const winsQ = Math.round(aucQ * AP.length * AN.length);
const lossQ = AP.flatMap((a) => AN.filter((b) => a < b).map((b) => `${a} against ${b}`));

// points: the noise floor, the highest degree, weight decay, F1 against the mean
const NOISE2 = POLY.noise ** 2, bestVal = DEGREES[BEST_DEG].val, topDeg = DEGREES[DEGREES.length - 1];
const [DLR, DLAM] = [0.1, 0.01], decay = 1 - 2 * DLR * DLAM;
const [HP, HR] = [0.9, 0.1], hMean = (HP + HR) / 2, hF1 = (2 * HP * HR) / (HP + HR);

export const OVERFITTING_EVALUATION: GModule = {
  id: "overfitting-evaluation",
  stage: 1,
  title: "Overfitting and evaluation",
  hook: "A model that aces its training data can still fail on everything new. The only honest score comes from data it never saw, and the right score depends on which mistakes hurt. Builds on [[learning-as-fitting]] and [[loss-gradient-descent]].",
  blocks: [
    { kind: "figure", id: "s1-curves", caption: `Polynomials of rising degree fitted to the same ${POLY.tx.length} noisy points. Training error (dashed) keeps falling. Validation error, on ${POLY.vx.length} new points, bottoms out at degree ${BEST_DEG} and then climbs.` },
    { kind: "play", id: "s1-degree" },
    { kind: "play", id: "s1-data" },
    { kind: "text", md: "**Overfitting** is fitting the noise. A flexible model can bend through every training point, including the random wobble in each label, and then predicts new points badly. **Underfitting** is the opposite: the model is too stiff to follow the real pattern, so it is wrong on both sets.\n\nYou cannot see either from training error alone. You need data the model did not train on." },
    { kind: "flow", id: "s1-split" },
    {
      kind: "mermaid",
      src: `flowchart TB
  subgraph A["Training error high?"]
    A1["yes"] --> A2["underfit: bigger model, better features, train longer"]:::warn
  end
  subgraph B["Training low, validation much higher?"]
    B1["yes"] --> B2["overfit: more data, simpler model, regularise"]:::bad
  end
  subgraph C["Both low and close?"]
    C1["yes"] --> C2["score once on test"]:::ok
  end
  A --> B --> C`,
      caption: "Reading the two errors. Compare training error with validation error first; the test set waits until the end.",
    },
    { kind: "text", md: "**What to do about overfitting.** Get more data, or use a simpler model. Add an **L2 penalty**, also called weight decay: λ × the sum of squared weights joins the loss, so big weights cost something and the fit stays smooth. Use **early stopping**: keep the checkpoint with the lowest validation loss. With little data, **k-fold cross-validation** (code below) gives a steadier validation score than one split." },
    {
      kind: "predict",
      q: `${NALL.toLocaleString("en-US")} emails, ${NPOS} of them spam. A filter marks every email "not spam". What are its accuracy and its recall on spam?`,
      answer: `Accuracy ${pct(accNo)}, recall 0%`, wrong: [`Accuracy ${pct(accNo)}, recall ${pct(accNo)}`, `Accuracy ${pct(NPOS / NALL)}, recall 0%`, "Accuracy 50%, recall 50%"],
      why: `It is right on all ${NALL - NPOS} good emails, so accuracy is ${NALL - NPOS} / ${NALL.toLocaleString("en-US")} = ${pct(accNo)}. It catches none of the ${NPOS} spam, so recall is 0 / ${NPOS} = 0%. On a rare class accuracy hides everything; precision and recall do not.`,
    },
    { kind: "points", title: "How it works", items: [
      `**Two sources of error.** Error on new points is bias² + variance + noise. Bias is error from a family too stiff for the truth; variance is how much the fit moves when the training sample changes. The noise, variance ${fmt(NOISE2)} here, is a floor no model beats. The best validation error, at degree ${BEST_DEG}, is ${fmt(bestVal)}.`,
      `**Flexibility moves the trade.** Each added degree lowers bias and raises variance, so validation error is U shaped. A degree ${topDeg.deg} fit has ${topDeg.deg + 1} coefficients for ${POLY.tx.length} points, one each, so its training error is ${topDeg.train.toExponential(0)}, which is 0 in practice.`,
      `**L2 is weight decay.** The penalised loss is loss + λ Σ w². Its gradient adds 2 λ w, so each step first shrinks every weight by 1 - 2 lr λ (${fmt(decay)} for lr ${DLR}, λ ${DLAM}) and then applies the usual update. A big weight must keep earning its size.`,
      `**F1 punishes imbalance.** The harmonic mean sits near the smaller of the two numbers. Precision ${HP} with recall ${HR} averages ${fmt(hMean)} but has F1 ${fmt(hF1)}, so high precision cannot hide a poor recall.`,
    ] },
    { kind: "text", md: "**Scores and thresholds.** A classifier's score from 0 to 1 is its probability for yes, made by sigmoid ([[loss-gradient-descent]]). It says yes when the score clears a threshold, and moving the threshold trades one kind of mistake for the other." },
    { kind: "play", id: "s1-threshold" },
    { kind: "text", md: "**Which metric?** **Precision** asks: when the model says yes, how often is it right? **Recall** asks: of all the real yeses, how many did it find? **F1** is their harmonic mean, high only when both are.\n\nPick by the cost of each mistake. A spam filter that hides a real email is worse than one that lets spam through, so favour precision. A cancer screen should favour recall." },
    {
      kind: "compare",
      head: ["Metric", "From the confusion matrix", "Reads as"],
      rows: [
        ["Confusion matrix", "TP, FP, FN, TN: flagged or not, against really positive or not", "The four counts every metric below is built from"],
        ["Accuracy", "(TP + TN) / all", "Share right; misleads on a rare class"],
        ["Precision", "TP / (TP + FP)", "When it says yes, how often it is right"],
        ["Recall, or true positive rate", "TP / (TP + FN)", "Of the real yeses, how many it found"],
        ["False positive rate", "FP / (FP + TN)", "Of the real noes, how many it flagged"],
        ["ROC-AUC", "Area under recall against false positive rate as the threshold sweeps from 1 to 0", `Chance a random positive scores above a random negative, with no threshold: 1 is a perfect ranking, 0.5 a coin flip. The walk-through's emails: ${fmt(aucSpam)}`],
      ],
    },
    {
      kind: "code",
      run: true,
      src: `import numpy as np
P = np.polynomial.polynomial

# only 30 labelled points: too few to give up a third of them to one validation split
rng = np.random.default_rng(0)
x = rng.uniform(-1, 1, 30)
y = np.sin(np.pi * x) + 0.25 * rng.standard_normal(30)

def cv_error(deg, k=5):
    folds = np.array_split(rng.permutation(30), k)     # 5 folds of 6 points
    errs = []
    for f in folds:
        train = np.setdiff1d(np.arange(30), f)          # fit on the other 24
        c = P.polyfit(x[train], y[train], deg)
        errs.append(np.mean((P.polyval(x[f], c) - y[f]) ** 2))
    return np.mean(errs)                                # every point is validated once

scores = {deg: cv_error(deg) for deg in range(1, 10)}
for deg, s in scores.items():
    print(f"degree {deg}: 5-fold error {s:.3f}")
best = min(scores, key=scores.get)
print("chosen degree:", best)

assert 3 <= best <= 6                                   # neither the straight line nor the wiggliest curve
assert scores[1] > scores[best] and scores[9] > scores[best]
`,
    },
    { kind: "points", title: "Where it breaks", items: [
      `**Leakage.** Anything that moves validation or test information into training inflates the score: fitting a scaler or choosing features on all rows before splitting, duplicates across splits, or shuffling a time series so the model trains on the future. Split first, then fit every step on the training part only.`,
      `**Too few positives.** With ${NPOS} spam in ${NALL.toLocaleString("en-US")} emails, one missed spam moves recall by ${pct(1 / NPOS)}. A score from so few positives is a wide guess: collect more, or report the spread across folds.`,
      `**Shift.** Validation tells you about data like the training data. If deployed inputs differ, such as new users or a new season, the score does not carry over, so keep measuring after launch.`,
    ] },
    { kind: "points", title: "Interview angle", items: [
      `**"Overfitting or underfitting?"** Compare training and validation error. Both high: underfit, so a bigger model or better features. Training low, validation much higher: overfit, so more data, a simpler model or regularisation. Name the gap, not just the word.`,
      `**"ROC-AUC or precision and recall?"** With few positives, the false positive rate stays small because negatives are many, so ROC-AUC can look good while precision is poor. Precision and recall show the rare class directly.`,
      `**"Why not tune on the test set?"** Every choice made with a set uses up some of its honesty. Try enough settings and one wins by luck. Validation is for choosing; test is scored once.`,
    ] },
  ],
  keyPoints: [
    "Overfitting fits the noise in the training data: training error is low and validation error is much higher. Underfitting is high error on both.",
    "Train fits the parameters, validation picks settings such as degree or checkpoint, and test is scored once at the end.",
    "Tuning on the test set, or letting test examples leak into training, makes the score optimistic.",
    "Precision is TP / (TP + FP), recall is TP / (TP + FN), and F1 is their harmonic mean; accuracy misleads on a rare class. ROC-AUC scores the ranking over every threshold at once.",
    "Moving the decision threshold trades precision against recall; choose it by the cost of each kind of mistake.",
    "Against overfitting: more data, a simpler model, an L2 penalty or early stopping on validation loss. With little data, k-fold cross-validation validates every example once.",
  ],
  questions: [
    { id: "val-role", level: "easy", kind: "concept",
      q: "What is the validation set for?",
      answer: "Choosing settings such as model size, degree or when to stop", wrong: ["Fitting the parameters by gradient descent", "Reporting the final score in the paper", "Adding more training examples"],
      why: "Parameters are fitted on train. Every decision made by looking at validation scores shapes the model a little, which is why a separate test set gives the final, honest number." },
    { id: "precision-def", level: "easy", kind: "concept",
      q: "What does precision measure?",
      answer: "Of the items the model flagged, the fraction that are really positive", wrong: ["Of the real positives, the fraction the model flagged", "The fraction of all items classified correctly", "How close the scores are to 0 or 1"],
      why: "Precision = TP / (TP + FP). The second option is recall, TP / (TP + FN), and the third is accuracy." },
    { id: "favour-recall", level: "medium", kind: "concept",
      q: "For which system should you favour recall over precision?",
      answer: "A first screen for a serious disease, where a follow-up test checks every positive", wrong: ["A spam filter that deletes flagged mail without asking", "A search page that shows only its top 3 results", "An alert that wakes an engineer at night"],
      why: "Missing a sick patient is costly and a false alarm only costs a second test, so catch everything. The other three make false positives expensive, so they want precision." },
    { id: "leak", level: "medium", kind: "concept",
      q: "You scale features using the mean and standard deviation of the whole data set, then split into train and test. What is wrong?",
      answer: "Test information leaked into training, so the test score is optimistic", wrong: ["Nothing, scaling has no parameters", "The model will underfit", "The test set becomes larger than the training set"],
      why: "The mean and spread are parameters learned from data. Compute them on the training split only, then apply them to validation and test. Leakage like this is easy to miss and inflates scores." },
    { id: "more-data", level: "medium", kind: "concept",
      q: "A degree 9 polynomial overfits 12 points. Which change helps most without touching the model?",
      answer: "Collect many more training points", wrong: ["Train for more steps", "Score it on the training set instead", "Use a higher degree"],
      why: "With many points spread over the range, the curve cannot weave through each one's noise without paying for it elsewhere, so it is pulled toward the real pattern. More steps or more degree make the fit to the training points tighter, not better." },
    { id: "contamination", level: "hard", kind: "concept",
      q: "An LLM scores very well on a public benchmark that was posted online before its training data was collected. What is the main worry?",
      answer: "The test questions may be in its training text, so it may have memorised answers", wrong: ["The benchmark is too easy for any model", "Public benchmarks always underestimate models", "The model's tokenizer cannot read the questions"],
      why: "Web-scale training data can contain benchmark questions and answers. The score then measures recall of seen text, not skill. The same rule as for any model applies: test data must be unseen." },
    { id: "kfold", level: "hard", kind: "concept",
      q: `With only ${NK.toLocaleString("en-US")} labelled examples, what does ${K}-fold cross-validation do?`,
      answer: `Trains ${K} times, each time holding out a different ${NK / K} examples for validation, and averages the ${K} scores`, wrong: [`Trains once on ${NK / K} examples and validates on the rest`, `Splits the data into ${K} test sets that are each scored ${K} times`, `Trains ${K} models on the same split and keeps the best`],
      why: `Every example is used for validation exactly once and for training ${K - 1} times, so a small data set gives a steadier estimate than one split. The cost is ${K} training runs.` },
    { id: "metrics-counts", level: "medium", kind: "numeric",
      q: `A classifier has ${TP} true positives, ${FP} false positives and ${FN} false negatives. What is its F1?`,
      answer: fmt(F1), wrong: [fmt(meanPR), fmt(P), fmt(R)],
      why: `Precision = ${TP} / ${TP + FP} = ${fmt(P)}, recall = ${TP} / ${TP + FN} = ${fmt(R)}. F1 = 2PR / (P + R) = ${fmt(F1)}, a little below the plain average ${fmt(meanPR)}: the harmonic mean is pulled toward the weaker of the two.` },
    { id: "spam-50", level: "easy", kind: "numeric",
      q: `In the threshold walk-through at 0.5, the filter flags ${c50.tp + c50.fp} emails and ${c50.tp} of them are spam. What is the precision, to 3 decimals?`,
      answer: fmt(c50.precision), wrong: [fmt(c50.recall), fmt(c50.acc), fmt(c50.tp / SPAM.scores.length)],
      why: `${c50.tp} / ${c50.tp + c50.fp} = ${fmt(c50.precision)}. Recall at this threshold is ${fmt(c50.recall)} and accuracy ${fmt(c50.acc)}. Raise the threshold to 0.9 and precision reaches ${fmt(c90.precision)} while recall falls to ${fmt(c90.recall)}.` },
    { id: "auc-calc", level: "hard", kind: "numeric",
      q: `Three spam emails score ${AP.join(", ")}; three good emails score ${AN.join(", ")}. What is the ROC-AUC, to 3 decimals?`,
      answer: fmt(aucQ), wrong: [fmt(accQ), fmt(1 - aucQ), "0.5"],
      why: `Compare every spam with every good email: ${AP.length} × ${AN.length} = ${AP.length * AN.length} pairs, and the spam scores higher in ${winsQ}, so AUC = ${winsQ} / ${AP.length * AN.length} = ${fmt(aucQ)}. Only ${lossQ.join(" and ")} go the wrong way. ${fmt(accQ)} is the accuracy at threshold 0.5, which depends on the threshold; AUC does not.` },
    { id: "pr-out", level: "medium", kind: "output",
      q: "What does this print?",
      code: `scores = [${OS.join(", ")}]\nlabels = [${OL.join(", ")}]\nflag = [s >= ${OT} for s in scores]\ntp = sum(1 for f, y in zip(flag, labels) if f and y)\nprint(round(tp / sum(flag), 2), round(tp / sum(labels), 2))`,
      answer: `${r2(oP)} ${r2(oR)}`, wrong: [`${r2(oR)} ${r2(oP)}`, `${r2(oP)} ${r2(oP)}`, `${r2(oTp / OS.length)} ${r2(oR)}`],
      why: `${oFlag.filter(Boolean).length} emails are flagged and ${oTp} of them are spam, so precision is ${oTp} / ${oFlag.filter(Boolean).length}. There are ${OL.filter(Boolean).length} spam in all, so recall is ${oTp} / ${OL.filter(Boolean).length}. The denominators are what tell them apart: sum(flag) for precision, sum(labels) for recall.` },
    { id: "bias-var", level: "hard", kind: "explain",
      q: "Explain underfitting and overfitting using training and validation error.",
      answer: `- Underfitting: the model is too simple for the pattern. Training error is high and validation error is about as high. On the polynomial data, degree ${U.deg} has train ${fmt(U.train)} and validation ${fmt(U.val)}.\n- Overfitting: the model is flexible enough to fit the noise. Training error is low but validation error is much higher. Degree ${O.deg} has train ${fmt(O.train)} and validation ${fmt(O.val)}.\n- In between, degree ${G.deg} gives the lowest validation error, ${fmt(G.val)}.\n\nFixes: for underfitting a bigger model or better features; for overfitting more data, a simpler model, regularisation or early stopping.` },
    { id: "no-test-tuning", level: "medium", kind: "explain",
      q: "Why must you not choose hyperparameters by looking at the test score?",
      answer: "- Each choice that improves the test score fits the model a little to that particular test set, its quirks and noise included.\n- Try enough settings and one will score well by luck. The best of them is then an optimistic estimate.\n- The test set exists to estimate performance on truly new data. Once it has guided choices, it is a second validation set and you no longer have an honest number.\n\nSo tune on validation (or cross-validation) and score test once." },
    { id: "pick-threshold", level: "hard", kind: "explain",
      q: "Your classifier outputs a score from 0 to 1. How do you choose the threshold?",
      answer: `- Do not assume 0.5. Sweep thresholds on the validation set and compute precision and recall at each.\n- Decide what each mistake costs. If false positives are expensive, pick a high threshold; if misses are expensive, a low one.\n- Or set a target, such as "recall at least 95%", and take the highest threshold that meets it.\n- F1 is a reasonable default when both mistakes cost about the same.\n\nIn the walk-through, 0.3 gives precision ${fmt(c30.precision)} and recall ${fmt(c30.recall)}; 0.9 gives ${fmt(c90.precision)} and ${fmt(c90.recall)}.` },
    { id: "trap-train-falls", level: "medium", kind: "trap",
      claim: "On a fixed training set, raising the degree of a least squares polynomial never increases its training error.",
      truth: true,
      why: `A degree d + 1 polynomial can copy any degree d one by setting its top coefficient to 0, so its best fit is at least as good. On the module's data training error falls from ${fmt(DEGREES[0].train)} at degree 0 to ${fmt(DEGREES[10].train)} at degree 10. Validation error is another story.` },
    { id: "trap-auc-threshold", level: "medium", kind: "trap",
      claim: "ROC-AUC goes up or down when you move the decision threshold.",
      truth: false,
      why: "AUC sums up every threshold at once: it only asks whether positives score above negatives. Moving the threshold changes precision, recall and accuracy, but not AUC. That makes AUC good for comparing models and useless for picking the threshold." },
    { id: "trap-precision-up", level: "hard", kind: "trap",
      claim: "Raising the decision threshold can never lower precision.",
      truth: false,
      why: `It usually raises it, but not always. In the walk-through, going from 0.8 to 0.85 drops one more spam email from the flagged set and keeps a good one, so precision falls from ${fmt(c80.precision)} to ${fmt(c85.precision)}. Recall, in contrast, can only fall or stay as the threshold rises.` },
  ],
  real: [
    { who: "Benjamin Recht, Rebecca Roelofs, Ludwig Schmidt and Vaishaal Shankar", when: "2019",
      what: "The authors built new test sets for CIFAR-10 and ImageNet following the original collection process, then scored many existing image classifiers on them. Accuracy dropped by 3% to 15% on CIFAR-10 and 11% to 14% on ImageNet. They concluded the drops were not caused by years of tuning on the old test sets, but by the models failing on slightly harder images.",
      takeaway: "Even a carefully made test set is one sample; a fresh sample of the same kind of data can give a noticeably lower score.",
      url: "https://arxiv.org/abs/1902.10811" },
  ],
};
