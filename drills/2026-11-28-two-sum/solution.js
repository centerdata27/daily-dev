/**
 * Two Sum: return the indices of the two numbers in `nums` that add up to `target`.
 * Returns null if no pair exists.
 *
 * One pass with a Map: for each number, check whether its complement was already seen.
 * Time O(n), space O(n) — versus O(n^2) for the nested-loop version.
 */
export function twoSum(nums, target) {
  const seen = new Map(); // value -> index

  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    if (seen.has(complement)) return [seen.get(complement), i];
    seen.set(nums[i], i);
  }

  return null;
}
