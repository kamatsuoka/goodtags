#!/bin/bash
# Open the app that displays booted iOS simulators, for the selected Xcode.
#
# Xcode 27 replaced Simulator.app with Device Hub (com.apple.dt.Devices), so
# `open -a Simulator` fails there. Pick whichever app the selected Xcode ships
# and open only that one. Never fails the caller: simulators run fine headless,
# the window is only for watching.
#
# usage: open-simulator-viewer.sh [udid]
#   udid: passed to Simulator.app to select that device (Device Hub shows all
#         booted devices)

UDID="${1:-}"
DEV_DIR="$(xcode-select -p)" # e.g. /Applications/Xcode.app/Contents/Developer
DEVICE_HUB="${DEV_DIR}/../Applications/DeviceHub.app"
SIMULATOR="${DEV_DIR}/Applications/Simulator.app"

if [ -d "$DEVICE_HUB" ]; then
  open "$DEVICE_HUB" && exit 0
elif [ -d "$SIMULATOR" ]; then
  if [ -n "$UDID" ]; then
    open "$SIMULATOR" --args -CurrentDeviceUDID "$UDID" && exit 0
  else
    open "$SIMULATOR" && exit 0
  fi
else
  echo "note: no Device Hub or Simulator.app in ${DEV_DIR}/.." >&2
fi

echo "note: simulator is running headless" >&2
exit 0
