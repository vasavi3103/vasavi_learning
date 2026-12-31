// Problem:  Find The Starting Point In Ll (TUF)
// Link:     https://takeuforward.org/practice/dsa/find-the-starting-point-in-ll
// Result:   Accepted
// Date:     31 Dec 2026, 2:56 PM (UTC+05:30)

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
    ListNode* findStartingPoint(ListNode* head) {
        ListNode* fast = head;
        ListNode* slow = head;
        while (fast != NULL && fast->next != NULL) {
            slow = slow->next;
            fast = fast->next->next;
            if (slow == fast) {
                slow = head;
                while (slow != fast) {
                    slow = slow -> next;
                    fast = fast -> next ;
                }return slow ;
            }
        }return nullptr;
    }
};