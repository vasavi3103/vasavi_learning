// Problem:  Reverse A Ll (TUF)
// Link:     https://takeuforward.org/practice/dsa/reverse-a-ll
// Result:   Accepted
// Date:     31 Dec 2026, 6:28 PM (UTC+05:30)

class Solution {
   public:
    ListNode* reverseList(ListNode* head) {
        ListNode* prev = nullptr;
        ListNode* curr = head;

        while (curr != nullptr) {
            ListNode* nextNode = curr->next;  // 1. Save the rest of the list
            curr->next = prev;                // 2. Flip the current arrow backward
            prev = curr;                      // 3. Move prev one step forward
            curr = nextNode;                  // 4. Move curr one step forward
        }

        return prev;  // New head of the reversed list
    }
};