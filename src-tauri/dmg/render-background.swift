import AppKit
import ImageIO
import UniformTypeIdentifiers

// Called by build.py with a temporary copy of the guide. Finder draws every label.
let guide = URL(fileURLWithPath: CommandLine.arguments[1])
let output = guide.deletingLastPathComponent()
let width = 720
let height = 420
let colorSpace = CGColorSpace(name: CGColorSpace.sRGB)!
let bitmapInfo = CGImageAlphaInfo.noneSkipLast.rawValue
func color(_ rgb: UInt32, opacity: CGFloat = 1) -> CGColor {
    CGColor(
        colorSpace: colorSpace,
        components: [
            CGFloat((rgb >> 16) & 0xff) / 255,
            CGFloat((rgb >> 8) & 0xff) / 255,
            CGFloat(rgb & 0xff) / 255,
            opacity,
        ]
    )!
}

func point(_ x: CGFloat, _ y: CGFloat) -> CGPoint {
    CGPoint(x: x, y: CGFloat(height) - y)
}

func roundedRect(
    x: CGFloat, y: CGFloat, width: CGFloat, height boxHeight: CGFloat, radius: CGFloat
) -> CGPath {
    CGPath(
        roundedRect: CGRect(x: x, y: CGFloat(height) - y - boxHeight, width: width, height: boxHeight),
        cornerWidth: radius,
        cornerHeight: radius,
        transform: nil
    )
}

func gradient(_ colors: [CGColor], stops: [CGFloat]) -> CGGradient {
    CGGradient(colorsSpace: colorSpace, colors: colors as CFArray, locations: stops)!
}

func drawBackground(scale: Int) throws {
    let context = CGContext(
        data: nil,
        width: width * scale,
        height: height * scale,
        bitsPerComponent: 8,
        bytesPerRow: 0,
        space: colorSpace,
        bitmapInfo: bitmapInfo
    )!

    context.scaleBy(x: CGFloat(scale), y: CGFloat(scale))

    func fillGradient(
        _ path: CGPath, colors: [CGColor], from start: CGPoint, to end: CGPoint
    ) {
        context.saveGState()
        context.addPath(path)
        context.clip()
        context.drawLinearGradient(gradient(colors, stops: [0, 1]), start: start, end: end, options: [])
        context.restoreGState()
    }

    func stroke(_ path: CGPath, with ink: CGColor, width: CGFloat = 1) {
        context.addPath(path)
        context.setStrokeColor(ink)
        context.setLineWidth(width)
        context.strokePath()
    }

    let indigo: UInt32 = 0x4148b7

    context.drawLinearGradient(
        gradient([color(0xfdfdff), color(0xf0f2fb)], stops: [0, 1]),
        start: point(65, 0),
        end: point(655, CGFloat(height)),
        options: [.drawsBeforeStartLocation, .drawsAfterEndLocation]
    )

    let glow = point(570, 17)
    context.drawRadialGradient(
        gradient([color(0xdbdcff, opacity: 0.54), color(0xdbdcff, opacity: 0)], stops: [0, 1]),
        startCenter: glow,
        startRadius: 0,
        endCenter: glow,
        endRadius: 344,
        options: []
    )

    // Finder supplies the real app and Applications folder icons on these two surfaces.
    for center in [CGFloat(180), CGFloat(540)] {
        let panel = roundedRect(x: center - 110, y: 54, width: 220, height: 178, radius: 23)
        context.saveGState()
        context.setShadow(offset: CGSize(width: 0, height: -4), blur: 13, color: color(0x414867, opacity: 0.08))
        context.addPath(panel)
        context.setFillColor(color(0xffffff))
        context.fillPath()
        context.restoreGState()
        fillGradient(
            panel,
            colors: [color(0xffffff), color(0xf9faff)],
            from: point(center, 54),
            to: point(center, 228)
        )
        stroke(panel, with: color(0xdfe2f3))
    }

    let arrow = CGMutablePath()
    arrow.move(to: point(325, 130))
    arrow.addLine(to: point(395, 130))
    arrow.move(to: point(380, 115))
    arrow.addLine(to: point(395, 130))
    arrow.addLine(to: point(380, 145))
    fillGradient(
        arrow.copy(strokingWithWidth: 5.5, lineCap: .round, lineJoin: .round, miterLimit: 10),
        colors: [color(0x797de2), color(indigo)],
        from: point(322, 130),
        to: point(398, 130)
    )

    let divider = CGMutablePath()
    divider.move(to: point(86, 244))
    divider.addLine(to: point(634, 244))
    stroke(divider, with: color(0xdfe2ef))
    let url = output.appendingPathComponent(scale == 1 ? "background.png" : "background@2x.png")
    let destination = CGImageDestinationCreateWithURL(url as CFURL, UTType.png.identifier as CFString, 1, nil)!
    CGImageDestinationAddImage(
        destination, context.makeImage()!,
        [kCGImagePropertyDPIWidth: 72 * scale, kCGImagePropertyDPIHeight: 72 * scale] as CFDictionary
    )
    if !CGImageDestinationFinalize(destination) {
        throw CocoaError(.fileWriteUnknown)
    }
}

// Keep the help document visually distinct from the two drag targets, regardless
// of which browser is registered to open HTML files on the user's Mac.
let symbol = NSImage(size: NSSize(width: 512, height: 512), flipped: false) { _ in
    let ink = NSColor(srgbRed: 0.255, green: 0.282, blue: 0.718, alpha: 1)
    let circle = NSBezierPath(ovalIn: NSRect(x: 130, y: 78, width: 252, height: 252))
    NSColor.white.setFill()
    circle.fill()
    ink.setStroke()
    circle.lineWidth = 17
    circle.stroke()
    ink.setFill()
    NSBezierPath(ovalIn: NSRect(x: 239, y: 245, width: 34, height: 34)).fill()
    NSBezierPath(
        roundedRect: NSRect(x: 243, y: 126, width: 26, height: 94),
        xRadius: 13, yRadius: 13
    ).fill()
    return true
}

try drawBackground(scale: 1)
try drawBackground(scale: 2)
if !NSWorkspace.shared.setIcon(symbol, forFile: guide.path, options: []) {
    throw CocoaError(.fileWriteUnknown)
}
