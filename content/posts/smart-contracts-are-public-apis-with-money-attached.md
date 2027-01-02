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

The attacker fits in a few lines:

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

The fallback only needs to call back. Any contract that sends ether before updating its state allows that callback. This bug drained The DAO in 2016, and auditors still find it because the vulnerable order—check, interact, update—sounds natural. The EVM doesn't care how we tell the story.

## Checks, effects, interactions

The fix is an ordering rule called checks-effects-interactions: check first, update state next, and call external code last.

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

Two other habits help. Check the boolean returned by a low-level `call`; `transfer` and `send` impose a 2300 gas stipend, which can break contract wallets receiving funds. A reentrancy guard (`nonReentrant` from OpenZeppelin) can help when a function needs to call another contract mid-operation. In those cases, ordering alone may not be enough.

## Designing for callers you cannot see

Treat errors as messages to the people debugging your contract. `require(ok, "Vault: transfer failed")` costs gas, but helps explain a failure. Keep messages short, prefix them consistently, and don't revert with an empty string.

Events act as access logs. Indexers and users rely on them to reconstruct what happened. You cannot add a missing event after deployment, so emit the events callers need and index fields they will query; the `indexed sender` above lets a subgraph filter by depositor.

Assume callers will invoke public functions in unexpected sequences: with the contract itself as sender, during another contract's execution, or at an awkward point in a block. I test those cases with Foundry: a receiver that reenters, fuzz tests with random callers and amounts for `deposit` and `withdraw`, and an invariant that balances never exceed the contract's ether balance.

```solidity
function testAttackerCannotReenter() public {
    vm.deal(address(attacker), 1 ether);
    vm.expectRevert();
    attacker.attack{value: 1 ether}();
    assertEq(address(vault).balance, 0); // nothing extra was taken
}
```

That test has caught two real bugs so far, both ordering mistakes I would have sworn were impossible while writing the code. Writing the attacker first, before the fix, is the habit that generalizes: the fastest way to understand checks-effects-interactions is to watch it fail without the ordering.

Owner-only functions such as pause, sweep, and upgrade attract attackers. I use `Ownable2Step` so a typo in an ownership transfer won't brick the contract, put a timelock in front of anything that can move money, and avoid leaving `selfdestruct` available. These are the contract equivalent of protecting an admin endpoint.

Storage costs gas to write and refunds a little when cleared. In hot paths, pack values that fit in one 32-byte slot. Remember that public state variables generate getter functions anyone can call. These costs don't come up in a TypeScript service; they show up on the gas bill.

## Immutability is the real constraint

The bigger constraint is permanence: deployment is forever. There is no redeploy with a fix and a migration window. Proxy upgrade patterns exist, and they trade the permanence away for a trusted admin key, which is its own argument with your users: either the contract is immutable and a bug is forever, or it is upgradeable and someone holds a key that could rewrite the rules overnight. There is no third option, only a choice about which failure mode you can defend.

I keep contracts small, avoid cleverness in hot paths, and make state transitions easy to explain. If I need a paragraph to explain why a function is safe, I simplify it.

The escrow contract is about a hundred lines. The test file is three times longer.
