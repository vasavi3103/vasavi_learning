// Problem:  Two Sum (LeetCode)
// Link:     https://leetcode.com/problems/two-sum/
// Result:   Accepted
// Date:     31 Dec 2026, 2:53 PM (UTC+05:30)

class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        for (int i = 0; i < nums.size(); i++) {
            for (int j = i + 1; j < nums.size(); j++) {
                if (nums[i] + nums[j] == target) {
                    return {i, j};
                }
            }
        }

        return {-1, -1};
    }
};