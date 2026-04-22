# Bug Report – CLOB Matching Engine

---

## Bug 1: Market order does not consume multiple price levels

- **File**: engine/matcher.js  
- **Location**: _matchMarket()  
- **Severity**: 🔴 Critical  

### Steps to Reproduce:
1. Submit sell order: qty=1 @100  
2. Submit sell order: qty=1 @101  
3. Submit buy market order: qty=2  

### Observed Behaviour:
Only 1 trade is executed.

### Expected Behaviour:
Market order should match across multiple price levels until:
- quantity is fully filled, OR
- book is empty

### Impact:
- Incorrect execution logic  
- Liquidity not fully consumed  
- Financial inconsistency  

---

## Bug 2: Sequence number in price stream is inconsistent

- **File**: engine/price_stream.js  
- **Severity**: 🔴 Critical  

### Steps to Reproduce:
1. Start price stream  
2. Observe emitted ticks  

### Observed Behaviour:
Sequence numbers may skip or not increment correctly.

### Expected Behaviour:
Sequence should increment strictly by +1 for each tick.

### Impact:
- Data integrity issues  
- Downstream consumers may reject feed  

---

## Bug 3: Crossed book detection requires manual insertion

- **File**: engine/matcher.js  
- **Function**: checkCrossed()  
- **Severity**: 🟠 High  

### Steps to Reproduce:
1. Insert bid and ask at same price through matching flow  
2. Observe result  

### Observed Behaviour:
Orders are immediately matched, so crossed state cannot be observed naturally.

### Expected Behaviour:
System should allow detection or simulation of crossed/locked book states.

### Impact:
- Hard to validate market state  
- Reduced observability for QA/testing  

---

## Bug 4: No validation for zero quantity orders

- **File**: engine/matcher.js  
- **Function**: submitOrder()  
- **Severity**: 🟠 High  

### Steps to Reproduce:
1. Submit order with quantity = 0  

### Observed Behaviour:
Order is accepted and processed.

### Expected Behaviour:
System should reject invalid orders (qty <= 0).

### Impact:
- Invalid state in order book  
- Potential downstream issues  

---

## Bug 5: No explicit validation for invalid order input

- **File**: engine/matcher.js  
- **Function**: submitOrder()  
- **Severity**: 🟡 Medium  

### Observed Behaviour:
Only checks instance type, but no validation for:
- side
- type
- price

### Expected Behaviour:
Input validation should be strict.

### Impact:
- Potential runtime errors  
- Unexpected behavior  

---

## Bug 6: Snapshot field naming inconsistency

- **File**: engine/matcher.js  
- **Function**: snapshot()  
- **Severity**: 🟡 Medium  

### Observed Behaviour:
Uses `qty` instead of `remainingQty`.

### Expected Behaviour:
Consistent naming across system.

### Impact:
- Confusion for API consumers  
- Data inconsistency  

---

## Bug 7: Price stream error handling not naturally testable

- **File**: engine/price_stream.js  
- **Severity**: 🟡 Medium  

### Observed Behaviour:
Error path must be manually triggered.

### Expected Behaviour:
Error scenarios should be reproducible through logic.

### Impact:
- Reduced testability  
- Lower confidence in robustness  

---