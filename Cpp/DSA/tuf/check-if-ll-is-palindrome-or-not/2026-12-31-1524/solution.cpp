// Problem:  Check If Ll Is Palindrome Or Not (TUF)
// Link:     https://takeuforward.org/practice/dsa/check-if-ll-is-palindrome-or-not
// Result:   Accepted
// Date:     31 Dec 2026, 3:24 PM (UTC+05:30)

/*
Definition of singly linked list:
struct ListNode
{
    int val;
    ListNode *next;
    ListNode()
    {
        val = 0;
        next = NULL;
    }
    ListNode(int data1)
    {
        val = data1;
        next = NULL;
    }
    ListNode(int data1, ListNode *next1)
    {
        val = data1;
        next = next1;
    }
};
*/

class Solution {
   public:
    bool isPalindrome(ListNode* head) {
        vector<int> arr;
        ListNode* temp = head;
        while (temp != NULL) {
            arr.push_back(temp-> val);
            temp = temp->next;
        }
        int n = arr.size();
        for (int i = 0; i < n / 2; i++) {
            if (arr[i] != arr[n - i - 1]) {
                return false;
            }
        }
        return true;
    }
};