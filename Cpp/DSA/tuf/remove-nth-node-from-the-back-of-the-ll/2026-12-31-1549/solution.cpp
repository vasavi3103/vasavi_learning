// Problem:  Remove Nth Node From The Back Of The Ll (TUF)
// Link:     https://takeuforward.org/practice/dsa/remove-nth-node-from-the-back-of-the-ll
// Result:   Accepted
// Date:     31 Dec 2026, 3:49 PM (UTC+05:30)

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
    ListNode* removeNthFromEnd(ListNode* head, int n) {
        int count = 0;
        ListNode* temp = head;
        while (temp != NULL) {
            temp = temp->next;
            count++;
        }
        ListNode* dummy = head;
        if (count == n) {
            ListNode* newhead = head->next;
            delete head;
            return newhead;
        }
        
        for (int i = 0; i < count - n - 1; i++) {
            dummy = dummy->next;
        }
        ListNode* dummy2 = dummy->next;
        dummy->next = dummy->next->next;
        delete dummy2;
        return head;
    }
};