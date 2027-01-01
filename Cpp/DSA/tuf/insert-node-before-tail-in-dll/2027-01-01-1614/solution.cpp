// Problem:  Insert Node Before Tail In Dll (TUF)
// Link:     https://takeuforward.org/practice/dsa/insert-node-before-tail-in-dll
// Result:   Accepted
// Date:     1 Jan 2027, 4:14 PM (UTC+05:30)

/**
class ListNode
{
- Definition for doubly-linked list.
-  public:
-      int data;
-      ListNode *prev;
-      ListNode *next;
-      ListNode() : data(0), prev(nullptr), next(nullptr) {}
-      ListNode(int x) : data(x), prev(nullptr), next(nullptr) {}
-      ListNode(int x, ListNode *prev, ListNode *next) : data(x), prev(prev), next(next) {}
};
*/

class Solution {
public:
    ListNode* insertBeforeTail(ListNode* head, int X) {
        if (head == nullptr) {
            return nullptr;
        }

        ListNode* newNode = new ListNode(X);

        // Single-node list: head is also the tail, so insert before head
        if (head->next == nullptr) {
            newNode->next = head;
            head->prev = newNode;
            return newNode;
        }

        ListNode* tail = head;
        while (tail->next != nullptr) {
            tail = tail->next;
        }

        ListNode* prevNode = tail->prev;

        newNode->prev = prevNode;
        newNode->next = tail;
        prevNode->next = newNode;
        tail->prev = newNode;

        return head;
    }
};