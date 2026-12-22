# The two-minute video

**Video mode does the tapping for you.** Open the site and press **Video mode**, or open [`?video`](https://architsagarjain.github.io/Swiggy-FFT/docs/?video). It plays the table below by itself, then returns to the app. Any key or tap stops it.

An orange title card names each feature for two seconds before it starts. On a laptop, the name stays beside the phone while the feature plays.

| Time | On screen | Voice |
| --- | --- | --- |
| 0:00 | Swiggy home | “This is Riya. She's nineteen, lives in a hostel, and it's the middle of the month. She has fifteen hundred rupees left, for fifteen days.” |
| 0:10 | **Student Mode** turns on, quick setup, then the four fixes | “So she opens Swiggy, and turns on Student Mode. She sets her food and allergies once. Now she has four ways to eat well till the thirtieth.” |
| 0:21 | **Gullak**: ₹75, then ₹100, then it pays for dinner | “First, Gullak. It's her savings jar. Swiggy sets aside twenty-five rupees each time she orders. Today's order makes it a hundred. One tap, and it pays for tonight's dinner.” |
| 0:35 | **Split**: Aman owes ₹100, **Adjust in next order**, ₹0 and ₹200 | “Next, Split. Last week, Riya paid for a group dinner, so Aman owes her a hundred. She taps, adjust in next order. This time Aman pays two hundred, and Riya pays nothing. They're square.” |
| 0:51 | **Potli**: the card, how it was picked, the safety details, pay | “Then comes the Potli. A surprise meal for one hundred and nineteen rupees, worth two hundred or more. AI picks it from a shop she hasn't tried. Before paying, she can check if it's veg, what it contains, and when it was made. Just not what it is.” |
| 1:11 | At the gate: scan, then open. Say nothing for about three seconds | “At nine-thirty, it reaches her hostel gate. She scans the code, and opens it.” |
| 1:22 | **Khana Khaya?**: Ma’s message, her phone, dinner, “Haan Ma, kha liya” | “A few days later, Ma texts. Khana khaya? Riya taps, not yet. So Ma picks a dinner on her own phone, and pays for it from Kolkata. Riya eats, and writes back. Haan Ma, kha liya.” |
| 1:38 | **She goes back**: the shop’s menu, at full price | “And that Potli shop? Riya liked it, so she orders again. At full price.” |
| 1:44 | **Behind the scenes**: the shop, one rider trip, 20 a night | “Behind the scenes, shops list their Potlis, and one rider brings them all in one trip. By our estimate, twenty a night pays for itself.” |
| 1:55 | End card | “One switch. Four fixes. And Riya makes it to the thirtieth.” |

All the timings are in one table, `SCRIPT` in `src/shell/VideoMode.jsx`.

**The intro has sound.** It waits for one tap, because browsers block sound until then. The `?video` page skips the intro.

**If you record it yourself:** start the screen recorder, then reload the `?video` page. Hide notifications, names, addresses and phone numbers first.

**To tap through it yourself:** use **Start Tour**. Skip does the step for you.
