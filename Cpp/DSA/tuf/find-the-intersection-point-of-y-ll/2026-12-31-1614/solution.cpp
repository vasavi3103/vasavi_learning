// Problem:  Find The Intersection Point Of Y Ll (TUF)
// Link:     https://takeuforward.org/practice/dsa/find-the-intersection-point-of-y-ll
// Result:   Time limit
// Date:     31 Dec 2026, 4:14 PM (UTC+05:30)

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
    ListNode *getIntersectionNode(ListNode *headA, ListNode *headB) {
        ListNode *tempA = headA;
        
        while (tempA != NULL) {
            ListNode *tempB = headB;
            while (tempB != NULL) {
                if (tempA == tempB) {
                    return tempA;
                }
                tempB = tempB->next;
            }
            tempA = tempA->next;
        }
        return nullptr;
    }
};