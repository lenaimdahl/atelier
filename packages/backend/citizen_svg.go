package main

import (
	"encoding/base64"
	"fmt"
	"html"
	"math"
	"regexp"
	"strconv"
	"strings"

	assets "github.com/lenaimdahl/atelier/citizen-assets"
)

var partGreen = regexp.MustCompile("(?i)" + assetPartGreen)

func formatNumber(value float64) string {
	return strconv.FormatFloat(math.Round(value*100)/100, 'f', -1, 64)
}

func assetDataURL(path string, greenReplacement string) string {
	svg, err := assets.FS.ReadFile("40c3-creator/" + path)
	if err != nil {
		panic(fmt.Sprintf("missing citizen asset %s: %v", path, err))
	}
	if greenReplacement != "" {
		svg = partGreen.ReplaceAll(svg, []byte(greenReplacement))
	}
	return "data:image/svg+xml;base64," + base64.StdEncoding.EncodeToString(svg)
}

func tintFilter(id, color string, mode tintMode) string {
	if mode == tintFill {
		return `<filter id="` + id + `"><feFlood flood-color="` + color + `" result="tint"/><feComposite in="tint" in2="SourceAlpha" operator="in"/></filter>`
	}
	return `<filter id="` + id + `" color-interpolation-filters="sRGB"><feFlood flood-color="` + color + `" result="tint"/>` +
		`<feBlend in="SourceGraphic" in2="tint" mode="multiply" result="tinted"/><feComposite in="tinted" in2="SourceAlpha" operator="in"/></filter>`
}

func imageElement(href string, b box, fit string, filter string) string {
	element := `<image href="` + href + `" x="` + formatNumber(b.X) + `" y="` + formatNumber(b.Y) +
		`" width="` + formatNumber(b.Width) + `" height="` + formatNumber(b.Height) + `" preserveAspectRatio="` + fit + `"`
	if filter != "" {
		element += ` filter="url(#` + filter + `)"`
	}
	return element + "/>"
}

func decoElements(href string, pieces []decoPiece, filter string) string {
	var builder strings.Builder
	for _, piece := range pieces {
		if piece.crop == nil {
			builder.WriteString(imageElement(href, piece.box, "xMidYMid meet", filter))
			continue
		}
		builder.WriteString(`<svg x="` + formatNumber(piece.X) + `" y="` + formatNumber(piece.Y) + `" width="` + formatNumber(piece.Width) +
			`" height="` + formatNumber(piece.Height) + `" viewBox="` + piece.crop.viewBox + `"`)
		if piece.crop.preserveAspectRatio != "" {
			builder.WriteString(` preserveAspectRatio="` + piece.crop.preserveAspectRatio + `"`)
		}
		builder.WriteString(">")
		builder.WriteString(imageElement(href, box{Width: piece.crop.assetWidth, Height: piece.crop.assetHeight}, "xMidYMid meet", filter))
		builder.WriteString("</svg>")
	}
	return builder.String()
}

const tiltDegrees = -4.0
const tiltScale = 1.05

func tiltPoint(x, y float64) (float64, float64) {
	angle := tiltDegrees * math.Pi / 180
	dx, dy := (x-canvasCenterX)*tiltScale, (y-canvasHeight/2)*tiltScale
	return canvasCenterX + dx*math.Cos(angle) - dy*math.Sin(angle), canvasHeight/2 + dx*math.Sin(angle) + dy*math.Cos(angle)
}

// Hats and hair extend past the canvas, so the viewBox grows to include everything drawn,
// like the SVG download in the citizen lab.
func portraitViewBox(boxes []box, tilted bool) (minX, minY, width, height float64) {
	left, top, right, bottom := math.Inf(1), math.Inf(1), math.Inf(-1), math.Inf(-1)
	for _, b := range boxes {
		corners := [][2]float64{{b.X, b.Y}, {b.X + b.Width, b.Y}, {b.X, b.Y + b.Height}, {b.X + b.Width, b.Y + b.Height}}
		for _, corner := range corners {
			x, y := corner[0], corner[1]
			if tilted {
				x, y = tiltPoint(x, y)
			}
			left, top, right, bottom = math.Min(left, x), math.Min(top, y), math.Max(right, x), math.Max(bottom, y)
		}
	}
	minX = math.Floor(math.Min(0, left))
	minY = math.Floor(math.Min(0, top))
	width = math.Ceil(math.Max(canvasWidth, right) - minX)
	height = math.Ceil(math.Max(canvasHeight, bottom) - minY)
	return minX, minY, width, height
}

func renderCitizenSVG(design citizenDesign) string {
	selection := design.selection()
	layout := computePortraitLayout(selection)
	colors := design.Colors

	bodyColor := colors.Body
	if layout.bodyWhite {
		bodyColor = ""
	}
	decoReplace := ""
	// The picker hides the first palette color for green decos, so it is drawn as the original green.
	if layout.decoTint == tintReplace && colors.Deco != decoDefaultColor && colors.Deco != citizenPalette[0] {
		decoReplace = colors.Deco
	}
	decoFilter := ""
	if layout.decoTint != tintReplace && colors.Deco != decoDefaultColor {
		decoFilter = map[tintMode]string{tintFill: "deco-fill", tintMultiply: "deco-multiply"}[layout.decoTint]
	}
	decoHref := assetDataURL(fmt.Sprintf("Deco/Deco%d.svg", selection.decoID), decoReplace)
	decoIn := func(layer decoLayer) string {
		if layout.decoLayer != layer {
			return ""
		}
		return decoElements(decoHref, layout.decoPieces, decoFilter)
	}

	var content strings.Builder
	bodyFilter := ""
	if layout.bodyWhite {
		bodyFilter = "body-color"
	}
	content.WriteString(imageElement(assetDataURL(fmt.Sprintf("Bodies/Body%d.svg", selection.bodyID), bodyColor), layout.body, "xMidYMid meet", bodyFilter))
	content.WriteString(imageElement(assetDataURL(fmt.Sprintf("Heads/Head%d.svg", selection.headID), ""), layout.head, "none", "head-color"))
	content.WriteString(decoIn(layerBody))
	content.WriteString(imageElement(assetDataURL(fmt.Sprintf("Hair/Hair%d.svg", selection.hairID), ""), layout.hair, "none", "hair-color"))
	content.WriteString(decoIn(layerHead))
	content.WriteString(imageElement(assetDataURL(fmt.Sprintf("Eyes/Eyes%d.svg", selection.eyeID), colors.Eyes), layout.eyes, "xMidYMid meet", ""))
	content.WriteString(decoIn(layerEyes))
	content.WriteString(imageElement(assetDataURL(fmt.Sprintf("Mouths/Mouth%d.svg", selection.mouthID), colors.Mouth), layout.mouth, "xMidYMid meet", ""))
	content.WriteString(decoIn(layerMouth))
	content.WriteString(imageElement(assetDataURL(fmt.Sprintf("Noses/Nose%d.svg", selection.noseID), colors.Nose), layout.nose, "xMidYMid meet", ""))

	if tagText := strings.TrimSpace(design.Tag.Text); tagText != "" {
		naturalWidth := float64(utf16Length(tagText)) * 6.5
		scale := math.Min(1, layout.tag.MaxWidth/naturalWidth)
		fmt.Fprintf(&content,
			`<text x="%s" y="%s" text-anchor="end" fill="%s" font-family="%s" font-size="%s" textLength="%s" lengthAdjust="spacingAndGlyphs" font-weight="bold">%s</text>`,
			formatNumber(layout.tag.X), formatNumber(layout.tag.Y), design.Tag.Color, html.EscapeString(design.Tag.FontFamily),
			formatNumber(11*scale), formatNumber(naturalWidth*scale), html.EscapeString(tagText))
	}

	boxes := []box{layout.body, layout.head, layout.hair, layout.eyes, layout.mouth, layout.nose}
	for _, piece := range layout.decoPieces {
		boxes = append(boxes, piece.box)
	}
	if design.Logo.Style != "none" {
		logoFile := "Logos/Logo.svg"
		if design.Logo.Style == "text" {
			logoFile = "Logos/LogoText.svg"
		}
		logo := logoBox(design.Logo.Style)
		boxes = append(boxes, logo)
		content.WriteString(imageElement(assetDataURL(logoFile, ""), logo, "xMidYMid meet", "logo-color"))
	}

	minX, minY, width, height := portraitViewBox(boxes, design.HardToClassify)

	var svg strings.Builder
	fmt.Fprintf(&svg, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="%s %s %s %s" width="%s" height="%s">`,
		formatNumber(minX), formatNumber(minY), formatNumber(width), formatNumber(height), formatNumber(width), formatNumber(height))
	svg.WriteString("<title>" + html.EscapeString(design.citizen().name) + " citizen portrait</title><defs>")
	svg.WriteString(tintFilter("head-color", colors.Head, tintFill))
	svg.WriteString(tintFilter("hair-color", colors.Hair, tintFill))
	svg.WriteString(tintFilter("deco-multiply", colors.Deco, tintMultiply))
	svg.WriteString(tintFilter("deco-fill", colors.Deco, tintFill))
	svg.WriteString(tintFilter("logo-color", design.Logo.Color, tintFill))
	if layout.bodyWhite {
		svg.WriteString(tintFilter("body-color", colors.Body, tintMultiply))
	}
	svg.WriteString("</defs>")
	if design.HardToClassify {
		fmt.Fprintf(&svg, `<g transform="translate(%s %s) rotate(%s) scale(%s) translate(%s %s)">`,
			formatNumber(canvasCenterX), formatNumber(canvasHeight/2), formatNumber(tiltDegrees), formatNumber(tiltScale),
			formatNumber(-canvasCenterX), formatNumber(-canvasHeight/2))
	} else {
		svg.WriteString("<g>")
	}
	svg.WriteString(content.String())
	svg.WriteString("</g></svg>")
	return svg.String()
}
