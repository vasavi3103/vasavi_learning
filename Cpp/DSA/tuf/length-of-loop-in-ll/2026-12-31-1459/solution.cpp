// Problem:  Length Of Loop In Ll (TUF)
// Link:     https://takeuforward.org/practice/dsa/length-of-loop-in-ll
// Result:   Accepted
// Date:     31 Dec 2026, 2:59 PM (UTC+05:30)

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
    int findLengthOfLoop(ListNode *head) {
        ListNode *slow = head;
        ListNode *fast = head;
        while (fast != nullptr && fast->next != nullptr) {
            slow = slow->next;
            fast = fast->next->next;
            if (slow == fast) {
                int count = 1;
                slow = slow->next;

                while (slow != fast) {
                    slow = slow->next;
                    count++;
                }

                return count;
            }
        }
        return 0;
    }
};