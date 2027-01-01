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
            char temp = (char)num;
            string abb = s[0] + temp + s[s.size() - 1];
            cout << abb << endl;
        }
        else
        {
            cout << s << endl;
        }
    }
    return 0;
}