"""Build the drag-and-drop disk image from the signed Tauri app bundle."""

import argparse
import json
import plistlib
import subprocess
import tempfile
from pathlib import Path

from dmgbuild import build_dmg


def main():
    resources = Path(__file__).resolve().parent
    bundles = resources.parent / "target" / "release" / "bundle"
    config = json.loads((resources.parent / "tauri.conf.json").read_text(encoding="utf-8"))
    product = config["productName"]
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--app", type=Path, default=bundles / "macos" / f"{product}.app")
    parser.add_argument("--output", type=Path)
    args = parser.parse_args()

    app = args.app.resolve()
    with (app / "Contents" / "Info.plist").open("rb") as metadata:
        info = plistlib.load(metadata)
    if app.stem != product or info["CFBundleName"] != product or info["CFBundleDisplayName"] != product:
        parser.error(f"Expected an app named {product}.app. Rebuild the app before packaging.")
    executable = app / "Contents" / "MacOS" / info["CFBundleExecutable"]
    arch = subprocess.check_output(["/usr/bin/lipo", "-archs", executable], text=True).strip()
    if arch != "arm64":
        parser.error(f"Expected an Apple Silicon app bundle, got {arch}.")
    subprocess.run(["/usr/bin/codesign", "--verify", "--deep", "--strict", app], check=True)
    name = f"{product}_{info['CFBundleShortVersionString']}_aarch64.dmg"
    output = (args.output or bundles / "dmg" / name).resolve()
    if output.suffix.lower() != ".dmg":
        parser.error("Output must have the .dmg extension.")
    output.parent.mkdir(parents=True, exist_ok=True)

    guide_name = "Install Guide.html"
    settings = {
        "symlinks": {"Applications": "/Applications"},
        "hide_extensions": [guide_name],
        "icon_locations": {app.name: (180, 130), "Applications": (540, 130), guide_name: (360, 290)},
        "window_rect": ((100, 100), (720, 448)),
        "icon_size": 112,
        "grid_spacing": 196,
        "text_size": 16,
        "format": "UDZO",
    }

    with tempfile.TemporaryDirectory(prefix=".dmg-", dir=output.parent) as staging:
        candidate = Path(staging) / output.name
        guide = Path(staging) / guide_name
        guide.write_bytes((resources / "install-guide.html").read_bytes())
        subprocess.run(["/usr/bin/swift", resources / "render-background.swift", guide], check=True)
        # dmgbuild combines the 1x and 2x files into a multi-resolution TIFF.
        settings["background"] = str(Path(staging) / "background.png")
        settings["files"] = [str(app), str(guide)]
        build_dmg(str(candidate), f"{product} → Applications", settings=settings)
        subprocess.run(["/usr/bin/hdiutil", "verify", "-quiet", candidate], check=True)
        image = plistlib.loads(subprocess.check_output([
            "/usr/bin/hdiutil", "attach", "-readonly", "-nobrowse", "-noautoopen", "-plist", candidate
        ]))
        mount = next(entry for entry in image["system-entities"] if "mount-point" in entry)
        try:
            root = Path(mount["mount-point"])
            if (root / guide_name).read_bytes() != (resources / "install-guide.html").read_bytes():
                raise RuntimeError("The installation guide failed verification.")
            if (root / "Applications").readlink() != Path("/Applications"):
                raise RuntimeError("The Applications shortcut is invalid.")
            bundled = root / app.name / "Contents" / "Resources"
            if (bundled / "LICENSE").read_bytes() != (resources.parents[1] / "LICENSE").read_bytes():
                raise RuntimeError("The app license failed verification.")
            locales = resources.parent / "macos"
            for source in locales.glob("*.lproj/InfoPlist.strings"):
                relative = source.relative_to(locales)
                if (bundled / relative).read_bytes() != source.read_bytes():
                    raise RuntimeError(f"The bundled {relative} failed verification.")
            subprocess.run([
                "/usr/bin/codesign", "--verify", "--deep", "--strict",
                root / app.name,
            ], check=True)
        finally:
            subprocess.run(["/usr/bin/hdiutil", "detach", mount["dev-entry"]], check=True)
        candidate.replace(output)
    print(output)


if __name__ == "__main__":
    main()
