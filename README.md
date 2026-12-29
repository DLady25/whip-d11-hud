# D11 HUD for WHIP

> **Installing?** Follow [INSTALL.md](INSTALL.md) (English and Português): the whole D11 set, step by step, with the
> patch order, server.cfg and what to check in the console. d11_hud 1.3.0 is made for whip_core **1.6.4**.

The HUD we run on District 11 (D11), for [WHIP](https://github.com/WHIPFX/whip_core). It draws in its own page and
reads everything from whip_core's exports and stats: no framework bridge, no SQL.

> **English and Brazilian Portuguese.** One line in server.cfg picks the language of every D11 resource:
> `setr d11_locale en` (the default) or `setr d11_locale pt-BR`.

## What's inside

| Part | What it does |
| --- | --- |
| **Status** | Health and armour as bars, hunger and thirst as rings; stress, energy and oxygen rings that show only when they matter. WHIP's voice circle and the radio stand just above them. |
| **Speedometer** | Speed (mph or km/h), gear, RPM arc, fuel (or charge on an electric car), engine health, lights, locks and seatbelt. Aircraft get heading, knots, altitude, AGL, climb rate and an artificial horizon. |
| **Turbo gauge** | For cars with a [whip_autos](https://github.com/WHIPFX/whip_autos) turbo: an arc inside the RPM one, filled up to the stage's full boost, and the boost in psi. Only shows when a turbo is fitted. |
| **Nitrous gauge** | For cars with a whip_autos nitrous bottle: the mirror arc on the left, how much is left, bright while it burns. Only shows when a bottle is fitted. |
| **Seatbelt** | **B** buckles up (players rebind it in Settings > Key Bindings > FiveM). Unbuckled, a crash above 20 km/h throws you through the windscreen (160 km/h buckled); buckled, you can't leave the car until you unbuckle. Passengers get a small belt icon. `LocalPlayer.state.seatbelt` is there for other scripts. |
| **Radar** | WHIP's minimap made round, 15% bigger, with the street, the area and the way you face under it. |
| **Room for the phone** | Speedometer, weapon and hints move towards the middle while a phone is open, and back when it closes (below). |
| **GPS card** | Next to the radar: the next turn, read off the GPS line itself, the distance to it and the distance left. |
| **Radio** | A small pill next to the voice circle while the player carries [whip_voice](https://github.com/WHIPFX/whip_voice)'s radio: grey and OFF when it is off, blue with the frequency when it is on, a speaker mark on speaker. `Radio = false` turns it off; `RadioSlot` shows it only from one equipment slot (d11_inventory's radio slot). |
| **Ammo** | Rounds in the weapon, spare magazines and the weapon's silhouette with its attachments, from [whip_gunny](https://github.com/WHIPFX/whip_gunny) (`GetDrawnWeapon` and its own catalogue). GTA's ammo without gunny. |
| **Action hints** | The keys that matter right now, in the bottom-right corner (seatbelt, engine, cancel an emote). `/hints on\|off\|bigger\|smaller` (`/legendas` in pt-BR). Other scripts can add theirs. |
| **Low fuel** | A WHIP notification when the tank is at 20% or less. |

WHIP's own voice gauge stays (only whip_core knows when the player talks), as a small circle above the speedometer.

## Installation

Put `d11_hud` in your `resources` folder and add, after the `ensure whip_*` lines:

```cfg
setr d11_locale en
ensure d11_hud
```

d11_hud hides WHIP's status gauges and 3D rev dial and clips the minimap round. That is CSS inside whip_core's page,
so d11_hud loads it as a WHIP theme when **no other theme** is active. Already running a theme (Config.Theme or a
theme resource)? Add these lines to your theme's `theme.css` and set `WhipLayer = false` in `config.lua`:

```css
@import url('https://cfx-nui-d11_hud/whip/hud.css');     /* rev dial hidden, round minimap */
@import url('https://cfx-nui-d11_hud/whip/status.css');  /* WHIP's status gauges hidden, voice as a circle */
```

Running [d11_theme](https://github.com/DLady25/whip-d11-theme) 1.1.0, our WHIP theme? Nothing to edit: the theme takes
d11_hud's layer while d11_hud runs and drops it when d11_hud stops. The old `whip_theme_d12` from the D11 Starter
Kit does not round the minimap: replace it with d11_theme.

At start the server console says which way it went, in a `[d11_hud] WHIP layer ...` line, and each player gets the
same line in F8 a few seconds after loading in.

**Use WHIP's classic HUD skin** (`/whip` → Config → HUD skin: classic). The black skin draws a white frame round the
minimap in the game itself, under the page, so no CSS can move it: it would stay empty at the bottom left.

### Keeping WHIP's own health gauges

Like WHIP's gauges better than d11_hud's bars? Set `Status = false` in `config.lua` (with your own theme, also don't
import `whip/status.css` into it). d11_hud then draws no health, armour, hunger or
thirst, and WHIP's own gauges stay; the map, speedometer, turbo, nitrous, seatbelt, ammo and hints don't change.

## Troubleshooting

| What you see | Check |
| --- | --- |
| There is no round map and WHIP's square minimap is still at the bottom left | The F8 or server `[d11_hud] WHIP layer` line. "off: the WHIP theme ... is active": add the two `@import` lines to that theme. "on" but still square: restart the client once (FiveM's NUI cache), and send us that line. |
| An empty white frame at the bottom left | WHIP's black HUD skin: switch it to classic. |
| WHIP's gauges show next to d11_hud's bars | `whip/status.css` is not loaded: see the line above. |
| The round map has no "N" on its edge, and far blips do not stay on it | Expected without the radar patch (below). |
| The turbo gauge reads a little differently from WHIP's own dial | Expected without the whip_core patch (below). |

## Configuration

`d11_hud/config.lua`:

```lua
D11Hud = {
    SpeedUnit = 'mph',      -- 'mph' or 'kmh'
    Logo = false,           -- the D11 logo top-right (ui/logo.png: swap it for your own)
    Status = true,          -- false: keep WHIP's own health gauges (see above)
    WhipLayer = true,       -- load whip/hud.css as a WHIP theme when no other theme is active
    Radar = true,           -- round minimap: street, area and heading under it
    Route = true,           -- GPS card next to it
    MapDefaults = true,     -- once per PC: minimap on foot too, 25% less zoom in a vehicle
    Ammo = true,
    Turbo = true,
    Nitro = true,
    Radio = true,           -- radio indicator (whip_voice)
    RadioSlot = false,      -- or { pocket = 'accessory', slot = 17 }: only from that slot (d11_inventory)
    Seatbelt = { Enabled = true, Key = 'B', EjectKmh = 20, EjectBuckledKmh = 160 },
    Hints = { Enabled = true, Command = 'hints' },
    LowFuel = { Enabled = true, Threshold = 20, RepeatSeconds = 60 },
    Stamina = false,        -- or { resource = 'my_movement', export = 'GetStamina' } (0-100) for the energy ring
}
```

## The radar patch

`whip_core-patches/whip_core-radar-d11.patch` is optional. **With it** whip_core draws only the circle (a third fewer
pixels), the waypoint and far blips stay on its edge, moving blips glide, and the map keeps its frame rate at any game
frame rate (120 a second by default; players change it in WHIP's Minimap settings). **Without it** d11_hud rounds WHIP's
own box in CSS. d11_hud finds out by itself at start: after patching, restart the whole server.

```
cd resources
patch -p1 < whip_core-radar-d11.patch
```

## Room for the phone

Any phone can ask for room with a local event, from the client:

```lua
TriggerEvent('d11:phoneFrame', left)    -- the phone's left edge, 0-1 of the screen's width; false = put away
```

For **qs-smartphone**, `extras/qs-smartphone-d11-frame.js` works that out (folded or open, dragged, resized). Copy it to
`qs-smartphone/web/build/d11-frame.js`, add `<script src="./d11-frame.js"></script>` at the end of the `<body>` of
`web/build/index.html`, and put this in one of its open client files:

```lua
RegisterNUICallback('d11Frame', function(data, cb)
    TriggerEvent('d11:phoneFrame', type(data) == 'table' and data.left or false)
    cb('ok')
end)
```

## Turbo and nitrous

whip_autos keeps both as whip_core vehicle stats (`boost` and `nitro`), so d11_hud needs nothing from whip_autos
itself. The driver's **live** boost, though, is a number whip_autos hands only to whip_core's own gauge, and whip_core
has no export for it. Two ways:

- **With the patch** in `whip_core-patches/` (one export, `GetVehicleStatReading`, read only): the turbo gauge shows
  exactly what whip_autos simulates, the same psi WHIP's own dial would show, and nitrous drains smoothly.
- **Without it** it still works: the nitrous arc follows the bottle as whip_core holds it (a step behind while it
  burns), and the turbo arc follows GTA's own turbo part, which whip_autos fits with every stage, scaled to the
  stage's psi: the same spool and blow-off, not the same number. With a passenger in the car it is exact either way.

```
cd resources
patch -p1 < whip_core-vehicle-stat-reading-d11.patch
```

Restart whip_core after applying it.

## For developers

```lua
-- action hints, client side: up to six rows, priority 0-100 (default 50); cleared when your resource stops
exports.d11_hud:SetHints('vehicle-access', {
    { key = 'E', label = 'Open the boot' },
    { command = 'my_command', label = 'Do the thing' },   -- shows the key the player bound
}, 60)
exports.d11_hud:ClearHints('vehicle-access')
```

Texts are in `ui/locales.js` (the Portuguese text is the key; one map per language) and in the Lua files as
`L(english, portuguese)`.

## Requirements

- whip_core 1.0.1 or newer; this version is made for **1.6.4** (both optional patches apply to it as is).
- Optional: whip_autos (turbo and nitrous), whip_gunny (ammo), whip_fuel (fuel), whip_voice (radio).

## Changelog

- **1.3.0**: new look: status bars and rings, sharper speedometer, voice and radio together above the bars, no box behind
  the street name. Round minimap 15% bigger and lighter, with the optional `whip_core-radar-d11.patch`. The right-hand
  side makes room for an open phone. The compass ring and the heading in degrees are gone: the way you face is under
  the map.
- **1.2.1**: checked against whip_core 1.6.4. Nothing in the HUD changed: `whip_core-vehicle-stat-reading-d11.patch`
  applies to a stock 1.6.4 unchanged, and 1.6.4's new `GetVehicleRevRange` export does not replace it (the HUD reads the
  rev needle from `GetVehicleCurrentRpm`, already 0..1). d11_hud registers no prompt, so 1.6.4's shared prompts change
  nothing here.
- **1.2.0**: radio indicator under the voice circle (whip_voice: off/on, frequency, speaker); checked against whip_core
  1.6.3, and the whip_core patch applies to 1.6.3 unchanged.
- **1.1.0**: the WHIP layer goes into d11_theme by itself (no line to uncomment).
- **1.0.4**: says when d11_theme's `theme.css` does not import the WHIP layer yet.
- **1.0.3**: status pills grow with their label.

## License

MIT (see `LICENSE`). `whip_core-patches/` changes whip_core and is under whip_core's own license (LGPL-3.0).

## Credits

- Fonts in `ui/fonts`: Quantico (Andrea Herstowski) and Geist (Vercel), both under the SIL Open Font License.
- Built on WHIP by Whippy and the WHIP contributors.
