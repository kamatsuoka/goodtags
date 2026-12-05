# iOS Deployment Automation

This directory contains scripts to automate the iOS app deployment process.

## Quick Start

### One-Command Deployment

```bash
yarn ios:deploy
```

This will:

1. ✅ Bump the build number automatically
2. ✅ Clean previous builds
3. ✅ Install CocoaPods dependencies
4. ✅ Archive the app
5. ✅ Export and upload to App Store Connect

## Available Scripts

### 1. Deploy to TestFlight (Recommended)

```bash
yarn ios:deploy
```

This automatically:

- Bumps `CURRENT_PROJECT_VERSION` (iOS build number)
- Syncs `MARKETING_VERSION` from package.json
- Builds and uploads to TestFlight

### 2. Bump Package Version (Infrequent)

```bash
# Patch version (4.0.1 → 4.0.2)
yarn package:bump patch

# Minor version (4.0.1 → 4.1.0)
yarn package:bump minor

# Major version (4.0.1 → 5.0.0)
yarn package:bump major
```

This only updates `package.json` version.

### 3. Manually Bump iOS Version (Rare)

```bash
yarn ios:bump
```

This syncs the marketing version from package.json to iOS and bumps the build number.
Normally you don't need this since `ios:deploy` does it automatically.

## Upload to App Store Connect

`deploy/ExportOptions.plist` sets `destination` to `upload`, so the export step signs the
build and uploads it directly, using the Apple ID signed into Xcode (Xcode → Settings →
Accounts). No API key is needed, and no IPA is written locally. The build shows up in
TestFlight once App Store Connect finishes processing it.

The export prints `Upload Symbols Failed` warnings for `React.framework`,
`ReactNativeDependencies.framework` and `hermesvm.framework`. These are expected: React
Native ships them prebuilt without dSYMs. They don't affect the upload; crash reports just
won't be symbolicated inside those frameworks.

### Manual upload

If the upload fails, the archive is still in Xcode → Window → Organizer → Archives.
Select it and click **Distribute App**. Don't re-run `yarn ios:deploy` for this: it would
bump the build number again.

## Troubleshooting

### Build Fails

1. **Clean build folders:**

   ```bash
   cd ios
   rm -rf build/
   rm -rf ~/Library/Developer/Xcode/DerivedData/goodtags-*
   ```

2. **Reinstall pods:**
   ```bash
   cd ios
   bundle exec pod deintegrate
   bundle exec pod install
   ```

### Signing Issues

1. Make sure you're logged into Xcode with your Apple ID:
   - Xcode → Settings → Accounts

2. Check your provisioning profiles:
   - Xcode → Settings → Accounts → Your Apple ID → Manage Certificates

3. In the project settings, ensure "Automatically manage signing" is enabled

### Upload Fails

If the upload fails, the script stops with the xcodebuild exit status. Upload the archive
from Xcode's Organizer (see [Manual upload](#manual-upload)).

## Workflow Example

### Regular Build (Most Common)

```bash
# Deploy with auto-incremented build number
yarn ios:deploy
```

This is what you'll do most of the time - it bumps the iOS build number and uploads to TestFlight.

### Releasing a New Marketing Version

```bash
# 1. Bump marketing version in package.json (e.g., 4.0.1 → 4.0.2)
yarn package:bump patch

# 2. Deploy (build number bumped, version synced from package.json)
yarn ios:deploy
```

Do this when you want to change the public-facing version number.

## What Gets Modified

- `package.json` - version field (only if using `--bump`)
- `ios/goodtags.xcodeproj/project.pbxproj`:
  - `MARKETING_VERSION` (e.g., "4.0.1") - only if using `--bump`
  - `CURRENT_PROJECT_VERSION` (e.g., "104" → "105") - always

## Tips

1. **Always test locally first** before deploying
2. **Commit version bumps** to git after deployment
3. **Tag releases** in git:
   ```bash
   git tag -a v4.0.2 -m "Version 4.0.2"
   git push origin v4.0.2
   ```
4. Use **TestFlight** for beta testing before production release
