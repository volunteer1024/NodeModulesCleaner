import AppKit
import CoreText
import ImageIO
import UniformTypeIdentifiers

// Run `swift src-tauri/dmg/render-background.swift` to regenerate the Finder background.
let width = 720
let height = 420
let colorSpace = CGColorSpace(name: CGColorSpace.sRGB)!
let bitmapInfo = CGImageAlphaInfo.noneSkipLast.rawValue
let context = CGContext(
    data: nil,
    width: width,
    height: height,
    bitsPerComponent: 8,
    bytesPerRow: width * 4,
    space: colorSpace,
    bitmapInfo: bitmapInfo
)!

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

func centeredText(_ text: NSAttributedString, atY centerY: CGFloat) {
    let line = CTLineCreateWithAttributedString(text)
    var ascent: CGFloat = 0
    var descent: CGFloat = 0
    let textWidth = CTLineGetTypographicBounds(line, &ascent, &descent, nil)
    context.textMatrix = .identity
    context.textPosition = point((CGFloat(width) - textWidth) / 2, centerY + (ascent - descent) / 2)
    CTLineDraw(line, context)
}

func text(_ string: String, size: CGFloat, weight: NSFont.Weight, ink: UInt32) -> NSAttributedString {
    NSAttributedString(
        string: string,
        attributes: [
            .font: NSFont.systemFont(ofSize: size, weight: weight),
            .foregroundColor: NSColor(cgColor: color(ink))!,
        ]
    )
}

let graphite: UInt32 = 0x1c2034
let muted: UInt32 = 0x535a72
let indigo: UInt32 = 0x4148b7

context.drawLinearGradient(
    gradient([color(0xfdfdff), color(0xf0f2fb)], stops: [0, 1]),
    start: point(65, 0),
    end: point(655, 420),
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

centeredText(text("安装 NodeClean", size: 36, weight: .bold, ink: graphite), atY: 55)
let instruction = NSMutableAttributedString()
instruction.append(text("将 ", size: 17, weight: .medium, ink: muted))
instruction.append(text("NodeClean", size: 17, weight: .semibold, ink: graphite))
instruction.append(text(" 拖到右侧的 ", size: 17, weight: .medium, ink: muted))
instruction.append(text("Applications", size: 17, weight: .semibold, ink: indigo))
instruction.append(text("（应用程序）", size: 17, weight: .medium, ink: muted))
centeredText(instruction, atY: 101)

// Finder supplies the real app and Applications folder icons on these two surfaces.
for center in [CGFloat(180), CGFloat(540)] {
    let panel = roundedRect(x: center - 94, y: 134, width: 188, height: 174, radius: 23)
    context.saveGState()
    context.setShadow(offset: CGSize(width: 0, height: -4), blur: 13, color: color(0x414867, opacity: 0.08))
    context.addPath(panel)
    context.setFillColor(color(0xffffff))
    context.fillPath()
    context.restoreGState()
    fillGradient(
        panel,
        colors: [color(0xffffff), color(0xf9faff)],
        from: point(center, 134),
        to: point(center, 308)
    )
    stroke(panel, with: color(0xdfe2f3))
}

let arrow = CGMutablePath()
arrow.move(to: point(325, 209))
arrow.addLine(to: point(395, 209))
arrow.move(to: point(380, 194))
arrow.addLine(to: point(395, 209))
arrow.addLine(to: point(380, 224))
fillGradient(
    arrow.copy(strokingWithWidth: 5.5, lineCap: .round, lineJoin: .round, miterLimit: 10),
    colors: [color(0x797de2), color(indigo)],
    from: point(322, 209),
    to: point(398, 209)
)

let divider = CGMutablePath()
divider.move(to: point(86, 337))
divider.addLine(to: point(634, 337))
stroke(divider, with: color(0xdfe2ef))
centeredText(
    text("安装完成后，在「应用程序」中打开 NodeClean。", size: 14, weight: .medium, ink: muted),
    atY: 365
)

let output = URL(fileURLWithPath: #filePath)
    .deletingLastPathComponent()
    .appendingPathComponent("background.png")
let destination = CGImageDestinationCreateWithURL(output as CFURL, UTType.png.identifier as CFString, 1, nil)!
CGImageDestinationAddImage(
    destination,
    context.makeImage()!,
    [kCGImagePropertyDPIWidth: 72, kCGImagePropertyDPIHeight: 72] as CFDictionary
)
if !CGImageDestinationFinalize(destination) {
    throw CocoaError(.fileWriteUnknown)
}
