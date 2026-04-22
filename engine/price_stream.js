"use strict";

const { EventEmitter } = require("events");

/**
 * PriceStream – emits synthetic price ticks via a random-walk model.
 *
 * Events:
 *   "tick"  → { seq, symbol, timestamp, bid, ask, spread }
 *   "error" → Error
 *
 * Constructor options:
 *   symbol      – e.g. "BTC_USD"
 *   basePrice   – starting mid-price
 *   tickSize    – minimum price increment
 *   precision   – decimal places for rounding
 *   intervalMs  – milliseconds between ticks (default 100)
 */
class PriceStream extends EventEmitter {
  constructor({
    symbol,
    basePrice,
    tickSize,
    precision = 2,
    intervalMs = 100,
  }) {
    super();
    this.symbol = symbol;
    this.mid = basePrice;
    this.tickSize = tickSize;
    this.precision = precision;
    this.intervalMs = intervalMs;
    this.seq = 0;
    this._timer = null;
    this._tickCount = 0;
  }

  /** Start emitting ticks. */
  start() {
    if (this._timer) return;
    this._timer = setInterval(() => this._emit(), this.intervalMs);
  }

  /** Stop emitting ticks. */
  stop() {
    if (this._timer) {
      clearInterval(this._timer);
      this._timer = null;
    }
  }

  /** Generate and emit a single tick. */
  _emit() {
    try {
      this._tickCount++;

      // Random walk: move mid price by ±1 tick
      const direction = Math.random() < 0.5 ? -1 : 1;
      this.mid += direction * this.tickSize;
      this.mid = parseFloat(this.mid.toFixed(this.precision));

      // Half-spread is 1 tick
      const halfSpread = this.tickSize;

      const rawBid = this.mid - halfSpread;
      const rawAsk = this.mid + halfSpread;

      const bid = this._snapToTick(rawBid);
      let ask = this._snapToTick(rawAsk);
      // const ask = parseFloat(
      //   (Math.round(rawAsk / this.tickSize) * this.tickSize).toFixed(
      //     this.precision,
      //   ),
      // );
      const spread = parseFloat((ask - bid).toFixed(this.precision));

      if (ask <= bid) {
        ask = bid + this.tickSize;
      }

      this.seq += 1;

      this.emit("tick", {
        seq: this.seq,
        symbol: this.symbol,
        timestamp: Date.now(),
        bid,
        ask,
        spread,
      });
    } catch (err) {
      this.emit("error", err);
    }
  }

  /**
   * Snap a price to the nearest tick-size grid point.
   */
  _snapToTick(price) {
    const snapped = Math.ceil(price / this.tickSize) * this.tickSize;
    return parseFloat(snapped.toFixed(this.precision));
  }
}

module.exports = { PriceStream };
