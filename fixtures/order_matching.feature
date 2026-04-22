Feature: Order Matching Engine

  Scenario: Limit order exact match
    Given the order book has a sell order of quantity 1 at price 100
    When a buy limit order of quantity 1 at price 100 is submitted
    Then exactly 1 trade should be executed
    And the order book should be empty

  Scenario: Market order consumes multiple price levels
    Given the order book has sell orders:
      | price | quantity |
      | 100   | 1        |
      | 101   | 1        |
    When a market buy order of quantity 2 is submitted
    Then 2 trades should be executed
    And the order book should be empty

  Scenario: Crossed book detection
    Given a bid and ask exist at the same price
    When the system checks for crossed book
    Then the book should be marked as crossed

  Scenario: Partial fill with remainder resting
    Given the order book has a sell order of quantity 1 at price 100
    When a buy limit order of quantity 3 at price 100 is submitted
    Then 1 trade should be executed
    And 2 units should remain on the bid side

  Scenario: Market order exceeding liquidity
    Given the order book has sell orders:
      | price | quantity |
      | 100   | 1        |
      | 101   | 1        |
    When a market buy order of quantity 5 is submitted
    Then only 2 trades should be executed
    And the order book should be empty

  Scenario: Limit order does not match if price too low
    Given the order book has a sell order at price 105
    When a buy limit order at price 100 is submitted
    Then no trades should occur
    And the order should rest on the book

  Scenario: Limit order does not match if price too high (sell side)
    Given the order book has a buy order at price 100
    When a sell limit order at price 105 is submitted
    Then no trades should occur
    And the order should rest on the book

  Scenario: Reject zero quantity order
    Given a user submits an order with quantity 0
    When the system processes the order
    Then the order should be rejected or ignored

  Scenario: Price-time priority
    Given two buy orders at the same price are submitted at different times
    When the order book is evaluated
    Then the earlier order should have priority