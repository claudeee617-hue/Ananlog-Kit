# AnalogKit — Deployed Website Button & Interaction Audit

**Audit date:** 9 December 2026  
**Production site:** https://analogkit-classroom.vercel.app/  
**Robotics Classroom:** https://analogkit-classroom.vercel.app/robotics-classroom-bench.html  
**Audited Git commit:** `b3f235fb250127ec15b4aef2f357fc00ff416d3a`  
**Vercel deployment:** `dpl_CXpEy4PGgriSGv68EJW6qEBGjdhg` — **READY**

## Executive result

**Result: 23 / 23 browser test groups passed — 0 failures.**

The deployed dashboard and 36-lab Robotics Classroom were exercised in real Chromium against the production URL. The final browser run completed with **23 passed, 0 failed**, **0 uncaught page JavaScript errors**, and **0 browser console errors**. The repository's Static Lab CI also passed.

The audit ran at a 1440 × 1000 desktop viewport. Seven screenshots and the machine-readable test results are included in the evidence bundle.

## What was fixed

1. **Wobble slider ID collision in the Robotics Classroom.** The SVG filter and the visible range slider both used `id="wob"`. That made element lookup ambiguous and could route the wobble handler to the SVG filter instead of the input. The SVG filter is now `wobFilter`; the slider keeps the `wob` ID, and its SVG reference uses `url(#wobFilter)`.
2. **Overlapping workbench notifications.** Multiple action toasts could stack and cover the workbench inspector, including its Remove Module control. The toast handler now replaces the previous notification, and the toast container is positioned at the upper-right so it does not sit over the inspector controls.
3. **Invisible workbench feedback.** Save, import/export, reset, copy-sketch and unsupported USB-serial feedback had been written mainly to the Serial pane, which is hidden while the Sketch tab is active. These actions now also show short visible notifications; import success and failure both give feedback.
4. **Project import validation.** Imported JSON is now checked against supported board and scenario values; unknown or controller-only component keys are filtered; device references and wires are validated; the device/wire counts are bounded; and only finite numeric input values are restored.
5. **Project export lifecycle.** The export link is attached to the document before clicking and removed after use; the object URL is revoked after the browser has had time to start the download.
6. **Repeatable browser regression coverage.** A Playwright/Chromium audit and a GitHub Actions workflow now exercise the deployed website on relevant commits, capturing screenshots and a JSON result file.

## Test coverage and results

| # | Area exercised | Result |
|---:|---|:---:|
| 1 | Production Home page load and duplicate-ID check | PASS |
| 2 | Top navigation: Home, Workbench, Lab Library, Toolkit and Firmware | PASS |
| 3 | Command palette button, keyboard shortcut, search, selection and Escape | PASS |
| 4 | Home dashboard cards and Continue CTA | PASS |
| 5 | Every Home learning-path, roadmap, lab-of-the-day and quick-link navigation button | PASS |
| 6 | Progress export download and reset | PASS |
| 7 | Lab Library search, filters, status tabs, clear and completion toggle | PASS |
| 8 | In-page lab viewer: open, mark done, previous, next and close | PASS |
| 9 | All 7 toolkit calculators: input, result and reset | PASS |
| 10 | Resistor colour decoder: 4-band, 5-band, selectors and reverse decode | PASS |
| 11 | Glossary search | PASS |
| 12 | 12-question quiz: answer, next, result and retry | PASS |
| 13 | Workbench parts cabinet, search, category, board profile and sensor control | PASS |
| 14 | Workbench sidebar families, 3 presets, theme toggle and console clear | PASS |
| 15 | Workbench wiring, module selection/removal and simulation run/pause | PASS |
| 16 | Workbench save, visible Import button, export, tabs, copy, USB modal and reset | PASS |
| 17 | Assembly Studio: orbit, exploded view, trace view, probe, all stages and reset | PASS |
| 18 | Assembly Studio: fault injection/clear, integrity check and all 3 missions | PASS |
| 19 | Firmware Runtime view and external runner link | PASS |
| 20 | All 36 Robotics Classroom figure-navigation buttons | PASS |
| 21 | Every lab's sliders, fault buttons, Repair All and assembly actions | PASS |
| 22 | ESP32 teaching upload flow, tutorial controls, rotation, labels, colours, sound/effects, wobble slider and copy code | PASS |
| 23 | No uncaught browser page JavaScript exceptions | PASS |

### Browser and CI records

- **Browser Interaction Audit:** https://github.com/claudeee617-hue/Ananlog-Kit/actions/runs/48305616155 — completed successfully.
- **Static Lab CI:** https://github.com/claudeee617-hue/Ananlog-Kit/actions/runs/48305616309 — completed successfully.
- **Final source commit:** https://github.com/claudeee617-hue/Ananlog-Kit/commit/b3f235fb250127ec15b4aef2f357fc00ff416d3a
- **Vercel deployment:** https://vercel.com/aniket1251100415-7109/analogkit-classroom/CXpEy4PGgriSGv68EJW6qEBGjdhg

## Visual inspection

The Chromium run saved these screenshots:

- `01-home.png` — Learning Hub home.
- `02-library.png` — Lab Library and filtered results.
- `03-colour-tool.png` — Resistor colour decoder.
- `04-quiz.png` — Quiz.
- `05-workbench.png` — Workbench and Assembly Studio; the transient toast is now away from the inspector controls.
- `06-firmware.png` — Firmware Runtime page.
- `07-manual.png` — Robotics Classroom with figure, action buttons, board, controls, repair and code panels.

## Scope and limitations

- The live browser suite used Chromium on a desktop-sized viewport. This is not a full cross-browser, mobile-device, assistive-technology or real-device QA certification.
- The Firmware Runtime page and its upstream runner link were checked for loading/presence. The audit did **not** compile a user sketch or boot an uploaded firmware image in the emulator.
- The USB connection modal was opened and closed, but no physical ESP32 serial port was connected. USB serial hardware behaviour therefore remains unverified.
- The manual's Upload action is a teaching simulation in the browser; the audit did not upload firmware to physical hardware.
- The current repository/dashboard catalog contains **36 unique manual labs**. This report uses the verified current count rather than the older 37-lab wording.

## Evidence

The companion evidence archive contains the seven screenshots, the final `browser-audit.json`, and the import test fixture. The reusable Playwright runner is committed at [`iot-lab/browser-audit.mjs`](https://github.com/claudeee617-hue/Ananlog-Kit/blob/main/iot-lab/browser-audit.mjs), with its workflow at [`.github/workflows/browser-audit.yml`](https://github.com/claudeee617-hue/Ananlog-Kit/blob/main/.github/workflows/browser-audit.yml). The GitHub Actions run retains the uploaded `analogkit-browser-audit` artifact for 14 days.
