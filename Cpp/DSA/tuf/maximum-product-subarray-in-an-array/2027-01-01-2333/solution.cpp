// Problem:  Maximum Product Subarray In An Array (TUF)
// Link:     https://takeuforward.org/practice/dsa/maximum-product-subarray-in-an-array
// Result:   Accepted
// Date:     1 Jan 2027, 11:33 PM (UTC+05:30)

class Solution {
   public:
    int maxProduct(vector<int>& nums) {
        int maxi = nums[0];
        int mini = nums[0];
        int ans = nums[0];
        for (int i = 1; i < nums.size(); i++) {
            if (nums[i] < 0) {
                swap(maxi, mini);
            }
            maxi = max(nums[i], maxi * nums[i]);
            mini = min(nums[i], mini * nums[i]);
            ans = max(ans, maxi);
        }
        return ans;
    }
};