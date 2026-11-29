#!/bin/bash
# Open the app that displays booted iOS simulators.
#
# Xcode 27 replaced Simulator.app with Device Hub (com.apple.dt.Devices), so
# `open -a Simulator` fails there. Try Device Hub first, then fall back to
# Simulator.app for older Xcode. Never fails the caller: simulators run fine
# headless, the window is only for watching.
#
# usage: open-simulator-viewer.sh [udid]
#   udid: passed to Simulator.app to select that device (Device Hub shows all
#         booted devices)

UDID="${1:-}"

if open -b com.apple.dt.Devices 2>/dev/null; then
  exit 0
fi

if [ -n "$UDID" ]; then
  open -a Simulator --args -CurrentDeviceUDID "$UDID" 2>/dev/null && exit 0
else
  open -a Simulator 2>/dev/null && exit 0
fi

echo "note: couldn't open Device Hub or Simulator.app; simulator is running headless" >&2
exit 0
