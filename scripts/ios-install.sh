#!/bin/bash
set -e

CONFIGURATION="${1:-Debug}"
DEST="${2:-}"

if [ "$DEST" = "device" ]; then
  "$(dirname "$0")/xcodebuild.sh" -configuration "$CONFIGURATION" -destination 'platform=iOS'
else
  SIM="${DEST:-iPhone 17}"
  "$(dirname "$0")/xcodebuild.sh" -configuration "$CONFIGURATION" -destination "platform=iOS Simulator,name=$SIM"
  UDID=$(xcrun simctl list devices | grep "    ${SIM} (" | grep -oE '[0-9A-F-]{36}' | head -1)
  xcrun simctl boot "$UDID" || true
  "$(dirname "$0")/open-simulator-viewer.sh" "$UDID"
  xcrun simctl install "$UDID" "$("$(dirname "$0")/ios-app-path.sh" "$CONFIGURATION")"
  xcrun simctl launch "$UDID" com.fogcitysingers.goodtags
fi
