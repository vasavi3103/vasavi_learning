#include <bits/stdc++.h>

using namespace std;

int main()
{
    int T;
    cin >> T;
    string s;
    for (int i = 0; i < T; i++)
    {
        cin >> s;
        if (s.size() > 10)
        {
            // string firstletter = s[0];
            // string lastletter = s[s.size() - 1];
            int num = s.size() - 2;

            // What was wrong:
            // char temp = (char)num;
            // string abb = s[0] + temp + s[s.size() - 1];
            //
            // Mistake 1: (char)num does not turn 8 into '8'.
            //   It gives the character whose ASCII code is 8, which is not a digit.
            //   A char also holds only one character, so it can't store "43".
            //
            // Mistake 2: s[0], temp and s[s.size() - 1] are all chars.
            //   char + char adds their ASCII codes and gives an int, not a string.
            //   An int can't be stored in a string like this, so the code doesn't compile.
            //
            // Fix: to_string(num) turns 8 into "8" and 43 into "43".
            //   Now there is a string in the middle, so + joins the parts.
            string abb = s[0] + to_string(num) + s[s.size() - 1];
            cout << abb << endl;
        }
        else
        {
            cout << s << endl;
        }
    }
    return 0;
}