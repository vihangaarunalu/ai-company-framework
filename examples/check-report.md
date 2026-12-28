**Not ready: the bill totals are wrong, both with and without a discount.** The existing test says `all tests passed`, but it only tries an empty bill.

"Finished" means what you wrote: the total of any bill is right, also with a discount. I checked `projects/bill/bill.js` and `test.js`, and changed nothing.

**Broken, worst first** (I reproduced 1 and 2 myself)

1. **The last item is never charged** (`bill.js:4`).
   - One item at 100 totals **0**.
   - Items of 100 and 50 total **100** instead of 150. In the reverse order they total **50**.
2. **The discount comes off as an amount, not a percentage** (`bill.js:5`).
   - 10% off 200 gives **190** instead of 180 (tried with a free last item, so fault 1 doesn't interfere).
   - With both faults together, 10% off one item at 100 gives **-10** instead of 90.
3. **The test would not catch either fault.**

The tester also ran 10,000 random non-empty bills with whole-number prices, and reports that all were wrong, with and without a discount.

**What holds:** an empty bill with no discount totals 0, and the items you pass in are not altered.

**Not tested:** tax, tips, service charges, per-item discounts, very large amounts, fractional quantities, and any screen that uses this calculation (the folder has none).

**Rules nobody has set**
- **Rounding:** 15% off 33.33 is 28.3305. I suggest rounding once, on the final total, to your currency's smallest unit. Which currency do you use?
- **Bad input:** I suggest rejecting missing or non-numeric values, negative quantities, and discounts outside 0–100. If you use negative quantities for refunds, tell me.

**Shall I repair it?** I would fix faults 1 and 2, add a test for each, and have the check run again. If you also give me the currency and confirm the input rules, I'll include them. Without a rounding rule, totals with fractions can't be called finished.
