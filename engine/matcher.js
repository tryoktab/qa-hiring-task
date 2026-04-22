"use strict";

/**
 * Central Limit Order Book (CLOB) Matching Engine
 *
 * Supports:
 *  - Limit orders (buy / sell)
 *  - Market orders (buy / sell)
 *  - Partial fills
 *  - Crossed-book detection
 *
 * Price–time priority: best price first, then earliest timestamp.
 */

class Order {
  /**
   * @param {string}  id       – unique identifier
   * @param {string}  side     – "buy" or "sell"
   * @param {string}  type     – "limit" or "market"
   * @param {number}  quantity – order size (positive integer)
   * @param {number|null} price – limit price; null for market orders
   */
  constructor(id, side, type, quantity, price = null) {
    this.id = id;
    this.side = side;
    this.type = type;
    this.quantity = quantity;
    this.remainingQty = quantity;
    this.price = price;
    this.timestamp = Date.now();
    this.fills = [];
  }
}

class OrderBook {
  constructor(instrument) {
    this.instrument = instrument;
    /** @type {Order[]} sorted best (highest) bid first */
    this.bids = [];
    /** @type {Order[]} sorted best (lowest) ask first */
    this.asks = [];
    this.trades = [];
  }

  // ── public API ──────────────────────────────────────────────

  /**
   * Submit a new order to the book.
   * Returns an array of trades that resulted from matching.
   */
  submitOrder(order) {
    if (!(order instanceof Order)) {
      throw new TypeError("order must be an Order instance");
    }

    const trades =
      order.type === "market"
        ? this._matchMarket(order)
        : this._matchLimit(order);

    // If any quantity remains, rest on the book (limit only)
    if (order.remainingQty > 0 && order.type === "limit") {
      this._insertResting(order);
    }

    this.trades.push(...trades);
    return trades;
  }

  /**
   * Returns true when the best bid >= best ask (crossed / locked book).
   */
  checkCrossed() {
    if (this.bids.length === 0 || this.asks.length === 0) {
      return false;
    }

    const bestBid = this.bids[0].price;
    const bestAsk = this.asks[0].price;

    return bestBid >= bestAsk;
}

  /**
   * Snapshot of current book depth.
   */
  snapshot() {
    return {
      instrument: this.instrument,
      bids: this.bids.map((o) => ({
        id: o.id,
        price: o.price,
        qty: o.remainingQty,
      })),
      asks: this.asks.map((o) => ({
        id: o.id,
        price: o.price,
        qty: o.remainingQty,
      })),
    };
  }

  // ── matching logic ──────────────────────────────────────────

  /**
   * Match a market order against resting liquidity.
   */
  _matchMarket(order) {
    const trades = [];
    const contra = order.side === "buy" ? this.asks : this.bids;

    let i = 0;
    while (i < contra.length && order.remainingQty > 0) {
      const resting = contra[i];
      const fillQty = Math.min(order.remainingQty, resting.remainingQty);
      const fillPrice = resting.price;

      trades.push(this._createTrade(order, resting, fillQty, fillPrice));

      order.remainingQty -= fillQty;
      resting.remainingQty -= fillQty;

      if (resting.remainingQty === 0) {
        contra.splice(i, 1); // remove fully filled resting order
      } else {
        i++;
      }

      //break;
    }

    return trades;
  }

  /**
   * Match a limit order against resting liquidity, then rest remainder.
   */
  _matchLimit(order) {
    const trades = [];
    const contra = order.side === "buy" ? this.asks : this.bids;

    let i = 0;
    while (i < contra.length && order.remainingQty > 0) {
      const resting = contra[i];

      // Check price compatibility
      if (order.side === "buy") {
        if (resting.price <= order.price) {
          // match
        } else {
          break;
        }
      } else {
        // sell: resting bid must be >= order price
        if (resting.price >= order.price) {
          // match
        } else {
          break;
        }
      }

      const fillQty = Math.min(order.remainingQty, resting.remainingQty);
      const fillPrice = resting.price;

      trades.push(this._createTrade(order, resting, fillQty, fillPrice));

      order.remainingQty -= fillQty;
      resting.remainingQty -= fillQty;

      if (resting.remainingQty === 0) {
        contra.splice(i, 1);
      } else {
        i++;
      }
    }

    return trades;
  }

  // ── helpers ─────────────────────────────────────────────────

  _createTrade(aggressor, resting, qty, price) {
    const trade = {
      tradeId: `T-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      aggressorId: aggressor.id,
      restingId: resting.id,
      side: aggressor.side,
      price,
      quantity: qty,
      timestamp: Date.now(),
    };

    aggressor.fills.push(trade);
    resting.fills.push(trade);
    return trade;
  }

  _insertResting(order) {
    const book = order.side === "buy" ? this.bids : this.asks;

    // Find correct position (price–time priority)
    let idx = 0;
    if (order.side === "buy") {
      // Descending by price
      while (idx < book.length && book[idx].price > order.price) idx++;
    } else {
      // Ascending by price
      while (idx < book.length && book[idx].price < order.price) idx++;
    }
    book.splice(idx, 0, order);
  }
}

module.exports = { Order, OrderBook };
