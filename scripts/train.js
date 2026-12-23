#!/usr/bin/env node
const { trainModel } = require('../lib/trainer');

function main() {
  const started = Date.now();
  const model = trainModel();
  const elapsed = ((Date.now() - started) / 1000).toFixed(2);
  const m = model.metrics;
  console.log(`Trained ${model.algorithm} model on ${model.summary.examples} examples across ${model.summary.intents} intents.`);
  console.log(`Features: ${model.summary.features} (unigrams + bigrams, TF-IDF)`);
  console.log(`Held-out accuracy: ${(m.heldOutAccuracy * 100).toFixed(1)}% | Macro F1: ${(m.heldOutMacroF1 * 100).toFixed(1)}% | Support: ${m.heldOutSupport}`);
  console.log(`Training accuracy: ${(m.trainingAccuracy * 100).toFixed(1)}%`);
  console.log('Per-intent held-out performance:');
  for (const [intent, stats] of Object.entries(m.perClass)) {
    if (!stats.support) continue;
    console.log(`  - ${intent}: P=${(stats.precision * 100).toFixed(0)}% R=${(stats.recall * 100).toFixed(0)}% F1=${(stats.f1 * 100).toFixed(0)}% (n=${stats.support})`);
  }
  console.log(`Model saved in ${elapsed}s.`);
}

main();
