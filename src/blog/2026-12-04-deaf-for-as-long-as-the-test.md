Today, December 4, Weihong's first pull request to [Zephyr](https://zephyrproject.org) was merged: [#123605](https://github.com/zephyrproject-rtos/zephyr/pull/123605), twelve lines added and five removed in the Bluetooth controller. It isn't about I2C. It's the story of a bug that had a number on it, and of how a fix finds its way into a big open-source project.

## The bench's Bluetooth

Zephyr is an open-source real-time operating system, hosted by the Linux Foundation. Its Bluetooth controller, the part that runs the radio, is open too, and it runs on many chips. On our bench it runs on small nRF52840 USB dongles, built from Zephyr's `hci_usb` sample: plugged into Linux, each one is a Bluetooth adapter, and a well-known reference to test other radios against.

One of the ways to test a radio is **Direct Test Mode** (DTM), part of the Bluetooth standard: the radio sends test packets on one channel, or listens and counts them, for as long as you like. It's how a factory checks a radio, and how we measure ours.

## Deaf for exactly as long

After a DTM test, a dongle was handed back to Linux for the next test, and its first scan heard nothing. No error, every command answered with Success; just silence, and then, suddenly, everything.

The silence had a length, and the length was the clue. After a 10-second test, the first advertisement arrived **10.06 seconds** after the scan started, where it normally takes 0.15. After 2 seconds of DTM, 2.10; after 5 seconds, 5.06. The dongle was deaf for exactly as long as the test had run, and several tests in a row added up. A reset didn't clear it; waiting didn't either. Only the first scan after a test was hit; the ones after it were normal.

A delay that matches something you did is a gift: it points at whatever kept track of that time. Weihong opened [issue #123034](https://github.com/zephyrproject-rtos/zephyr/issues/123034) on October 21 with a script that shows it on any nRF52840 dongle: run DTM for 10 seconds, start a scan, time the first report.

## A clock that stopped

The controller keeps its time with a hardware counter, and to save power it stops the counter when it has nothing scheduled. It remembers the counter's last value, `ticks_current`, as "now" for the next thing it schedules.

DTM uses the same counter, and starts and stops it on its own. So after a 10-second test, the counter had moved on by 10 seconds, but the controller's remembered "now" hadn't. The first event it scheduled afterwards, the scan, was computed from a "now" that was 10 seconds old, and came 10 seconds late. Then everything resynchronized, which is why the second scan was fine.

The fix was small: when nothing is scheduled, take "now" from the counter itself, as the controller already did in its other counter mode. Before sending it, we put two dongles side by side, one patched and one not, and ran the same script on both: after a 10-second test, the patched one heard its first advertisement after 1.6 to 5 seconds, as with no test before it, and the unpatched one after 11 to 12.

## Five weeks of review

The pull request went in on October 26. The controller's maintainer, cvinayak, asked for one change: apply the resynchronization only to builds that can run DTM, and leave the rest untouched. That was done on November 10, a gentle ping followed a week later, and on November 26 came the approval.

Zephyr wants two approvals, though, and the second didn't come by itself. As Weihong put it when another patch was waiting, weeks earlier:

> We would just be patient, and keep looking for fixes we can do along the way.

So, on December 4, one polite comment asked the requested reviewers for a second look. Five hours later wopu-ot approved it with "LGTM", and four hours after that nashif merged it. The issue closed with it, and Zephyr's bot left a note: *"Congratulations on getting your very first Zephyr pull request merged."*

## Why it's on i2c.ninja

Because it's the same way of working as everything on this site. Measure first: the delay was a number before it was a theory. Read the source the way you'd read a datasheet: the stopped counter was there in the code for anyone to see. And let the bench decide: two dongles, one script, side by side.

It's also what Weihong cares about in all of this:

> As an engineer, our products proved to work with bluetoothd and bluetooth-meshd, and our contribution to the open source community is the real win.

The dongles on our bench run the fix from our own build today; the next build from Zephyr's main branch will carry it for everyone. A second pull request, for Zephyr's USB Bluetooth adapter, is approved and waiting for its own second look.
