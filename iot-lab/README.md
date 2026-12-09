# AnalogKit IoT Lab

A browser-based learning prototype for experimenting with IoT sensor values and actuator logic without purchasing every component.

## Open the lab

Visit the deployed GitHub/Vercel site, or open `index.html` locally in a modern browser. The simulation itself requires no install and no account.

## Additional 3D classroom bench

Open [Robotics Classroom Bench](./robotics-classroom-bench.html) for 37 guided component labs, interactive isometric assembly, component callouts, fault injection, board controls, and tutorial mode.

## Current MVP capabilities

- ESP32 DevKit, Arduino Uno and Raspberry Pi Pico controller profiles (pin labels are illustrative).
- Virtual DHT22, HC-SR04, LDR, PIR, soil, potentiometer, push-button and MQ-2 models.
- Virtual LED, servo, buzzer, OLED, relay and RGB outputs.
- Smart-room, parking and greenhouse presets.
- Interactive sensor inputs, control rules, telemetry, a temperature trend, serial-style event log, local project save and JSON export.

## Simulation boundary

This release simulates sensor inputs and a small set of actuator rules in browser JavaScript. It does **not** compile or execute arbitrary Arduino C++ / MicroPython; it does not yet model electrical networks, timing/peripherals comprehensively, or real Wi-Fi/BLE networks. It is not a replacement for BenchTwin, Wokwi, a SPICE tool, or physical validation. The example sketch is illustrative source for a separate physical build.

## Real ESP32 bridge (optional)

1. Use an ESP32 DevKit with 3.3 V GPIO.
2. Open `firmware/benchbridge.ino` in Arduino IDE and flash it to the board.
3. Open the deployed lab in Chrome or Edge on HTTPS.
4. Choose **Connect real ESP32**, pick the serial port, and allow access.
5. Start a simulation. The bridge sends only the three on-board output states (GPIO 2 LED, GPIO 25 buzzer, GPIO 26 relay input).

The bridge does not read the virtual sensors from physical pins and does not run arbitrary user sketches. Do not connect a load directly to GPIO; use suitable driver stages and independently verify wiring, ratings, and power.

## Project save

Use **Save project** for browser-local storage or **Export JSON** to download a portable project description. This MVP does not yet sync projects to a cloud account.
