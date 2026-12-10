# Tab Transition Manual QA Checklist (`QA_TABS.md`)

Run on a physical Android phone (portrait mode) after `npx expo start`:

1. **All Tab Pairs (Both Directions):**
   - `Domi -> Progress`, `Progress -> Domi`
   - `Domi -> Goal`, `Goal -> Domi`
   - `Domi -> You`, `You -> Domi`
   - `Progress -> Goal`, `Goal -> Progress`
   - `Progress -> You`, `You -> Progress`
   - `Goal -> You`, `You -> Goal`
   - Verify each incoming tab fades in + slides up smoothly (~220 ms) with zero blank frames.
2. **Rapid Tapping:**
   - Rapidly tap `Domi -> Progress -> Goal -> You -> Domi` 10 times in 2 seconds.
   - Verify no tab gets stuck half-faded, blank, or unresponsive to touches.
3. **Scroll & Input Preservation:**
   - Scroll down on `Progress` or type text in the `Progress` draft box or `Domi` chat bar, switch to `You`, and switch back.
   - Verify scroll position and typed text are preserved without reloading.
4. **Character Idle Pause Off-Tab:**
   - Switch away from `Domi` to `You`, wait 5 seconds, and switch back to `Domi`.
   - Verify the character idle animation pauses off-tab and resumes smoothly on `Domi`.
5. **Portrait Lock & Background/Return:**
   - Rotate device while switching tabs (app remains locked to portrait).
   - Press Android Home, wait 5 seconds, return to Salus: verify **no** loading screen or welcome quote replays.
6. **Reduce Motion:**
   - Enable *Remove animations* in Android Accessibility settings and switch tabs: verify no slide movement and ~80 ms opacity fade only.
