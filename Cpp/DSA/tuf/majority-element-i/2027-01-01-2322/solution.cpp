// Problem:  Majority Element I (TUF)
// Link:     https://takeuforward.org/practice/dsa/majority-element-i
// Result:   Accepted
// Date:     1 Jan 2027, 11:22 PM (UTC+05:30)

class Solution {
   public:
    int majorityElement(vector<int>& nums) {
        int maj = nums[0];
        int cnt = 0;
        for(int i :nums){
            if(maj == i){
                cnt++;
            }else{
                cnt--;
                if(cnt == 0){
                    maj = i;
                    cnt = 1;
                }
            }
        }return maj;
    }
};