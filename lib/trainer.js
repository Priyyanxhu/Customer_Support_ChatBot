const fs = require('fs');
const path = require('path');
const config = require('./config');
const { tokenizeEmail } = require('./text');

function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(items, rng) {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function loadTrainingData(filePath = config.paths.trainingData) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const data = JSON.parse(raw);
  if (!data.intents || !Array.isArray(data.examples)) {
    throw new Error('Training data must contain "intents" and "examples"');
  }
  return data;
}

function buildVocabulary(docs) {
  const df = new Map();
  for (const doc of docs) {
    const unique = new Set(doc.tokens);
    for (const token of unique) {
      df.set(token, (df.get(token) || 0) + 1);
    }
  }
  const tokens = Array.from(df.keys()).sort();
  const vocab = new Map();
  const idf = new Float64Array(tokens.length);
  const N = docs.length;
  tokens.forEach((token, index) => {
    vocab.set(token, index);
    idf[index] = Math.log((1 + N) / (1 + df.get(token))) + 1;
  });
  return { vocab, idf, featureCount: tokens.length };
}

function vectorize(tokens, vocab, idf) {
  const counts = new Map();
  for (const token of tokens) {
    const index = vocab.get(token);
    if (index === undefined) continue;
    counts.set(index, (counts.get(index) || 0) + 1);
  }
  const indices = [];
  const values = [];
  let norm = 0;
  for (const [index, count] of counts.entries()) {
    const value = (1 + Math.log(count)) * idf[index];
    indices.push(index);
    values.push(value);
    norm += value * value;
  }
  norm = Math.sqrt(norm) || 1;
  for (let i = 0; i < values.length; i++) values[i] /= norm;
  return { indices, values };
}

function trainSoftmaxRegression(docs, classes, vocabInfo, options = {}) {
  const epochs = options.epochs || 160;
  const learningRate = options.learningRate || 0.45;
  const l2 = options.l2 || 0.0015;
  const labelSmoothing = options.labelSmoothing || 0.04;
  const rng = mulberry32(options.seed || 42);
  const C = classes.length;
  const F = vocabInfo.featureCount;
  const classIndex = new Map(classes.map((name, index) => [name, index]));

  const samples = docs.map((doc) => ({
    ...vectorize(doc.tokens, vocabInfo.vocab, vocabInfo.idf),
    label: classIndex.get(doc.intent)
  }));

  const weights = Array.from({ length: C }, () => new Float64Array(F));
  const bias = new Float64Array(C);
  const order = samples.map((_, index) => index);

  for (let epoch = 0; epoch < epochs; epoch++) {
    const shuffled = shuffle(order, rng);
    const lr = learningRate / (1 + epoch * 0.012);
    for (const sampleIndex of shuffled) {
      const sample = samples[sampleIndex];
      const logits = new Float64Array(C);
      for (let c = 0; c < C; c++) {
        let sum = bias[c];
        const row = weights[c];
        for (let k = 0; k < sample.indices.length; k++) {
          sum += row[sample.indices[k]] * sample.values[k];
        }
        logits[c] = sum;
      }
      let maxLogit = -Infinity;
      for (let c = 0; c < C; c++) maxLogit = Math.max(maxLogit, logits[c]);
      let sumExp = 0;
      const probs = new Float64Array(C);
      for (let c = 0; c < C; c++) {
        probs[c] = Math.exp(logits[c] - maxLogit);
        sumExp += probs[c];
      }
      for (let c = 0; c < C; c++) probs[c] /= sumExp;

      for (let c = 0; c < C; c++) {
        const target = (c === sample.label ? 1 - labelSmoothing : labelSmoothing / Math.max(C - 1, 1));
        const diff = probs[c] - target;
        bias[c] -= lr * diff;
        const row = weights[c];
        for (let k = 0; k < sample.indices.length; k++) {
          const featureIndex = sample.indices[k];
          row[featureIndex] -= lr * (diff * sample.values[k] + l2 * row[featureIndex]);
        }
      }
    }
  }

  for (let c = 0; c < C; c++) {
    for (let f = 0; f < F; f++) {
      weights[c][f] = Math.round(weights[c][f] * 10000) / 10000;
    }
    bias[c] = Math.round(bias[c] * 10000) / 10000;
  }

  return { weights, bias };
}

function predictVector(sample, classes, weights, bias) {
  const scores = new Array(classes.length).fill(0);
  let maxScore = -Infinity;
  for (let c = 0; c < classes.length; c++) {
    let sum = bias[c];
    const row = weights[c];
    for (let k = 0; k < sample.indices.length; k++) {
      sum += row[sample.indices[k]] * sample.values[k];
    }
    scores[c] = sum;
    if (sum > maxScore) maxScore = sum;
  }
  let sumExp = 0;
  const probs = scores.map((score) => {
    const value = Math.exp(score - maxScore);
    sumExp += value;
    return value;
  });
  for (let c = 0; c < probs.length; c++) probs[c] /= sumExp;
  const ranked = probs
    .map((probability, index) => ({ intent: classes[index], probability }))
    .sort((a, b) => b.probability - a.probability);
  return {
    intent: ranked[0].intent,
    confidence: ranked[0].probability,
    probabilities: probs,
    top: ranked.slice(0, 3)
  };
}

function evaluate(docs, classes, vocabInfo, weights, bias) {
  let correct = 0;
  const confusion = {};
  const perClass = {};
  for (const cls of classes) {
    confusion[cls] = Object.fromEntries(classes.map((other) => [other, 0]));
    perClass[cls] = { support: 0, tp: 0, fp: 0, fn: 0 };
  }
  for (const doc of docs) {
    const sample = vectorize(doc.tokens, vocabInfo.vocab, vocabInfo.idf);
    const pred = predictVector(sample, classes, weights, bias);
    confusion[doc.intent][pred.intent] += 1;
    perClass[doc.intent].support += 1;
    if (pred.intent === doc.intent) {
      correct += 1;
      perClass[doc.intent].tp += 1;
    } else {
      perClass[doc.intent].fn += 1;
      perClass[pred.intent].fp += 1;
    }
  }
  let macroPrecision = 0;
  let macroRecall = 0;
  let macroF1 = 0;
  let activeClasses = 0;
  for (const cls of classes) {
    const stats = perClass[cls];
    if (stats.support === 0) continue;
    activeClasses += 1;
    stats.precision = stats.tp + stats.fp > 0 ? stats.tp / (stats.tp + stats.fp) : 0;
    stats.recall = stats.tp / stats.support;
    stats.f1 = stats.precision + stats.recall > 0 ? (2 * stats.precision * stats.recall) / (stats.precision + stats.recall) : 0;
    macroPrecision += stats.precision;
    macroRecall += stats.recall;
    macroF1 += stats.f1;
  }
  const total = docs.length || 1;
  return {
    accuracy: correct / total,
    macroPrecision: macroPrecision / Math.max(activeClasses, 1),
    macroRecall: macroRecall / Math.max(activeClasses, 1),
    macroF1: macroF1 / Math.max(activeClasses, 1),
    perClass,
    confusion,
    support: docs.length
  };
}

function stratifiedSplit(examples, classes, seed = 7) {
  const rng = mulberry32(seed);
  const train = [];
  const evalSet = [];
  for (const cls of classes) {
    const group = shuffle(examples.filter((example) => example.intent === cls), rng);
    if (group.length === 0) continue;
    const evalCount = group.length >= 8 ? Math.max(2, Math.round(group.length * 0.18)) : Math.max(1, Math.round(group.length * 0.2));
    evalSet.push(...group.slice(0, evalCount));
    train.push(...group.slice(evalCount));
  }
  return { train: shuffle(train, rng), eval: shuffle(evalSet, rng) };
}

function prepareDocs(examples, allowedIntents) {
  const docs = [];
  const skipped = [];
  for (const example of examples) {
    if (!allowedIntents.has(example.intent)) {
      skipped.push(example);
      continue;
    }
    const tokens = tokenizeEmail({ subject: example.subject || '', body: example.body || example.text || '' });
    if (tokens.length === 0) {
      skipped.push(example);
      continue;
    }
    docs.push({ intent: example.intent, tokens, subject: example.subject || '', body: example.body || example.text || '' });
  }
  return { docs, skipped };
}

function trainModel({ trainingDataPath = config.paths.trainingData, modelPath = config.paths.model, seed = 42, epochs = 160 } = {}) {
  const data = loadTrainingData(trainingDataPath);
  const classes = Object.keys(data.intents);
  const allowedIntents = new Set(classes);
  const { docs, skipped } = prepareDocs(data.examples, allowedIntents);
  if (docs.length < classes.length) {
    throw new Error('Not enough training examples for the configured intents');
  }

  const split = stratifiedSplit(docs, classes, 7);
  const evalVocab = buildVocabulary(split.train);
  const evalModel = trainSoftmaxRegression(split.train, classes, evalVocab, { seed, epochs });
  const evalMetrics = evaluate(split.eval, classes, evalVocab, evalModel.weights, evalModel.bias);

  const fullVocab = buildVocabulary(docs);
  const fullModel = trainSoftmaxRegression(docs, classes, fullVocab, { seed, epochs });
  const trainMetrics = evaluate(docs, classes, fullVocab, fullModel.weights, fullModel.bias);

  const vocabObject = {};
  for (const [token, index] of fullVocab.vocab.entries()) vocabObject[token] = index;

  const artifact = {
    version: '1.0.0',
    algorithm: 'tfidf-softmax-regression',
    trainedAt: new Date().toISOString(),
    classes,
    vocab: vocabObject,
    idf: Array.from(fullVocab.idf, (value) => Math.round(value * 100000) / 100000),
    weights: fullModel.weights.map((row) => Array.from(row)),
    bias: Array.from(fullModel.bias),
    metrics: {
      heldOutAccuracy: evalMetrics.accuracy,
      heldOutMacroF1: evalMetrics.macroF1,
      heldOutMacroPrecision: evalMetrics.macroPrecision,
      heldOutMacroRecall: evalMetrics.macroRecall,
      heldOutSupport: evalMetrics.support,
      trainingAccuracy: trainMetrics.accuracy,
      perClass: evalMetrics.perClass,
      confusion: evalMetrics.confusion
    },
    summary: {
      examples: docs.length,
      skippedExamples: skipped.length,
      intents: classes.length,
      features: fullVocab.featureCount,
      split: { train: split.train.length, eval: split.eval.length }
    },
    intents: data.intents,
    company: data.company
  };

  fs.mkdirSync(path.dirname(modelPath), { recursive: true });
  fs.writeFileSync(modelPath, JSON.stringify(artifact));
  return artifact;
}

module.exports = {
  trainModel,
  loadTrainingData,
  buildVocabulary,
  vectorize,
  evaluate,
  stratifiedSplit,
  prepareDocs,
  trainSoftmaxRegression,
  predictVector,
  mulberry32
};
