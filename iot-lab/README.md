# AnalogKit IoT & Robotics Workbench

A browser-based electronics learning environment with three separate experiences:

1. **Workbench** — a paper-and-ink engineering dashboard with an isometric ESP32-style board, component cabinet, modules, virtual wires, sensor controls, output rules, telemetry, a temperature signal trace, serial-style event log, and project import/export.
2. **Firmware Runtime** — embeds the external [esp32sim WebAssembly emulator](https://github.com/mikroverk/esp32sim), allowing compatible compiled ESP32 firmware images to execute in a browser Worker.
3. **Robotics Classroom Bench** — the full 36-lab interactive reference with animated assembly, component callouts, adjustable controls, fault injection, and guided lessons.

## Open locally

Open `index.html` in a modern browser for the virtual Workbench. The Firmware Runtime uses an external WebAssembly emulator and requires a network connection. Some browser capabilities such as Web Serial require HTTPS and Chromium-based browsers.

## Workbench components

- Controller profiles: ESP32-P4, ESP32-S3, ESP32-C3, Arduino Uno, Raspberry Pi Pico.
- Inputs: DHT22, PIR, HC-SR04, LDR, soil moisture, potentiometer, push button, MQ-2.
- Outputs: LED, servo, buzzer, OLED, relay-driver input, RGB LED.
- Power/passive examples: battery pack and resistor.
- Up to six virtual modules at once, automatic board-to-module virtual connections, and manual module-to-module connections.
- Smart-room, parking-assist and greenhouse presets.
- Live sensor controls, telemetry, a temperature trace, and serial-style event logging.
- Browser-local save/restore; JSON project import and export.

**Important:** the interactive Workbench models sensor inputs and deterministic control rules in JavaScript. The sketch editor is an illustrative starter listing. The editor does not compile, interpret or execute arbitrary Arduino C++/MicroPython. Pin labels are reference examples, not verified pinouts for every board revision.

## Firmware Runtime

See [FIRMWARE_RUNTIME.md](FIRMWARE_RUNTIME.md) for build flow, firmware file requirements, chip support status and limitations.

The embedded runtime is served from the upstream project’s GitHub Pages host and runs separately from AnalogKit. Firmware is selected locally in the upstream browser page; it is not uploaded to AnalogKit by this integration. The emulator is not bundled into this repository.

The upstream documentation lists ESP32-S3 as its mature target. Classic ESP32 is early; ESP32-C3/C6/P4/S31 are draft. Support differs by peripheral and board. Treat P4 as experimental and validate on physical hardware.

## Physical USB bridge

The optional Web Serial button connects to [`firmware/benchbridge.ino`](../firmware/benchbridge.ino). Flash this sketch to a compatible ESP32 first. It accepts a limited `OUT,<led>,<buzzer>,<relay>` serial command and toggles GPIO 2, GPIO 25 and GPIO 26. It does not upload sketches, read physical sensors, or run the browser's virtual logic as firmware.

ESP32 GPIO uses 3.3 V logic. Do not connect 5 V signals or loads directly to GPIO. Use suitable driver stages and independently verify current, voltage, thermal and mechanical safety.

## 36-lab manual

Open [`robotics-classroom-bench.html`](robotics-classroom-bench.html) for the self-contained classroom bench.

## Project files

- Save: local browser storage, restored at the next visit in the same browser profile.
- Import / Export: JSON portable project description.
- No cloud account sync or server-side circuit storage is included in this release.

## Attribution

The Firmware Runtime embeds [`mikroverk/esp32sim`](https://github.com/mikroverk/esp32sim). See [`../THIRD_PARTY_NOTICES.md`](../THIRD_PARTY_NOTICES.md).

## Interactive Assembly Studio

The main dashboard now includes an isometric Assembly Studio with selectable board-component callouts, orbit and exploded-layer views, a trace-view toggle, and a four-stage strip/place/solder/power sequence. It also includes four explanatory fault-injection scenarios, a simple workbench topology check, and guided smart-room, parking-assist, and greenhouse missions.

These are browser-side teaching visualizations. The Assembly Studio is not a manufacturer-accurate board model, electrical design-rule checker, circuit-physics solver, or firmware execution engine. Use the separate Firmware Runtime for supported compiled firmware images, and validate real circuits on the target hardware.
