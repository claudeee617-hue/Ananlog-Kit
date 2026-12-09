# AnalogKit

[![CI](https://github.com/claudeee617-hue/Ananlog-Kit/actions/workflows/ci.yml/badge.svg)](https://github.com/claudeee617-hue/Ananlog-Kit/actions/workflows/ci.yml)
[![Python](https://img.shields.io/badge/python-3.9%2B-blue)](https://www.python.org/)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

**A dependency-free Python toolkit for analog-electronics and power-electronics calculations.**

AnalogKit provides calculations for MOSFET/BJT bias points, DC-DC converter sizing, op-amp circuits, passive filters, SI units, and E-series component selection.

> **Alpha (0.1.0).** This is educational and preliminary design software—not a SPICE simulator or safety-certified design tool.

## Dashboard

The [IoT Lab dashboard](./iot-lab/) is now a full learning hub (single static file, no build step):

- **Home** with progress ring, lab of the day, roadmap, six guided learning paths, achievements and a safety checklist.
- **Lab library** with search and filters (status, month, topic, level) for all 36 labs. Labs open in an in-page viewer with previous/next and a "mark done" toggle.
- **Toolkit** with calculators (Ohm's law, LED resistor, voltage divider + ADC, RC filter, 555 astable, PWM, battery life), a resistor colour-code decoder, a glossary and a 12-question quiz.
- **Command palette** (`Ctrl/Cmd + K`, or `/`) to jump to any lab, tool or page, plus shareable `#/labs/<id>` links.
- Progress and quiz scores are stored only in the visitor's browser (`localStorage`); there are no accounts or servers.

## Robotics Classroom Bench

The IoT Lab also includes a full [Robotics Classroom Bench](./iot-lab/robotics-classroom-bench.html) with **36 interactive component labs**. It covers beginner circuits, ESP32-S3 and Arduino boards, motor drivers, sensors, displays, wireless modules, and battery electronics. Each lab includes an isometric workbench, component callouts, assembly actions, simulated fault scenarios, adjustable controls, and guided tutorials.

This is a browser-based educational simulation. It does not replace physical measurements, datasheet checks, or safe hardware validation. The sketch upload steps in the bench are instructional simulations—not a compiler or a physical upload to an unconnected board.

## AnalogKit IoT & Robotics Workbench

**[Open the live IoT Lab](./iot-lab/)** — a redesigned engineering dashboard with an isometric circuit canvas, component cabinet, virtual wiring, sensor controls, signal traces, telemetry, and serial-style monitoring. Load smart-room, parking, or greenhouse experiments; save sessions in the browser; import and export project JSON.

The workbench is paired with a **Firmware Runtime** view that embeds [esp32sim](https://github.com/mikroverk/esp32sim), an MIT-licensed WebAssembly emulator for running compatible, already-compiled ESP32 firmware images in a browser. The runtime is external to this repository and runs firmware in the visitor's browser. Chip and peripheral support varies; ESP32-S3 is the upstream mature target, while ESP32-P4 is still draft. See [Firmware Runtime notes](./iot-lab/FIRMWARE_RUNTIME.md) and [third-party notices](./THIRD_PARTY_NOTICES.md).

The separate [Robotics Classroom Bench](./iot-lab/robotics-classroom-bench.html) preserves the full **36 interactive component labs** with guided lessons and fault scenarios. The optional [ESP32 USB bridge](./firmware/benchbridge.ino) can toggle three example outputs on physical hardware; it is not a general-purpose firmware uploader. All simulations require independent physical validation before hardware use.

## Features

| Area | Capabilities |
|---|---|
| MOSFET | Square-law model, region detection, common-source bias, small-signal gain |
| BJT | Divider bias, active/saturation handling, stability factor, hybrid-pi parameters |
| Converters | Buck, boost, and inverting buck-boost sizing in CCM |
| Op-amps | Inverting, non-inverting, summing and difference amplifiers; GBW/slew limits |
| Filters | RC/RL cutoff, LC resonance, RLC Q, first-order response |
| E-series | E3–E96 values, nearest/floor/ceil and resistor-ratio selection |
| Units | SI-prefix parsing/formatting and series/parallel resistance |
| Interfaces | Python API and CLI |

The complete source, tests, examples, packaging metadata and initial CI definitions are provided in **[analogkit.zip](./analogkit.zip)**.

## Quick start

Download and extract [analogkit.zip](./analogkit.zip). Open a terminal inside the extracted `analogkit` folder:

```bash
python -m pip install -e ".[dev]"
python -m pytest -q
```

Example CLI:

```bash
analogkit buck --vin 12 --vout 5 --iout 2 --fsw 500k
```

Example Python:

```python
import analogkit as ak

mos = ak.MOSFET(k="1m", vth=1.0)
bias = ak.cs_bias(mos, vdd=10, rd="6k", rs="3k", vg=4)
print(bias.region, bias.id, bias.av)

design = ak.boost(vin=5, vout=12, iout="500m", fsw="1meg", eta=0.9)
print(design.inductance_std, design.capacitance_std)
```

## Assumptions and limitations

- MOSFET uses a long-channel square-law model; short-channel effects, parasitics and switching losses are not modelled.
- BJT uses simplified junction-voltage assumptions and small-signal approximations.
- Converter sizing assumes ideal components and continuous conduction mode (CCM), with an optional efficiency adjustment. It does not replace loop compensation, transient, thermal, EMI or component-stress analysis.
- Op-amp and filter calculations are idealized analytical models.

Always verify equations, component ratings, thermal margins, stability and hardware behaviour against authoritative datasheets and independent engineering analysis. Do not use AnalogKit as the sole basis for safety-critical or production decisions.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) and [SECURITY.md](SECURITY.md). Bug reports and feature ideas are welcome through GitHub Issues.

## Roadmap

- Discontinuous-conduction-mode converter calculations
- Diode and Zener models
- Sallen-Key and multiple-feedback active filters
- Common-drain/common-gate and common-collector/common-base stages
- Differential pairs and current mirrors
- Optional Bode-plot export and JSON CLI output

## License

MIT. See [LICENSE](LICENSE).
