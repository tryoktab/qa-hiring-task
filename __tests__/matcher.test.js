const { Order, OrderBook } = require('../engine/matcher');

describe('Matcher Engine', () => {

  let book;

  beforeEach(() => {
    book = new OrderBook('BTC_USD');
  });

  test('limit exact match', () => {
    book.submitOrder(new Order('1', 'sell', 'limit', 1, 100));
    const trades = book.submitOrder(new Order('2', 'buy', 'limit', 1, 100));

    expect(trades.length).toBe(1); // FAIL (bug #2)
  });

  test('market order should consume multiple levels (BUG)', () => {
    book.submitOrder(new Order('1', 'sell', 'limit', 1, 100));
    book.submitOrder(new Order('2', 'sell', 'limit', 1, 101));

    const trades = book.submitOrder(new Order('3', 'buy', 'market', 2));

    expect(trades.length).toBe(2); // FAIL (bug #1)
  });

  test('checkCrossed should detect equal prices (BUG)', () => {
  const book = new OrderBook('BTC_USD');

  book.asks.push(new Order('1', 'sell', 'limit', 1, 100));
  book.bids.push(new Order('2', 'buy', 'limit', 1, 100));

  expect(book.checkCrossed()).toBe(true);
});

  test('partial fill with remainder resting on book', () => {
  book.submitOrder(new Order('1', 'sell', 'limit', 1, 100));

  const trades = book.submitOrder(new Order('2', 'buy', 'limit', 3, 100));

  expect(trades.length).toBe(1);
  expect(book.bids.length).toBe(1);
  expect(book.bids[0].remainingQty).toBe(2);
});
  test('market order exceeding liquidity only fills available orders', () => {
  book.submitOrder(new Order('1', 'sell', 'limit', 1, 100));
  book.submitOrder(new Order('2', 'sell', 'limit', 1, 101));

  const trades = book.submitOrder(new Order('3', 'buy', 'market', 5));
  expect(trades.length).toBe(2); 
  expect(book.asks.length).toBe(0);
});
  test('should reject order with zero quantity', () => {
  const trades = book.submitOrder(new Order('1', 'buy', 'limit', 0, 100));

  expect(trades.length).toBe(0);
});
test('buy limit should not match if price too low', () => {
  book.submitOrder(new Order('1', 'sell', 'limit', 1, 105));

  const trades = book.submitOrder(new Order('2', 'buy', 'limit', 1, 100));

  expect(trades.length).toBe(0);
  expect(book.bids.length).toBe(1);
});
test('sell limit should not match if price too high', () => {
  book.submitOrder(new Order('1', 'buy', 'limit', 1, 100));

  const trades = book.submitOrder(new Order('2', 'sell', 'limit', 1, 105));

  expect(trades.length).toBe(0);
  expect(book.asks.length).toBe(1);
});
test('should throw error for invalid order type', () => {
  const book = new OrderBook('BTC_USD');

  expect(() => {
    // not instance of Order
    book.submitOrder({});
  }).toThrow('order must be an Order instance');
});
});