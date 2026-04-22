const fs = require('fs');
const csv = require('csv-parser');

let prevSeq = null;
let prevTime = null;
const seen = new Set();

fs.createReadStream('fixtures/tick_feed.csv')
  .pipe(csv())
  .on('data', (row) => {

    const seq = Number(row.sequence);
    const bid = Number(row.bid);
    const ask = Number(row.ask);
    const ts = new Date(row.timestamp).getTime();

    // Duplicate
    if (seen.has(seq)) console.log('Duplicate:', seq);
    seen.add(seq);

    // Gap
    if (prevSeq && seq !== prevSeq + 1)
      console.log('Gap:', prevSeq, '->', seq);

    // Timestamp order
    if (prevTime && ts < prevTime)
      console.log('Timestamp disorder:', seq);

    // Spread
    if (ask - bid <= 0)
      console.log('Invalid spread:', seq);

    prevSeq = seq;
    prevTime = ts;
  });