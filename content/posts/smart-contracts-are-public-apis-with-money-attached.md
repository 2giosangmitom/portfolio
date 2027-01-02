---
title: Smart contracts are public APIs with money attached
description: Checks-effects-interactions, the reentrancy bug it prevents, and why immutability changes how you design everything else.
date: 2026-10-07
tags:
  - blockchain
  - solidity
  - security
---

A REST API lets you hide things. You can rate limit, authenticate, version quietly, and fix a bug at 3 a.m. without telling anyone. A smart contract lets you hide almost nothing. The code is public, the inputs are public, and anyone can call your functions in any order, at any time, with expectations you did not anticipate. Structs and storage are readable by anyone who cares to look.

That changes the job. You are writing an API where every caller is anonymous, every mistake is permanent, and the payload is usually money. I learned this the way most people do, by writing a small escrow contract and then trying very hard to break it myself.

## The transfer that called me back

The contract tracks deposits per address and lets anyone withdraw what they put in.

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract Vault {
    mapping(address => uint256) public balances;

    function deposit() external payable {
        require(msg.value > 0, "Vault: zero deposit");
        balances[msg.sender] += msg.value;
        emit Deposited(msg.sender, msg.value);
    }

    function withdraw() external {
        uint256 amount = balances[msg.sender];
        require(amount > 0, "Vault: nothing to withdraw");
        (bool ok, ) = msg.sender.call{value: amount}("");
        require(ok, "Vault: transfer failed");
        balances[msg.sender] = 0; // cleared after the call
    }

    event Deposited(address indexed sender, uint256 amount);
}
```

It looks innocent enough. Check the balance, send the ether, update the ledger. The bug is in that order. When the ether lands, a contract account gets control back through its `receive` or `fallback` function, _before_ the line that zeroes the balance runs. A malicious receiver calls `withdraw()` again inside that callback, the balance still shows the full amount, and the contract pays out a second time. A third call pays a third time. The contract drains one reentrant call at a time, legally, in a single transaction, until its balance hits zero or the attacker runs out of gas.

Here is the attacker, in full. It is short enough to fit on a napkin, which is exactly the problem:

```solidity
contract Attacker {
    Vault public vault;

    constructor(address _vault) {
        vault = Vault(_vault);
    }

    function attack() external payable {
        vault.deposit{value: msg.value}();
        vault.withdraw();
    }

    receive() external payable {
        if (address(vault).balance > 0) {
            vault.withdraw(); // re-enter before the balance is cleared
        }
    }
}
```

Nothing about this requires cleverness. The fallback does the only thing a fallback can do: call back. Every contract that sends ether before updating its own state is offering this callback on a plate. The infamous version of this bug emptied the DAO in 2016, and the pattern still shows up in audits today because the vulnerable ordering _reads_ naturally. Checks, interaction, bookkeeping feels like the order a human would narrate the operation. The EVM does not care about narration.

## Checks, effects, interactions

The fix is a ordering rule people call checks-effects-interactions. Do your checks, apply your state changes, then interact with the outside world last.

```solidity
function withdraw() external {
    uint256 amount = balances[msg.sender];
    require(amount > 0, "Vault: nothing to withdraw");
    balances[msg.sender] = 0; // effect first
    emit Withdrawn(msg.sender, amount);
    (bool ok, ) = msg.sender.call{value: amount}("");
    require(ok, "Vault: transfer failed");
}
```

Now the reentrant call finds a zero balance and reverts. The state change is already committed before any external code runs, so there is nothing left to steal. I now write that ordering into every function before I write anything else, the same way I would check authentication before a handler body in a web service. It stops being a rule you remember and becomes the shape of the code.

Two supporting habits matter as much as the ordering. First, after a low-level `call`, check the returned boolean — `transfer` and `send` look friendlier but carry a 2300 gas stipend that breaks contract wallets receiving funds, which is its own class of bug. Second, know when a reentrancy guard (`nonReentrant` from OpenZeppelin) is the right belt on top of the braces: for functions that genuinely need cross-contract calls mid-operation, like some DeFi compositions, ordering alone does not cover you, and a mutex around the non-view functions is cheap insurance.

## Designing for callers you cannot see

A few habits fall out of treating a contract as a public API.

Your errors are messages to strangers. `require(ok, "Vault: transfer failed")` costs gas to store and genuinely helps whoever is debugging at midnight. Keep them short, prefix them consistently, and never revert with an empty string out of laziness.

Your events are your access logs. Indexed event fields are how indexers and users reconstruct what happened, and since you cannot patch the contract later, a missing event is a permanent blind spot. Emit early, emit generously, and index the fields people will actually query (the `indexed sender` above is what makes a subgraph filter by depositor possible at all).

Every public function will be called fuzzily. Someone will call it with the contract itself as sender, in the middle of another contract's execution, at the worst possible block. If a call sequence only makes sense in your head, it does not make sense. I test this way on purpose now, with Foundry: a malicious receiver contract whose whole job is to reenter, a fuzz test that throws random callers and amounts at `deposit`/`withdraw`, and invariant tests asserting the one property that matters — the sum of balances never exceeds the contract's ether balance.

```solidity
function testAttackerCannotReenter() public {
    vm.deal(address(attacker), 1 ether);
    vm.expectRevert();
    attacker.attack{value: 1 ether}();
    assertEq(address(vault).balance, 0); // nothing extra was taken
}
```

That test has caught two real bugs so far, both ordering mistakes I would have sworn were impossible while writing the code. Writing the attacker first, before the fix, is the habit that generalizes: the fastest way to understand checks-effects-interactions is to watch it fail without the ordering.

Access control deserves its own paragraph because it is where public APIs get embarrassing. The moment a contract has an owner-only function — pause, sweep, upgrade — that function is the most attacked surface you own. The defaults I reach for now: `Ownable2Step` instead of the single-step version, so a typo'd ownership transfer does not brick the contract; a timelock in front of anything that can move money out; and no `selfdestruct` lying around waiting for a creative caller. None of this is exotic. It is the contract equivalent of not shipping an unauthenticated admin endpoint.

Storage is the last place where web habits mislead. Every storage slot costs gas to write and refunds a little on clear, which makes struct packing a real optimization in hot paths — two values that fit in one 32-byte slot should share it — and makes public state variables an explicit decision, since they generate getter functions anyone can call. None of this shows up in a TypeScript service. All of it shows up on a gas bill.

## Immutability is the real constraint

The part people underestimate is not security. It is that deployment is forever. There is no redeploy with a fix and a migration window. Proxy upgrade patterns exist, and they trade the permanence away for a trusted admin key, which is its own argument with your users: either the contract is immutable and a bug is forever, or it is upgradeable and someone holds a key that could rewrite the rules overnight. There is no third option, only a choice about which failure mode you can defend.

So I write contracts the way I wish I wrote everything: small surface, no cleverness in the hot path, state transitions boring enough to explain from memory. If a function needs a paragraph to explain why it is safe, it is probably not.

The escrow contract ended up at about a hundred lines. The test file is three times that. On this stack, that ratio is not overhead. It is the product.
