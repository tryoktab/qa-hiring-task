Feature: Order Matching

    Background:
        Given an empty order book for "BTC_USD"

    Scenario: Market buy order partially fills against multiple resting asks
        Given the following resting asks:
            | orderId | price  | quantity |
            | A001    | 100.00 | 200      |
            | A002    | 100.50 | 300      |
        When a market buy order "M001" for 350 units is submitted
        Then trade 1 should fill 200 units at 100.00 between "M001" and "A001"
        And trade 2 should fill 150 units at 100.50 between "M001" and "A002"
        And order "A002" should have 150 units remaining on the book
        And the market buy order "M001" should be fully filled

# ──────────────────────────────────────────────────────────────
# TODO: Candidate must add at least 5 more scenarios covering:
#   - Limit order exact match
#   - Crossed book detection
#   - Partial fill with remainder resting on the book
#   - Market order exhausting all liquidity
#   - Edge case of your choice
# ──────────────────────────────────────────────────────────────
