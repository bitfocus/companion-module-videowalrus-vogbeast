## VOG Beast

Controls the **VOG Beast** soundboard app over the network. Needs Companion 5.0 or later.

### Setup

1. In VOG Beast open **Settings → Bitfocus Companion** and make sure the server is enabled. Note the port (default `9830`) and the IP address shown there.
2. Add this connection in Companion and enter that host and port. Use `127.0.0.1` when Companion runs on the same computer.

Buttons are numbered left-to-right, top-to-bottom, starting at 1, matching the small number in the corner of each button in the app.

### Actions

- **Trigger button**: same as clicking it in the app. Follows that button's own setting (fade, stop or restart when pressed again).
- **Play from start / Stop / Fade out button**
- **Preview button**: plays to the app's local preview output only.
- **Stop all / Fade out all**: fade time can be overridden, or 0 uses the app setting.
- **Set loop**: toggle, on or off.
- **Set / adjust button volume**, **Set / adjust master volume** (dB).

### Feedbacks

- **Button colour from app**: mirrors the colour set in VOG Beast.
- **Button is playing**, **Button is previewing**, **Button loop is on**, **Button has a clip loaded**, **Anything is playing**.

### Variables

Per button `N`: `button_N_name`, `button_N_state`, `button_N_remaining`, `button_N_elapsed`, `button_N_duration`, `button_N_volume`.
Global: `playing_count`, `any_playing`, `master_volume`.

### Presets

Ready-made **Clips** buttons, one per loaded WAV and named after it (name + countdown, app colour, green while playing), **Preview**, **Loop**, **Transport** (Stop All, Fade All) and **Master volume**. The preset list updates as you load, clear or rename clips in the app.
