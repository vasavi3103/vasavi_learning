// Problem:  Majority Element Ii (TUF)
// Link:     https://takeuforward.org/practice/dsa/majority-element-ii
// Result:   Accepted
// Date:     1 Jan 2027, 11:30 PM (UTC+05:30)

class Solution {
   public:
    vector<int> majorityElementTwo(vector<int>& nums) {
        map<int, int> freq;
        vector<int> ans;
        int n = nums.size();
        for (int i = 0; i < n; i++) {
            freq[nums[i]]++;
        }
        for (auto it : freq) {
            if (it.second > n / 3) {
                ans.push_back(it.first);
            }
        }
        return ans;
    }
};