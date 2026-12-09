# AnalogKit Firmware Runtime

AnalogKit's dashboard has two deliberately separate execution modes.

## 1. Interactive teaching bench

The main Workbench page models sensor inputs, device connections, telemetry and simple preset rules in browser JavaScript. It is useful for learning signal flow and testing the dashboard's virtual scenarios.

It does **not** compile Arduino source, execute arbitrary C/C++, run ESP-IDF or reproduce full electrical physics. The sketch editor is a reference example, not an executable compiler.

## 2. Real firmware image runner

The Firmware Runtime view embeds the open-source [esp32sim](https://github.com/mikroverk/esp32sim) WebAssembly application from:

- Runtime page: https://mikroverk.github.io/esp32sim/run.html?wasm&plain
- Source: https://github.com/mikroverk/esp32sim
- Browser build notes: https://github.com/mikroverk/esp32sim/blob/main/docs/wasm.md
- Upstream revision referenced during integration: `8dcd53af5cbbe26397c8e7565c76733463dbd0bf`
- Licence: MIT. See [THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md).

The emulator runs its WebAssembly machine in a browser Web Worker and accepts firmware files selected from the visitor's computer. Firmware is not uploaded to AnalogKit's Vercel deployment by this integration. The runtime itself is served from the upstream project's GitHub Pages origin; it is not yet vendored or self-hosted by AnalogKit.

### Firmware preparation

The simulator boots a flash image through the chip's ROM and second-stage bootloader. Build and merge the firmware using the toolchain for the target chip before opening Firmware Runtime.

For an ESP-IDF application, the general build flow is:

```bash
idf.py set-target esp32s3
idf.py build
idf.py merge-bin
```

Then select the matching chip/board in the Firmware Runtime and supply the files requested by that page. Depending on the target and boot flow, this can include the chip ROM ELF, bootloader, partition table, application image, and optional application ELF for symbol names. Follow the upstream page's prompts for the selected chip.

Arduino users must first compile the sketch to a compatible ESP32 firmware image using an appropriate Arduino/ESP-IDF toolchain; the browser runtime is not an Arduino IDE and does not compile source code.

### Chip support boundary

The upstream project currently marks ESP32-S3 as its mature target. Classic ESP32 is early; ESP32-C3, C6, P4 and S31 are draft targets. Peripheral coverage differs by chip and board. In particular, ESP32-P4 should be treated as experimental in this integration until the upstream project marks it mature and the exact peripherals used by an application are covered.

The runtime's virtual Wi-Fi and peripheral models are not a guarantee of radio certification, cycle-accurate board behaviour, or full compatibility with every ESP-IDF component. Confirm important results on the physical target.

## 3. Local bridge to a physical development board

The optional Web Serial button connects to the companion `firmware/benchbridge.ino` sketch. That sketch accepts only:

```
OUT,<led 0|1>,<buzzer 0|1>,<relay 0|1>
```

It toggles three example low-voltage logic outputs; it does not flash arbitrary firmware or stream virtual sensor values into a physical board. Use a board-specific pinout and suitable driver stages. ESP32 GPIO is 3.3 V logic; never connect 5 V signals or loads directly to GPIO.

## 4. Dashboard / lesson bench

The main dashboard includes the virtual component workbench and an interactive Assembly Studio. The studio provides an isometric ESP32-class board illustration, selectable component callouts, orbit/exploded/trace views, a four-step assembly sequence, explanatory fault injection, a structural topology check, and guided classroom missions.

The studio model is illustrative rather than a manufacturer-specific PCB layout. Its fault scenarios do not alter firmware execution or damage hardware. Its topology check is not an electrical ERC, circuit solver, or proof of physical connectivity.

Project save uses browser-local storage. JSON export creates a portable project description. There is no cloud account sync or server-side circuit storage in this release.
