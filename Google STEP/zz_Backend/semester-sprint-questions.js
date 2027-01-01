// The semester's 100 questions, in the order the tracker suggests them.
// "solved" holds questions Vasavi finished in the winter sprint. They don't count towards the 100.
// To give her a Sunday revision set, add a line to "sundays" with ids from "solved" or "questions":
//   "2027-01-10": ["two-sum", "reverse-a-ll"]
window.semesterPlan = {
  "weeks": [
    {
      "title": "Complexity, sorting and STL",
      "month": "Jan",
      "note": "Start on January 9. Use a first session to go over time and auxiliary space, then apply both when you practise.",
      "days": [
        "2027-01-09",
        "2027-01-10",
        "2027-01-11",
        "2027-01-12",
        "2027-01-13",
        "2027-01-14",
        "2027-01-15",
        "2027-01-16",
        "2027-01-17"
      ],
      "protected": false,
      "minutes": [
        75,
        60,
        75,
        0,
        75,
        0,
        0,
        120,
        120
      ],
      "target": 10
    },
    {
      "title": "Linked lists and arrays",
      "month": "Jan",
      "note": "Trace what changes at the head, middle and tail. Explain time and space after each solution.",
      "days": [
        "2027-01-18",
        "2027-01-19",
        "2027-01-20",
        "2027-01-21",
        "2027-01-22",
        "2027-01-23",
        "2027-01-24"
      ],
      "protected": false,
      "minutes": [
        75,
        0,
        75,
        0,
        0,
        120,
        120
      ],
      "target": 9
    },
    {
      "title": "Hashing and prefix sums",
      "month": "Jan",
      "note": "Choose a container and explain why its operations fit the problem.",
      "days": [
        "2027-01-25",
        "2027-01-26",
        "2027-01-27",
        "2027-01-28",
        "2027-01-29",
        "2027-01-30",
        "2027-01-31"
      ],
      "protected": false,
      "minutes": [
        75,
        0,
        75,
        0,
        0,
        120,
        120
      ],
      "target": 7
    },
    {
      "title": "Stacks",
      "month": "Feb",
      "note": "Try one implementation by hand before writing the C++.",
      "days": [
        "2027-02-01",
        "2027-02-02",
        "2027-02-03",
        "2027-02-04",
        "2027-02-05",
        "2027-02-06",
        "2027-02-07"
      ],
      "protected": false,
      "minutes": [
        75,
        0,
        75,
        0,
        0,
        120,
        120
      ],
      "target": 8
    },
    {
      "title": "Queues and deque",
      "month": "Feb",
      "note": "Check both full and empty states, and trace the first index that wraps.",
      "days": [
        "2027-02-08",
        "2027-02-09",
        "2027-02-10",
        "2027-02-11",
        "2027-02-12",
        "2027-02-13",
        "2027-02-14"
      ],
      "protected": false,
      "minutes": [
        75,
        0,
        75,
        0,
        0,
        120,
        120
      ],
      "target": 7
    },
    {
      "title": "Binary search",
      "month": "Feb",
      "note": "Test boundary positions. Work out what the search keeps true between steps.",
      "days": [
        "2027-02-15",
        "2027-02-16",
        "2027-02-17",
        "2027-02-18",
        "2027-02-19",
        "2027-02-20",
        "2027-02-21"
      ],
      "protected": false,
      "minutes": [
        75,
        0,
        75,
        0,
        0,
        120,
        120
      ],
      "target": 8
    },
    {
      "title": "Midsem preparation",
      "month": "Feb",
      "note": "No new DSA scheduled. Use this block for college.",
      "days": [
        "2027-02-22",
        "2027-02-23",
        "2027-02-24",
        "2027-02-25",
        "2027-02-26",
        "2027-02-27",
        "2027-02-28"
      ],
      "protected": true,
      "minutes": [
        0,
        0,
        0,
        0,
        0,
        0,
        0
      ],
      "target": 0
    },
    {
      "title": "Midsem exams",
      "month": "Mar",
      "note": "No new DSA scheduled. Resume with the next useful session.",
      "days": [
        "2027-03-01",
        "2027-03-02",
        "2027-03-03",
        "2027-03-04",
        "2027-03-05",
        "2027-03-06",
        "2027-03-07"
      ],
      "protected": true,
      "minutes": [
        0,
        0,
        0,
        0,
        0,
        0,
        0
      ],
      "target": 0
    },
    {
      "title": "Restart with sliding windows",
      "month": "Mar",
      "note": "Start with shorter work after classes resume. Move questions out if the week is crowded.",
      "days": [
        "2027-03-08",
        "2027-03-09",
        "2027-03-10",
        "2027-03-11",
        "2027-03-12",
        "2027-03-13",
        "2027-03-14"
      ],
      "protected": false,
      "minutes": [
        0,
        0,
        0,
        60,
        0,
        105,
        105
      ],
      "target": 4
    },
    {
      "title": "Windows and greedy",
      "month": "Mar",
      "note": "Compare the brute-force version with a version that reuses work.",
      "days": [
        "2027-03-15",
        "2027-03-16",
        "2027-03-17",
        "2027-03-18",
        "2027-03-19",
        "2027-03-20",
        "2027-03-21"
      ],
      "protected": false,
      "minutes": [
        75,
        0,
        75,
        0,
        0,
        120,
        120
      ],
      "target": 6
    },
    {
      "title": "Intervals and greedy",
      "month": "Mar",
      "note": "Explain why the choice you make now leaves a valid path to the answer.",
      "days": [
        "2027-03-22",
        "2027-03-23",
        "2027-03-24",
        "2027-03-25",
        "2027-03-26",
        "2027-03-27",
        "2027-03-28"
      ],
      "protected": false,
      "minutes": [
        75,
        0,
        75,
        0,
        0,
        120,
        120
      ],
      "target": 7
    },
    {
      "title": "Binary search on answers and matrices",
      "month": "Mar",
      "note": "Work out what the search keeps true between steps.",
      "days": [
        "2027-03-29",
        "2027-03-30",
        "2027-03-31",
        "2027-04-01",
        "2027-04-02",
        "2027-04-03",
        "2027-04-04"
      ],
      "protected": false,
      "minutes": [
        75,
        0,
        75,
        0,
        0,
        120,
        120
      ],
      "target": 5
    },
    {
      "title": "Stretch problems",
      "month": "Apr",
      "note": "Four longer problems. One a session is enough.",
      "days": [
        "2027-04-05",
        "2027-04-06",
        "2027-04-07",
        "2027-04-08",
        "2027-04-09",
        "2027-04-10",
        "2027-04-11"
      ],
      "protected": false,
      "minutes": [
        75,
        0,
        75,
        0,
        0,
        120,
        120
      ],
      "target": 4
    },
    {
      "title": "Recursion",
      "month": "Apr",
      "note": "Trace one call and its return on paper before coding. Merge sort is here because it uses recursion.",
      "days": [
        "2027-04-12",
        "2027-04-13",
        "2027-04-14",
        "2027-04-15",
        "2027-04-16",
        "2027-04-17",
        "2027-04-18"
      ],
      "protected": false,
      "minutes": [
        75,
        0,
        75,
        0,
        0,
        120,
        120
      ],
      "target": 8
    },
    {
      "title": "Trees begin",
      "month": "Apr",
      "note": "Finish recursion, then start trees. Draw the tree and follow the calls.",
      "days": [
        "2027-04-19",
        "2027-04-20",
        "2027-04-21",
        "2027-04-22",
        "2027-04-23",
        "2027-04-24",
        "2027-04-25"
      ],
      "protected": false,
      "minutes": [
        75,
        0,
        75,
        0,
        0,
        120,
        120
      ],
      "target": 8
    },
    {
      "title": "Trees and BSTs",
      "month": "Apr",
      "note": "These are the first questions to defer if endsem prep needs the time.",
      "days": [
        "2027-04-26",
        "2027-04-27",
        "2027-04-28",
        "2027-04-29",
        "2027-04-30"
      ],
      "protected": false,
      "minutes": [
        75,
        90,
        75,
        90,
        45
      ],
      "target": 9
    }
  ],
  "sundays": {},
  "solved": [
    {
      "id": "cf1",
      "title": "Way Too Long Words",
      "url": "https://codeforces.com/problemset/problem/71/A",
      "platform": "CF",
      "topic": "Codeforces · 800",
      "est": "10–20",
      "minutes": 15
    },
    {
      "id": "cf2",
      "title": "Queue at the School",
      "url": "https://codeforces.com/problemset/problem/266/B",
      "platform": "CF",
      "topic": "Codeforces · 800",
      "est": "20–30",
      "minutes": 25
    },
    {
      "id": "two-sum",
      "title": "Two Sum",
      "url": "https://leetcode.com/problems/two-sum/",
      "platform": "LC",
      "topic": "Arrays and matrices",
      "est": "25–35",
      "minutes": 30
    },
    {
      "id": "valid-anagram",
      "title": "Valid Anagram",
      "url": "https://takeuforward.org/practice/dsa/valid-anagram?category=basic-strings&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Strings",
      "est": "15–25",
      "minutes": 20
    },
    {
      "id": "remove-nth-node-from-the-back-of-the-ll",
      "title": "Remove Nth node from the back of the LL",
      "url": "https://leetcode.com/problems/remove-nth-node-from-end-of-list/",
      "platform": "LC",
      "topic": "Linked lists",
      "est": "25–40",
      "minutes": 32
    },
    {
      "id": "delete-kth-element-of-dll",
      "title": "Delete Kth Element of Doubly Linked List",
      "url": "https://takeuforward.org/practice/dsa/delete-kth-element-of-dll?category=fundamentals-doubly-ll&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Linked lists",
      "est": "15–25",
      "minutes": 20
    },
    {
      "id": "insert-node-before-kth-node-in-dll",
      "title": "Insert node before (kth node) in Doubly Linked List",
      "url": "https://takeuforward.org/practice/dsa/insert-node-before-kth-node-in-dll?category=fundamentals-doubly-ll&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Linked lists",
      "est": "20–30",
      "minutes": 25
    },
    {
      "id": "reverse-a-ll",
      "title": "Reverse a LL",
      "url": "https://takeuforward.org/practice/dsa/reverse-a-ll?category=logic-building&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Linked lists",
      "est": "25–45",
      "minutes": 35
    },
    {
      "id": "reverse-a-doubly-linked-list",
      "title": "Reverse a Doubly Linked List",
      "url": "https://takeuforward.org/practice/dsa/reverse-a-doubly-linked-list?category=fundamentals-doubly-ll&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Linked lists",
      "est": "25–45",
      "minutes": 35
    },
    {
      "id": "find-the-starting-point-in-ll",
      "title": "Find the starting point in LL",
      "url": "https://takeuforward.org/practice/dsa/find-the-starting-point-in-ll?category=faqs--medium&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Linked lists",
      "est": "25–45",
      "minutes": 35
    },
    {
      "id": "implement-stack-using-arrays",
      "title": "Implement Stack using Arrays",
      "url": "https://takeuforward.org/practice/dsa/implement-stack-using-arrays?category=implementation&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Stacks, queues and deque",
      "est": "20–30",
      "minutes": 25
    },
    {
      "id": "implement-queue-using-arrays",
      "title": "Implement Queue using Arrays",
      "url": "https://takeuforward.org/practice/dsa/implement-queue-using-arrays?category=implementation&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Stacks, queues and deque",
      "est": "25–45",
      "minutes": 35
    },
    {
      "id": "left-rotate-array",
      "title": "Left Rotate Array by K Places",
      "url": "https://takeuforward.org/practice/dsa/left-rotate-array?category=fundamentals&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Arrays and matrices",
      "est": "25–45",
      "minutes": 35
    },
    {
      "id": "reverse-words-in-a-string",
      "title": "Reverse Words in a String",
      "url": "https://leetcode.com/problems/reverse-words-in-a-string/",
      "platform": "LC",
      "topic": "Strings",
      "est": "25–35",
      "minutes": 30
    },
    {
      "id": "rotate-string",
      "title": "Rotate String",
      "url": "https://takeuforward.org/practice/dsa/rotate-string?category=basic-strings&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Strings",
      "est": "25–45",
      "minutes": 35
    },
    {
      "id": "intersection-of-two-sorted-arrays",
      "title": "Intersection of two sorted arrays",
      "url": "https://takeuforward.org/practice/dsa/intersection-of-two-sorted-arrays?category=logic-building&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Arrays and matrices",
      "est": "25–45",
      "minutes": 35
    },
    {
      "id": "best-time-to-buy-and-sell-stock",
      "title": "Best Time to Buy and Sell Stock",
      "url": "https://leetcode.com/problems/best-time-to-buy-and-sell-stock/",
      "platform": "LC",
      "topic": "Arrays and matrices",
      "est": "20–40",
      "minutes": 30
    },
    {
      "id": "kadane's-algorithm",
      "title": "Kadane's Algorithm",
      "url": "https://takeuforward.org/practice/dsa/kadane%27s-algorithm?category=faqs-medium&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Arrays and matrices",
      "est": "25–45",
      "minutes": 35
    },
    {
      "id": "set-matrix-zeroes",
      "title": "Set Matrix Zeroes",
      "url": "https://takeuforward.org/practice/dsa/set-matrix-zeroes?category=faqs-medium&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Arrays and matrices",
      "est": "25–45",
      "minutes": 35
    },
    {
      "id": "rotate-matrix-by-90-degrees",
      "title": "Rotate matrix by 90 degrees",
      "url": "https://takeuforward.org/practice/dsa/rotate-matrix-by-90-degrees?category=faqs-medium&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Arrays and matrices",
      "est": "25–45",
      "minutes": 35
    },
    {
      "id": "print-the-matrix-in-spiral-manner",
      "title": "Print the matrix in spiral manner",
      "url": "https://takeuforward.org/practice/dsa/print-the-matrix-in-spiral-manner?category=faqs-medium&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Arrays and matrices",
      "est": "25–45",
      "minutes": 35
    },
    {
      "id": "sort-an-array-of-0's-1's-and-2's",
      "title": "Sort an array of 0's 1's and 2's",
      "url": "https://takeuforward.org/practice/dsa/sort-an-array-of-0%27s-1%27s-and-2%27s?category=faqs-medium&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Arrays and matrices",
      "est": "25–45",
      "minutes": 35
    },
    {
      "id": "majority-element-i",
      "title": "Majority Element-I",
      "url": "https://takeuforward.org/practice/dsa/majority-element-i?category=faqs-medium&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Arrays and matrices",
      "est": "25–45",
      "minutes": 35
    },
    {
      "id": "longest-common-prefix",
      "title": "Longest Common Prefix",
      "url": "https://takeuforward.org/practice/dsa/longest-common-prefix?category=basic-strings&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Strings",
      "est": "25–45",
      "minutes": 35
    },
    {
      "id": "isomorphic-string",
      "title": "Isomorphic Strings",
      "url": "https://takeuforward.org/practice/dsa/isomorphic-string?category=basic-strings&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Strings",
      "est": "15–25",
      "minutes": 20
    },
    {
      "id": "add-two-numbers-in-ll",
      "title": "Add two numbers in Linked List",
      "url": "https://takeuforward.org/practice/dsa/add-two-numbers-in-ll?category=logic-building&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Linked lists",
      "est": "25–45",
      "minutes": 35
    }
  ],
  "questions": [
    {
      "id": "cf-112a",
      "title": "Petya and Strings",
      "url": "https://codeforces.com/problemset/problem/112/A",
      "platform": "CF",
      "topic": "Codeforces · 800",
      "est": "15–25",
      "minutes": 20,
      "day": "2027-01-09"
    },
    {
      "id": "cf-158a",
      "title": "Next Round",
      "url": "https://codeforces.com/problemset/problem/158/A",
      "platform": "CF",
      "topic": "Codeforces · 800",
      "est": "15–25",
      "minutes": 20,
      "day": "2027-01-09"
    },
    {
      "id": "selection-sort",
      "title": "Selection Sort",
      "url": "https://takeuforward.org/practice/dsa/selection-sort?category=algorithms&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Complexity, STL and foundations",
      "est": "25–45",
      "minutes": 35,
      "day": "2027-01-09"
    },
    {
      "id": "insertion-sorting",
      "title": "Insertion Sorting",
      "url": "https://takeuforward.org/practice/dsa/insertion-sorting?category=algorithms&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Complexity, STL and foundations",
      "est": "25–45",
      "minutes": 35,
      "day": "2027-01-11"
    },
    {
      "id": "contains-duplicate",
      "title": "Contains Duplicate",
      "url": "https://leetcode.com/problems/contains-duplicate/",
      "platform": "LC",
      "topic": "Hashing and prefix sums",
      "est": "20–40",
      "minutes": 30,
      "day": "2027-01-11"
    },
    {
      "id": "first-unique-character-in-a-string",
      "title": "First Unique Character in a String",
      "url": "https://leetcode.com/problems/first-unique-character-in-a-string/",
      "platform": "LC",
      "topic": "Hashing and prefix sums",
      "est": "20–25",
      "minutes": 22,
      "day": "2027-01-13"
    },
    {
      "id": "cf-1703b",
      "title": "ICPC Balloons",
      "url": "https://codeforces.com/problemset/problem/1703/B",
      "platform": "CF",
      "topic": "Frequency counting · 800",
      "est": "15–25",
      "minutes": 20,
      "day": "2027-01-13"
    },
    {
      "id": "remove-element",
      "title": "Remove Element",
      "url": "https://leetcode.com/problems/remove-element/",
      "platform": "LC",
      "topic": "Arrays and matrices",
      "est": "20–25",
      "minutes": 22,
      "day": "2027-01-13"
    },
    {
      "id": "cf3",
      "title": "Twins",
      "url": "https://codeforces.com/problemset/problem/160/A",
      "platform": "CF",
      "topic": "Codeforces · 900",
      "est": "20–35",
      "minutes": 27,
      "day": "2027-01-16"
    },
    {
      "id": "cf-977c",
      "title": "Less or Equal",
      "url": "https://codeforces.com/problemset/problem/977/C",
      "platform": "CF",
      "topic": "Sorting and boundaries · 1200",
      "est": "25–45",
      "minutes": 35,
      "day": "2027-01-16"
    },
    {
      "id": "insertion-before-the-value-x-in-ll",
      "title": "Insertion before the value X in Linked List",
      "url": "https://takeuforward.org/practice/dsa/insertion-before-the-value-x-in-ll?category=fundamentals-single-ll&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Linked lists",
      "est": "15–20",
      "minutes": 17,
      "day": "2027-01-18"
    },
    {
      "id": "cf-1367b",
      "title": "Even Array",
      "url": "https://codeforces.com/problemset/problem/1367/B",
      "platform": "CF",
      "topic": "Array invariants · 800",
      "est": "20–30",
      "minutes": 25,
      "day": "2027-01-18"
    },
    {
      "id": "merge-sorted-lists-",
      "title": "Merge two Sorted Lists",
      "url": "https://takeuforward.org/practice/dsa/merge-sorted-lists-?category=faqs--hard&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Linked lists",
      "est": "30–40",
      "minutes": 35,
      "day": "2027-01-20"
    },
    {
      "id": "find-the-intersection-point-of-y-ll",
      "title": "Find the intersection point of Y LL",
      "url": "https://leetcode.com/problems/intersection-of-two-linked-lists/",
      "platform": "LC",
      "topic": "Linked lists",
      "est": "35–50",
      "minutes": 42,
      "day": "2027-01-23"
    },
    {
      "id": "move-zeros-to-end",
      "title": "Move Zeros to End",
      "url": "https://takeuforward.org/practice/dsa/move-zeros-to-end?category=logic-building&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Arrays and matrices",
      "est": "15–25",
      "minutes": 20,
      "day": "2027-01-23"
    },
    {
      "id": "remove-duplicates-from-sorted-array",
      "title": "Remove duplicates from sorted array",
      "url": "https://takeuforward.org/practice/dsa/remove-duplicates-from-sorted-array?category=logic-building&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Arrays and matrices",
      "est": "15–25",
      "minutes": 20,
      "day": "2027-01-23"
    },
    {
      "id": "assign-cookies",
      "title": "Assign Cookies",
      "url": "https://leetcode.com/problems/assign-cookies/",
      "platform": "LC",
      "topic": "Greedy and intervals",
      "est": "30–45",
      "minutes": 37,
      "day": "2027-01-23"
    },
    {
      "id": "maximum-average-subarray-i",
      "title": "Maximum Average Subarray I",
      "url": "https://leetcode.com/problems/maximum-average-subarray-i/",
      "platform": "LC",
      "topic": "Arrays and matrices",
      "est": "20–40",
      "minutes": 30,
      "day": "2027-01-23"
    },
    {
      "id": "product-of-array-except-self",
      "title": "Product of Array Except Self",
      "url": "https://leetcode.com/problems/product-of-array-except-self/",
      "platform": "LC",
      "topic": "Arrays and matrices",
      "est": "20–40",
      "minutes": 30,
      "day": "2027-01-23"
    },
    {
      "id": "group-anagrams",
      "title": "Group Anagrams",
      "url": "https://leetcode.com/problems/group-anagrams/",
      "platform": "LC",
      "topic": "Hashing and prefix sums",
      "est": "20–40",
      "minutes": 30,
      "day": "2027-01-25"
    },
    {
      "id": "longest-consecutive-sequence-in-an-array",
      "title": "Longest Consecutive Sequence in an Array",
      "url": "https://takeuforward.org/practice/dsa/longest-consecutive-sequence-in-an-array?category=faqs&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Hashing and prefix sums",
      "est": "25–45",
      "minutes": 35,
      "day": "2027-01-25"
    },
    {
      "id": "find-pivot-index",
      "title": "Find Pivot Index",
      "url": "https://leetcode.com/problems/find-pivot-index/",
      "platform": "LC",
      "topic": "Arrays and matrices",
      "est": "20–40",
      "minutes": 30,
      "day": "2027-01-27"
    },
    {
      "id": "range-sum-query-immutable",
      "title": "Range Sum Query – Immutable",
      "url": "https://leetcode.com/problems/range-sum-query-immutable/",
      "platform": "LC",
      "topic": "Arrays and matrices",
      "est": "20–40",
      "minutes": 30,
      "day": "2027-01-27"
    },
    {
      "id": "count-subarrays-with-given-sum",
      "title": "Count subarrays with given sum",
      "url": "https://takeuforward.org/practice/dsa/count-subarrays-with-given-sum?category=faqs&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Hashing and prefix sums",
      "est": "25–45",
      "minutes": 35,
      "day": "2027-01-30"
    },
    {
      "id": "contiguous-array",
      "title": "Contiguous Array",
      "url": "https://leetcode.com/problems/contiguous-array/",
      "platform": "LC",
      "topic": "Hashing and prefix sums",
      "est": "20–40",
      "minutes": 30,
      "day": "2027-01-30"
    },
    {
      "id": "cf5",
      "title": "Same Differences",
      "url": "https://codeforces.com/problemset/problem/1520/D",
      "platform": "CF",
      "topic": "Codeforces · 1200",
      "est": "35–60",
      "minutes": 47,
      "day": "2027-01-30"
    },
    {
      "id": "implement-stack-using-linkedlist",
      "title": "Implement stack using Linkedlist",
      "url": "https://takeuforward.org/practice/dsa/implement-stack-using-linkedlist?category=implementation&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Stacks, queues and deque",
      "est": "25–45",
      "minutes": 35,
      "day": "2027-02-01"
    },
    {
      "id": "balanced-paranthesis",
      "title": "Balanced Parentheses",
      "url": "https://leetcode.com/problems/valid-parentheses/",
      "platform": "LC",
      "topic": "Stacks, queues and deque",
      "est": "20–30",
      "minutes": 25,
      "day": "2027-02-01"
    },
    {
      "id": "implement-min-stack",
      "title": "Implement Min Stack",
      "url": "https://takeuforward.org/practice/dsa/implement-min-stack?category=faqs&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Stacks, queues and deque",
      "est": "25–45",
      "minutes": 35,
      "day": "2027-02-03"
    },
    {
      "id": "backspace-string-compare",
      "title": "Backspace String Compare",
      "url": "https://leetcode.com/problems/backspace-string-compare/",
      "platform": "LC",
      "topic": "Stacks, queues and deque",
      "est": "20–40",
      "minutes": 30,
      "day": "2027-02-03"
    },
    {
      "id": "evaluate-reverse-polish-notation",
      "title": "Evaluate Reverse Polish Notation",
      "url": "https://leetcode.com/problems/evaluate-reverse-polish-notation/",
      "platform": "LC",
      "topic": "Stacks, queues and deque",
      "est": "20–40",
      "minutes": 30,
      "day": "2027-02-06"
    },
    {
      "id": "next-greater-element",
      "title": "Next Greater Element",
      "url": "https://takeuforward.org/practice/dsa/next-greater-element?category=monotonic-stack&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Stacks, queues and deque",
      "est": "30–45",
      "minutes": 37,
      "day": "2027-02-06"
    },
    {
      "id": "next-greater-element---2",
      "title": "Next Greater Element - 2",
      "url": "https://takeuforward.org/practice/dsa/next-greater-element---2?category=monotonic-stack&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Stacks, queues and deque",
      "est": "25–45",
      "minutes": 35,
      "day": "2027-02-06"
    },
    {
      "id": "stock-span-problem",
      "title": "Stock span problem",
      "url": "https://takeuforward.org/practice/dsa/stock-span-problem?category=faqs&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Stacks, queues and deque",
      "est": "25–45",
      "minutes": 35,
      "day": "2027-02-06"
    },
    {
      "id": "design-circular-queue",
      "title": "Design Circular Queue",
      "url": "https://leetcode.com/problems/design-circular-queue/",
      "platform": "LC",
      "topic": "Stacks, queues and deque",
      "est": "30–45",
      "minutes": 37,
      "day": "2027-02-08"
    },
    {
      "id": "implement-queue-using-linkedlist",
      "title": "Implement queue using Linkedlist",
      "url": "https://takeuforward.org/practice/dsa/implement-queue-using-linkedlist?category=implementation&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Stacks, queues and deque",
      "est": "25–45",
      "minutes": 35,
      "day": "2027-02-08"
    },
    {
      "id": "implement-queue-using-stack",
      "title": "Implement Queue using Stack",
      "url": "https://leetcode.com/problems/implement-queue-using-stacks/",
      "platform": "LC",
      "topic": "Stacks, queues and deque",
      "est": "35–50",
      "minutes": 42,
      "day": "2027-02-10"
    },
    {
      "id": "implement-stack-using-queue",
      "title": "Implement Stack using Queue",
      "url": "https://leetcode.com/problems/implement-stack-using-queues/",
      "platform": "LC",
      "topic": "Stacks, queues and deque",
      "est": "30–45",
      "minutes": 37,
      "day": "2027-02-13"
    },
    {
      "id": "number-of-recent-calls",
      "title": "Number of Recent Calls",
      "url": "https://leetcode.com/problems/number-of-recent-calls/",
      "platform": "LC",
      "topic": "Stacks, queues and deque",
      "est": "20–30",
      "minutes": 25,
      "day": "2027-02-13"
    },
    {
      "id": "design-circular-deque",
      "title": "Design Circular Deque",
      "url": "https://leetcode.com/problems/design-circular-deque/",
      "platform": "LC",
      "topic": "Stacks, queues and deque",
      "est": "20–40",
      "minutes": 30,
      "day": "2027-02-13"
    },
    {
      "id": "cf4",
      "title": "Xenia and Ringroad",
      "url": "https://codeforces.com/problemset/problem/339/B",
      "platform": "CF",
      "topic": "Codeforces · 1000",
      "est": "25–40",
      "minutes": 32,
      "day": "2027-02-13"
    },
    {
      "id": "search-x-in-sorted-array",
      "title": "Search X in sorted array",
      "url": "https://takeuforward.org/practice/dsa/search-x-in-sorted-array?category=fundamentals&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Binary search",
      "est": "15–25",
      "minutes": 20,
      "day": "2027-02-15"
    },
    {
      "id": "lower-bound-",
      "title": "Lower Bound",
      "url": "https://takeuforward.org/practice/dsa/lower-bound-?category=fundamentals&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Binary search",
      "est": "20–30",
      "minutes": 25,
      "day": "2027-02-15"
    },
    {
      "id": "upper-bound",
      "title": "Upper Bound",
      "url": "https://takeuforward.org/practice/dsa/upper-bound?category=fundamentals&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Binary search",
      "est": "25–45",
      "minutes": 35,
      "day": "2027-02-17"
    },
    {
      "id": "first-and-last-occurrence",
      "title": "First and last occurrence",
      "url": "https://takeuforward.org/practice/dsa/first-and-last-occurrence?category=logic-building&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Binary search",
      "est": "25–45",
      "minutes": 35,
      "day": "2027-02-17"
    },
    {
      "id": "cf-706b",
      "title": "Interesting Drink",
      "url": "https://codeforces.com/problemset/problem/706/B",
      "platform": "CF",
      "topic": "Binary search · 1100",
      "est": "25–40",
      "minutes": 32,
      "day": "2027-02-20"
    },
    {
      "id": "search-in-rotated-sorted-array-i",
      "title": "Search in rotated sorted array-I",
      "url": "https://takeuforward.org/practice/dsa/search-in-rotated-sorted-array-i?category=logic-building&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Binary search",
      "est": "25–45",
      "minutes": 35,
      "day": "2027-02-20"
    },
    {
      "id": "find-minimum-in-rotated-sorted-array",
      "title": "Find minimum in Rotated Sorted Array",
      "url": "https://takeuforward.org/practice/dsa/find-minimum-in-rotated-sorted-array?category=logic-building&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Binary search",
      "est": "25–45",
      "minutes": 35,
      "day": "2027-02-20"
    },
    {
      "id": "find-square-root-of-a-number",
      "title": "Find square root of a number",
      "url": "https://takeuforward.org/practice/dsa/find-square-root-of-a-number?category=on-answers&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Binary search",
      "est": "25–45",
      "minutes": 35,
      "day": "2027-02-20"
    },
    {
      "id": "cf-363b",
      "title": "Fence",
      "url": "https://codeforces.com/problemset/problem/363/B",
      "platform": "CF",
      "topic": "Fixed window · 1100",
      "est": "25–40",
      "minutes": 32,
      "day": "2027-03-11"
    },
    {
      "id": "longest-substring-without-repeating-characters",
      "title": "Longest Substring Without Repeating Characters",
      "url": "https://leetcode.com/problems/longest-substring-without-repeating-characters/",
      "platform": "LC",
      "topic": "Sliding windows and two pointers",
      "est": "25–45",
      "minutes": 35,
      "day": "2027-03-13"
    },
    {
      "id": "max-consecutive-ones-iii",
      "title": "Max Consecutive Ones III",
      "url": "https://leetcode.com/problems/max-consecutive-ones-iii/",
      "platform": "LC",
      "topic": "Sliding windows and two pointers",
      "est": "25–45",
      "minutes": 35,
      "day": "2027-03-13"
    },
    {
      "id": "minimum-size-subarray-sum",
      "title": "Minimum Size Subarray Sum",
      "url": "https://leetcode.com/problems/minimum-size-subarray-sum/",
      "platform": "LC",
      "topic": "Sliding windows and two pointers",
      "est": "20–40",
      "minutes": 30,
      "day": "2027-03-13"
    },
    {
      "id": "find-all-anagrams-in-a-string",
      "title": "Find All Anagrams in a String",
      "url": "https://leetcode.com/problems/find-all-anagrams-in-a-string/",
      "platform": "LC",
      "topic": "Sliding windows and two pointers",
      "est": "20–40",
      "minutes": 30,
      "day": "2027-03-15"
    },
    {
      "id": "longest-repeating-character-replacement",
      "title": "Longest Repeating Character Replacement",
      "url": "https://takeuforward.org/practice/dsa/longest-repeating-character-replacement?category=longest-and-smallest-window-problems&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Sliding windows and two pointers",
      "est": "45–75",
      "minutes": 60,
      "day": "2027-03-17"
    },
    {
      "id": "lemonade-change",
      "title": "Lemonade Change",
      "url": "https://takeuforward.org/practice/dsa/lemonade-change?category=easy&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Greedy and intervals",
      "est": "25–45",
      "minutes": 35,
      "day": "2027-03-20"
    },
    {
      "id": "cf-158b",
      "title": "Taxi",
      "url": "https://codeforces.com/problemset/problem/158/B",
      "platform": "CF",
      "topic": "Greedy · 1100",
      "est": "30–45",
      "minutes": 37,
      "day": "2027-03-20"
    },
    {
      "id": "n-meetings-in-one-room",
      "title": "N meetings in one room",
      "url": "https://takeuforward.org/practice/dsa/n-meetings-in-one-room?category=scheduling-and-interval-problems&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Greedy and intervals",
      "est": "25–45",
      "minutes": 35,
      "day": "2027-03-20"
    },
    {
      "id": "non-overlapping-intervals",
      "title": "Non-overlapping Intervals",
      "url": "https://takeuforward.org/practice/dsa/non-overlapping-intervals?category=scheduling-and-interval-problems&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Greedy and intervals",
      "est": "25–45",
      "minutes": 35,
      "day": "2027-03-20"
    },
    {
      "id": "merge-intervals",
      "title": "Merge Intervals",
      "url": "https://takeuforward.org/practice/dsa/merge-intervals?category=scheduling-and-interval-problems&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Greedy and intervals",
      "est": "25–45",
      "minutes": 35,
      "day": "2027-03-22"
    },
    {
      "id": "insert-interval",
      "title": "Insert Interval",
      "url": "https://takeuforward.org/practice/dsa/insert-interval?category=scheduling-and-interval-problems&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Greedy and intervals",
      "est": "25–45",
      "minutes": 35,
      "day": "2027-03-22"
    },
    {
      "id": "minimum-number-of-arrows-to-burst-balloons",
      "title": "Minimum Number of Arrows to Burst Balloons",
      "url": "https://leetcode.com/problems/minimum-number-of-arrows-to-burst-balloons/",
      "platform": "LC",
      "topic": "Greedy and intervals",
      "est": "20–40",
      "minutes": 30,
      "day": "2027-03-24"
    },
    {
      "id": "jump-game---i",
      "title": "Jump Game - I",
      "url": "https://takeuforward.org/practice/dsa/jump-game---i?category=easy&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Greedy and intervals",
      "est": "25–45",
      "minutes": 35,
      "day": "2027-03-24"
    },
    {
      "id": "partition-labels",
      "title": "Partition Labels",
      "url": "https://leetcode.com/problems/partition-labels/",
      "platform": "LC",
      "topic": "Greedy and intervals",
      "est": "20–40",
      "minutes": 30,
      "day": "2027-03-27"
    },
    {
      "id": "cf-1343c",
      "title": "Alternating Subsequence",
      "url": "https://codeforces.com/problemset/problem/1343/C",
      "platform": "CF",
      "topic": "Greedy · 1200",
      "est": "35–50",
      "minutes": 42,
      "day": "2027-03-27"
    },
    {
      "id": "3-sum",
      "title": "3 Sum",
      "url": "https://takeuforward.org/practice/dsa/3-sum?category=faqs-medium&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Arrays and matrices",
      "est": "25–45",
      "minutes": 35,
      "day": "2027-03-27"
    },
    {
      "id": "koko-eating-bananas",
      "title": "Koko eating bananas",
      "url": "https://takeuforward.org/practice/dsa/koko-eating-bananas?category=on-answers&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Binary search",
      "est": "45–75",
      "minutes": 60,
      "day": "2027-03-29"
    },
    {
      "id": "search-in-a-2d-matrix",
      "title": "Search in a 2D Matrix",
      "url": "https://takeuforward.org/practice/dsa/search-in-a-2d-matrix?category=2d-arrays&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Binary search",
      "est": "25–45",
      "minutes": 35,
      "day": "2027-03-31"
    },
    {
      "id": "search-in-2d-matrix-ii",
      "title": "Search in 2D matrix - II",
      "url": "https://takeuforward.org/practice/dsa/search-in-2d-matrix-ii?category=2d-arrays&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Binary search",
      "est": "25–45",
      "minutes": 35,
      "day": "2027-03-31"
    },
    {
      "id": "asteroid-collision",
      "title": "Asteroid Collision",
      "url": "https://takeuforward.org/practice/dsa/asteroid-collision?category=monotonic-stack&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Stacks, queues and deque",
      "est": "25–45",
      "minutes": 35,
      "day": "2027-04-03"
    },
    {
      "id": "remove-k-digits",
      "title": "Remove K Digits",
      "url": "https://takeuforward.org/practice/dsa/remove-k-digits?category=monotonic-stack&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Stacks, queues and deque",
      "est": "40–55",
      "minutes": 47,
      "day": "2027-04-03"
    },
    {
      "id": "count-number-of-nice-subarrays",
      "title": "Count number of Nice subarrays",
      "url": "https://takeuforward.org/practice/dsa/count-number-of-nice-subarrays?category=counting-subarrays-and-substrings-problems&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Sliding windows and two pointers",
      "est": "45–75",
      "minutes": 60,
      "day": "2027-04-05"
    },
    {
      "id": "jump-game-ii",
      "title": "Jump Game II",
      "url": "https://takeuforward.org/practice/dsa/jump-game-ii?category=hard&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Greedy and intervals",
      "est": "45–75",
      "minutes": 60,
      "day": "2027-04-07"
    },
    {
      "id": "trapping-rainwater",
      "title": "Trapping Rainwater",
      "url": "https://takeuforward.org/practice/dsa/trapping-rainwater?category=faqs&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Stacks, queues and deque",
      "est": "45–75",
      "minutes": 60,
      "day": "2027-04-10"
    },
    {
      "id": "sliding-window-maximum",
      "title": "Sliding Window Maximum",
      "url": "https://takeuforward.org/practice/dsa/sliding-window-maximum?category=faqs&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Stacks, queues and deque",
      "est": "45–75",
      "minutes": 60,
      "day": "2027-04-10"
    },
    {
      "id": "factorial-of-a-given-number-i",
      "title": "Factorial of a given number",
      "url": "https://takeuforward.org/practice/dsa/factorial-of-a-given-number-i?category=basic-maths&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Recursion and backtracking",
      "est": "15–25",
      "minutes": 20,
      "day": "2027-04-12"
    },
    {
      "id": "pow(x,n)",
      "title": "Pow(x,n)",
      "url": "https://takeuforward.org/practice/dsa/pow%28x%2Cn%29?category=implementation-problems&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Recursion and backtracking",
      "est": "25–45",
      "minutes": 35,
      "day": "2027-04-12"
    },
    {
      "id": "merge-sorting",
      "title": "Merge Sorting",
      "url": "https://takeuforward.org/practice/dsa/merge-sorting?category=algorithms&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Recursion and sorting",
      "est": "25–45",
      "minutes": 35,
      "day": "2027-04-14"
    },
    {
      "id": "generate-binary-strings-without-consecutive-1s",
      "title": "Generate Binary Strings Without Consecutive 1s",
      "url": "https://takeuforward.org/practice/dsa/generate-binary-strings-without-consecutive-1s?category=subsequence-pattern-problems&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Recursion and backtracking",
      "est": "25–45",
      "minutes": 35,
      "day": "2027-04-14"
    },
    {
      "id": "power-set",
      "title": "Power Set",
      "url": "https://takeuforward.org/practice/dsa/power-set?category=implementation-problems&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Recursion and backtracking",
      "est": "25–45",
      "minutes": 35,
      "day": "2027-04-17"
    },
    {
      "id": "check-if-there-exists-a-subsequence-with-sum-k",
      "title": "Check if there exists a subsequence with sum K",
      "url": "https://takeuforward.org/practice/dsa/check-if-there-exists-a-subsequence-with-sum-k?category=subsequence-pattern-problems&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Recursion and backtracking",
      "est": "25–45",
      "minutes": 35,
      "day": "2027-04-17"
    },
    {
      "id": "count-all-subsequences-with-sum-k",
      "title": "Count all subsequences with sum K",
      "url": "https://takeuforward.org/practice/dsa/count-all-subsequences-with-sum-k?category=subsequence-pattern-problems&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Recursion and backtracking",
      "est": "25–45",
      "minutes": 35,
      "day": "2027-04-17"
    },
    {
      "id": "generate-parentheses",
      "title": "Generate Parentheses",
      "url": "https://takeuforward.org/practice/dsa/generate-parentheses?category=implementation-problems&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Recursion and backtracking",
      "est": "25–45",
      "minutes": 35,
      "day": "2027-04-17"
    },
    {
      "id": "combination-sum",
      "title": "Combination Sum",
      "url": "https://takeuforward.org/practice/dsa/combination-sum?category=faqs-medium&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Recursion and backtracking",
      "est": "25–45",
      "minutes": 35,
      "day": "2027-04-19"
    },
    {
      "id": "preorder-traversal",
      "title": "Preorder Traversal",
      "url": "https://takeuforward.org/practice/dsa/preorder-traversal?category=theory-and-traversals&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Trees and BSTs",
      "est": "15–25",
      "minutes": 20,
      "day": "2027-04-19"
    },
    {
      "id": "inorder-traversal",
      "title": "Inorder Traversal",
      "url": "https://takeuforward.org/practice/dsa/inorder-traversal?category=theory-and-traversals&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Trees and BSTs",
      "est": "15–25",
      "minutes": 20,
      "day": "2027-04-19"
    },
    {
      "id": "postorder-traversal",
      "title": "Postorder Traversal",
      "url": "https://takeuforward.org/practice/dsa/postorder-traversal?category=theory-and-traversals&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Trees and BSTs",
      "est": "15–25",
      "minutes": 20,
      "day": "2027-04-21"
    },
    {
      "id": "level-order-traversal",
      "title": "Level Order Traversal",
      "url": "https://takeuforward.org/practice/dsa/level-order-traversal?category=theory-and-traversals&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Trees and BSTs",
      "est": "25–45",
      "minutes": 35,
      "day": "2027-04-21"
    },
    {
      "id": "maximum-depth-in-bt",
      "title": "Maximum Depth in BT",
      "url": "https://takeuforward.org/practice/dsa/maximum-depth-in-bt?category=medium-problems&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Trees and BSTs",
      "est": "25–45",
      "minutes": 35,
      "day": "2027-04-24"
    },
    {
      "id": "check-if-two-trees-are-identical-or-not",
      "title": "Check if two trees are identical or not",
      "url": "https://takeuforward.org/practice/dsa/check-if-two-trees-are-identical-or-not?category=medium-problems&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Trees and BSTs",
      "est": "25–45",
      "minutes": 35,
      "day": "2027-04-24"
    },
    {
      "id": "check-for-symmetrical-bts",
      "title": "Check for symmetrical BTs",
      "url": "https://takeuforward.org/practice/dsa/check-for-symmetrical-bts?category=medium-problems&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Trees and BSTs",
      "est": "25–45",
      "minutes": 35,
      "day": "2027-04-24"
    },
    {
      "id": "check-for-balanced-binary-tree",
      "title": "Check for balanced binary tree",
      "url": "https://takeuforward.org/practice/dsa/check-for-balanced-binary-tree?category=medium-problems&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Trees and BSTs",
      "est": "25–45",
      "minutes": 35,
      "day": "2027-04-26"
    },
    {
      "id": "diameter-of-binary-tree",
      "title": "Diameter of Binary Tree",
      "url": "https://takeuforward.org/practice/dsa/diameter-of-binary-tree?category=medium-problems&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Trees and BSTs",
      "est": "25–45",
      "minutes": 35,
      "day": "2027-04-26"
    },
    {
      "id": "right-left-view-of-bt",
      "title": "Right/Left View of BT",
      "url": "https://takeuforward.org/practice/dsa/right-left-view-of-bt?category=faqs&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Trees and BSTs",
      "est": "25–45",
      "minutes": 35,
      "day": "2027-04-27"
    },
    {
      "id": "zig-zag-or-spiral-traversal",
      "title": "Zig Zag or Spiral Traversal",
      "url": "https://takeuforward.org/practice/dsa/zig-zag-or-spiral-traversal?category=faqs&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Trees and BSTs",
      "est": "25–45",
      "minutes": 35,
      "day": "2027-04-27"
    },
    {
      "id": "search-in-bst",
      "title": "Search in BST",
      "url": "https://takeuforward.org/practice/dsa/search-in-bst?category=theory-and-basics&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Trees and BSTs",
      "est": "15–25",
      "minutes": 20,
      "day": "2027-04-27"
    },
    {
      "id": "minimum-and-maximum-in-bst",
      "title": "Minimum and Maximum in BST",
      "url": "https://takeuforward.org/practice/dsa/minimum-and-maximum-in-bst?category=theory-and-basics&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Trees and BSTs",
      "est": "15–25",
      "minutes": 20,
      "day": "2027-04-28"
    },
    {
      "id": "insert-a-given-node-in-bst",
      "title": "Insert a given node in BST",
      "url": "https://takeuforward.org/practice/dsa/insert-a-given-node-in-bst?category=medium&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Trees and BSTs",
      "est": "25–45",
      "minutes": 35,
      "day": "2027-04-28"
    },
    {
      "id": "check-if-a-tree-is-a-bst-or-not",
      "title": "Check if a tree is a BST or not",
      "url": "https://takeuforward.org/practice/dsa/check-if-a-tree-is-a-bst-or-not?category=medium&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Trees and BSTs",
      "est": "25–45",
      "minutes": 35,
      "day": "2027-04-29"
    },
    {
      "id": "lca-in-bst",
      "title": "LCA in BST",
      "url": "https://takeuforward.org/practice/dsa/lca-in-bst?category=medium&source=strivers-a2z-dsa-sheet",
      "platform": "TUF",
      "topic": "Trees and BSTs",
      "est": "25–45",
      "minutes": 35,
      "day": "2027-04-29"
    }
  ]
};
