const fs = require('fs');
const path = require('path');

test('tick_feed should detect duplicate sequence numbers', () => {
  const file = fs.readFileSync(path.join(__dirname, '../fixtures/tick_feed.csv'), 'utf-8');
  const lines = file.trim().split('\n').slice(1);

  const seqs = lines.map(l => parseInt(l.split(',')[0]));
  const unique = new Set(seqs);

  // Expect anomaly exists (based on fixture)
  expect(unique.size).toBeLessThan(seqs.length);
});