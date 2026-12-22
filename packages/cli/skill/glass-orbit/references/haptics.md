# Haptics test

Check if your phone vibrates, and why not. Built for the haptic prop on the charts.

Docs: https://orbit.bintangyoga.dev/docs/haptics

## If nothing buzzes

- **"no vibrate()"** in the card: the browser does not support it. Safari on iPhone never does. Use Chrome or Edge on Android.
- **Returns true but no buzz:** the phone is on silent or Do Not Disturb, or touch vibration is off in Android settings (Sound and vibration, Vibration and haptics).
- **Returns false:** the browser blocked the call. It needs a tap or touch on this page first, so tap once, lift your finger, then try again.
- **Works for buttons, not for Drag:** the first touch on a fresh page counts only when you lift your finger, so tap once before dragging.
- Battery saver and some browser data savers also switch vibration off.
