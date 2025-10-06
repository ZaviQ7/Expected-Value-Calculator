# Fantasy Prop EV Calculator

This is a React-based tool designed for fantasy sports players on platforms like PrizePicks, Underdog Fantasy, and Dabble. It helps you calculate the Expected Value (EV) of a parlay by using true-probability odds from sportsbooks.

By inputting the "over" and "under" odds for each leg of your parlay, the tool removes the sportsbook's vig to find the true probability of each event. It then calculates the overall win probability for your parlay and, using your stake and the platform's payout multiplier, determines if the bet is profitable in the long run.

## Screenshots

Here is the main interface of the calculator where you input your parlay details:

![Calculator Interface](images/calculator_ui.png)

And here is the results section, which shows the parlay's win probability and its Expected Value (EV):

![Calculator Results](images/calculator_results.png)

## Features

-   **No-Vig Calculation**: Automatically removes the sportsbook's vig from American odds to determine the true probability of each leg.
-   **Multi-Leg Parlays**: Add or remove as many legs as you need for your parlay.
-   **Dynamic EV Calculation**: Instantly see the dollar value and percentage EV of your bet as you adjust the inputs.
-   **Clean & Responsive UI**: Built with Tailwind CSS for a modern, easy-to-use interface on any device.