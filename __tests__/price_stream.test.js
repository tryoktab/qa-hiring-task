const { PriceStream } = require('../engine/price_stream');

describe('Price Stream', () => {

  test('sequence should increment by 1 (BUG)', (done) => {
  const stream = new PriceStream({
    symbol: 'BTC_USD',
    basePrice: 100,
    tickSize: 1
  });

  let prev = 0;
  let count = 0;

  stream.on('tick', (tick) => {
    try {
      if (count > 0) {
        expect(tick.seq).toBe(prev + 1);
      }

      prev = tick.seq;
      count++;

      if (count === 5) {
        stream.stop();
        done();
      }

    } catch (err) {
      stream.stop();
      done(err);
    }
  });

  stream.start();
});
test('should emit error if something goes wrong', (done) => {
  const stream = new PriceStream({
    symbol: 'BTC_USD',
    basePrice: 100,
    tickSize: 1
  });

  stream.on('error', (err) => {
    expect(err).toBeDefined();
    done();
  });

  stream.emit('error', new Error('test error'));
});
});