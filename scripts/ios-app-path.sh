#!/bin/bash
# Print the path of the built goodtags.app for a configuration.
#
# Builds go to Xcode's default DerivedData (shared with the Xcode IDE), whose
# folder name includes a hash, so ask xcodebuild where the product lives
# instead of hardcoding it.
#
# usage: ios-app-path.sh [Debug|Release] [sdk]
#   sdk defaults to iphonesimulator

set -euo pipefail

CONFIGURATION="${1:-Debug}"
SDK="${2:-iphonesimulator}"
cd "$(dirname "$0")/.."

xcodebuild -workspace ios/goodtags.xcworkspace -scheme goodtags \
  -configuration "$CONFIGURATION" -sdk "$SDK" -showBuildSettings -json 2>/dev/null |
  python3 -I -c '
import json, sys
for t in json.load(sys.stdin):
    s = t["buildSettings"]
    if s.get("WRAPPER_EXTENSION") == "app":
        print(s["BUILT_PRODUCTS_DIR"] + "/" + s["FULL_PRODUCT_NAME"])
        break
else:
    sys.exit("error: no app target found in build settings")
'
