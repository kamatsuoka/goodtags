#!/bin/bash
set -e

# iOS App Store Deployment Script
# This script automates the entire process of building and uploading to App Store Connect

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
IOS_DIR="$PROJECT_DIR/ios"
SCHEME="goodtags"

# Always refresh the bundled offline DB with the latest validated copy before
# building a release. The refresh validates before overwriting, so a failure (e.g.
# network/CDN issue) leaves the committed bundle intact -- we warn and continue
# rather than block, since the app also updates the DB at runtime.
"$SCRIPT_DIR/../scripts/refresh-bundled-db.sh" ||
  echo "Warning: could not refresh bundled DB; building with the committed copy."
WORKSPACE="$IOS_DIR/goodtags.xcworkspace"
# ExportOptions.plist sets destination=upload, so the export step uploads straight
# to App Store Connect; this folder only receives export logs, never an IPA.
EXPORT_PATH="$IOS_DIR/build/ipa"

# Archive into the Xcode Organizer's date-based folder structure so builds show
# up in Xcode → Window → Organizer → Archives.
ORGANIZER_FOLDER="$HOME/Library/Developer/Xcode/Archives/$(date +%Y-%m-%d)"
# Match Xcode's own naming (e.g. "goodtags 8-1-26, 3.04 PM.xcarchive")
ARCHIVE_NAME="${SCHEME} $(date +%-m-%-d-%y), $(date +%-I.%M\ %p).xcarchive"
ARCHIVE_PATH="$ORGANIZER_FOLDER/$ARCHIVE_NAME"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# No arguments needed - always bumps build number

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}iOS App Store Deployment${NC}"
echo -e "${GREEN}========================================${NC}"

# Step 1: Bump iOS project version (always)
echo -e "\n${YELLOW}Step 1: Bumping iOS project version...${NC}"
node "$SCRIPT_DIR/bump-ios-versions.js"

# Step 2: Clean previous builds
echo -e "\n${YELLOW}Step 2: Cleaning previous builds...${NC}"
# Note: no archive to clean -- each run writes a new timestamped archive into
# the Organizer folder, and old archives are kept there on purpose.
rm -rf "$EXPORT_PATH"
xcodebuild clean \
  -workspace "$WORKSPACE" \
  -scheme "$SCHEME" \
  -configuration Release

# Step 3: Install/update CocoaPods
echo -e "\n${YELLOW}Step 3: Installing CocoaPods dependencies...${NC}"
cd "$IOS_DIR"
# Use the Gemfile's CocoaPods (like `yarn pods`); a bare `pod` may be a different
# install (e.g. Homebrew's) that rewrites every checksum in Podfile.lock.
bundle exec pod install

# Step 4: Archive the app
echo -e "\n${YELLOW}Step 4: Archiving the app (this may take a while)...${NC}"
mkdir -p "$ORGANIZER_FOLDER"
xcodebuild archive \
  -workspace "$WORKSPACE" \
  -scheme "$SCHEME" \
  -configuration Release \
  -archivePath "$ARCHIVE_PATH" \
  -allowProvisioningUpdates \
  CODE_SIGN_STYLE=Automatic \
  | xcpretty || xcodebuild archive \
    -workspace "$WORKSPACE" \
    -scheme "$SCHEME" \
    -configuration Release \
    -archivePath "$ARCHIVE_PATH" \
    -allowProvisioningUpdates \
    CODE_SIGN_STYLE=Automatic

if [ ! -d "$ARCHIVE_PATH" ]; then
  echo -e "${RED}Archive failed!${NC}"
  exit 1
fi

echo -e "${GREEN}✓ Archive created successfully${NC}"

# Step 5: Export and upload to App Store Connect
# With destination=upload (ExportOptions.plist), -exportArchive signs the build and
# uploads it using the Apple ID signed into Xcode. No IPA is written, so success is
# xcodebuild's exit status. Never retry this command: a retry is a second upload.
echo -e "\n${YELLOW}Step 5: Exporting and uploading to App Store Connect...${NC}"
pretty() { if command -v xcpretty >/dev/null; then xcpretty; else cat; fi; }
set +e
xcodebuild -exportArchive \
  -archivePath "$ARCHIVE_PATH" \
  -exportPath "$EXPORT_PATH" \
  -exportOptionsPlist "$SCRIPT_DIR/ExportOptions.plist" \
  -allowProvisioningUpdates | pretty
EXPORT_STATUS=${PIPESTATUS[0]}
set -e

if [ "$EXPORT_STATUS" -ne 0 ]; then
  echo -e "${RED}Export/upload failed (xcodebuild exit $EXPORT_STATUS).${NC}"
  echo -e "The archive is in Xcode → Window → Organizer → Archives; use Distribute App to retry."
  exit 1
fi

echo -e "\n${GREEN}========================================${NC}"
echo -e "${GREEN}Deployment Complete!${NC}"
echo -e "${GREEN}========================================${NC}"
echo -e "Archive: ${ARCHIVE_PATH}"
echo -e "Uploaded to App Store Connect; it appears in TestFlight after processing."
