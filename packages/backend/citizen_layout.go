package main

import "math"

const (
	canvasWidth   = 320.0
	canvasHeight  = 340.0
	canvasCenterX = 160.0
)

type box struct {
	X, Y, Width, Height float64
}

func centeredBox(centerX, centerY, width, height float64) box {
	return box{X: centerX - width/2, Y: centerY - height/2, Width: width, Height: height}
}

func fitBox(centerX, centerY, maxWidth, maxHeight, aspectRatio float64) box {
	width := math.Min(maxWidth, maxHeight*aspectRatio)
	return centeredBox(centerX, centerY, width, width/aspectRatio)
}

type headGeometry struct {
	aspectRatio        float64
	faceHeightRatio    float64
	widthAt25          float64
	widthAt38          float64
	bowlCutWidthFactor float64
	earHalfWidth       float64
	earTop             float64
	studHalfWidth      float64
	studY              float64
	compactHat         bool
}

var headGeometries = []headGeometry{
	{582.96 / 434.06, 1, 0.72, 0.8, 1.04, 0.36, 0.42, 0.42, 0.62, false},
	{408.18 / 345.52, 1, 0.76, 0.82, 1.04, 0.4, 0.5, 0.39, 0.76, false},
	{326.99 / 367.18, 1, 0.99, 1, 1.12, 0.48, 0.5, 0.5, 0.7, false},
	{372.24 / 375.56, 1, 0.77, 0.92, 1.04, 0.48, 0.5, 0.49, 0.7, true},
	{419 / 362.86, 1, 0.25, 0.39, 1.04, 0.39, 0.8, 0.41, 0.84, true},
	{342.55 / 636.54, 1, 0.95, 0.99, 1.04, 0.44, 0.5, 0.37, 0.8, false},
	{352.7 / 395.89, 1, 0.85, 0.95, 1.04, 0.47, 0.5, 0.46, 0.72, false},
	{401.88 / 556.63, 415 / 556.63, 0.87, 0.96, 1.04, 0.47, 0.5, 0.43, 0.8, false},
}

type tagPlacement struct {
	X, Y, MaxWidth float64
}

type bodyGeometry struct {
	badgeX, badgeY float64
	tag            tagPlacement
	white          bool
}

var defaultTagPlacement = tagPlacement{X: 292, Y: 322, MaxWidth: 116}

var bodyGeometries = []bodyGeometry{
	{120, 292, defaultTagPlacement, false},
	{122, 300, defaultTagPlacement, false},
	{118, 306, tagPlacement{X: 248, Y: 320, MaxWidth: 72}, false},
	{150, 296, defaultTagPlacement, true},
}

type eyeGeometry struct {
	aspectRatio    float64
	rightEyeCenter float64
	scale          float64
}

var eyeGeometries = map[int]eyeGeometry{
	0:  {500.22 / 207.35, 0.79, 0.8},
	1:  {503.3 / 86.71, 0.79, 1},
	2:  {221.51 / 78.64, 0.82, 1},
	4:  {520.84 / 146.39, 0.78, 1},
	5:  {503.41 / 129.82, 0.79, 1},
	6:  {575.21 / 128.31, 0.75, 1},
	7:  {623.93 / 244.69, 0.75, 1},
	8:  {451.03 / 160.85, 0.79, 1},
	9:  {473.98 / 169.68, 0.8, 1},
	10: {361.42 / 141.61, 0.81, 1},
	11: {395.96 / 163.58, 0.75, 0.85},
}

type tintMode string

const (
	tintMultiply tintMode = "multiply"
	tintFill     tintMode = "fill"
	tintReplace  tintMode = "replace"
)

type decoLayer string

const (
	layerBody  decoLayer = "body"
	layerHead  decoLayer = "head"
	layerEyes  decoLayer = "eyes"
	layerMouth decoLayer = "mouth"
)

type decoCrop struct {
	viewBox             string
	assetWidth          float64
	assetHeight         float64
	preserveAspectRatio string
}

type decoPiece struct {
	box
	crop *decoCrop
}

type decoContext struct {
	head       headGeometry
	body       bodyGeometry
	headWidth  float64
	headHeight float64
	faceHeight float64
	eyeID      int
	eyeBox     box
}

type decoDefinition struct {
	layer  decoLayer
	tint   tintMode
	layout func(decoContext) []decoPiece
}

var decoAspectRatios = []float64{
	622.57 / 313.32,
	523.92 / 245.8,
	1,
	421.77 / 147.97,
	326.48 / 490.48,
	567.63 / 286.63,
	525.64 / 240.28,
	436.76 / 361.79,
	84.1 / 419.34,
	362.97 / 301.27,
	414.78 / 108.19,
}

func pieces(boxes ...box) []decoPiece {
	result := make([]decoPiece, len(boxes))
	for index, b := range boxes {
		result[index] = decoPiece{box: b}
	}
	return result
}

func earPieces(context decoContext) []decoPiece {
	const assetWidth, assetHeight = 622.57, 313.32
	const cropWidth, innerEdge, wedgeWidth = 175.0, 166.0, 164.0
	innerOffset := context.head.earHalfWidth * context.headWidth
	earWidth := math.Min(context.headWidth*0.2, canvasCenterX-2-innerOffset)
	scale := earWidth / wedgeWidth
	width := cropWidth * scale
	height := assetHeight * scale
	y := context.faceHeight * context.head.earTop
	rightCropX := assetWidth - cropWidth
	crop := func(viewBox string) *decoCrop {
		return &decoCrop{viewBox: viewBox, assetWidth: assetWidth, assetHeight: assetHeight, preserveAspectRatio: "xMinYMin meet"}
	}
	return []decoPiece{
		{
			box:  box{X: canvasCenterX - innerOffset - innerEdge*scale, Y: y, Width: width, Height: height},
			crop: crop("0 0 " + formatNumber(cropWidth) + " " + formatNumber(assetHeight)),
		},
		{
			box:  box{X: canvasCenterX + innerOffset - (assetWidth-innerEdge-rightCropX)*scale, Y: y, Width: width, Height: height},
			crop: crop(formatNumber(rightCropX) + " 0 " + formatNumber(cropWidth) + " " + formatNumber(assetHeight)),
		},
	}
}

func studPieces(context decoContext) []decoPiece {
	const assetWidth, assetHeight = 414.78, 108.19
	size := context.headWidth * 0.14
	y := context.faceHeight*context.head.studY - size/2
	offset := context.head.studHalfWidth * context.headWidth
	return []decoPiece{
		{box: box{X: canvasCenterX - offset - size/2, Y: y, Width: size, Height: size}, crop: &decoCrop{viewBox: "0 0 108.19 108.19", assetWidth: assetWidth, assetHeight: assetHeight}},
		{box: box{X: canvasCenterX + offset - size/2, Y: y, Width: size, Height: size}, crop: &decoCrop{viewBox: "306.59 0 108.19 108.19", assetWidth: assetWidth, assetHeight: assetHeight}},
	}
}

func eyePatchBox(context decoContext) box {
	const ovalCenterX, ovalCenterY = 0.539, 0.579
	eye, ok := eyeGeometries[context.eyeID]
	if !ok {
		eye = eyeGeometries[0]
	}
	// Eyes are drawn with "meet", so the rendered eye can be smaller than its box.
	eyeWidth := math.Min(context.eyeBox.Width, context.eyeBox.Height*eye.aspectRatio)
	eyeHeight := eyeWidth / eye.aspectRatio
	width := math.Max(1.72*eyeHeight, 0.7*eyeWidth)
	height := width / decoAspectRatios[9]
	centerX := canvasCenterX - eyeWidth/2 + eye.rightEyeCenter*eyeWidth
	centerY := context.eyeBox.Y + context.eyeBox.Height/2
	return box{X: centerX - ovalCenterX*width, Y: centerY - ovalCenterY*height, Width: width, Height: height}
}

var decoDefinitions = map[int]decoDefinition{
	0: {layerHead, tintReplace, earPieces},
	1: {layerHead, tintReplace, func(c decoContext) []decoPiece {
		return pieces(fitBox(canvasCenterX, -c.headHeight*0.12, c.headWidth*0.88, c.headHeight*0.5, decoAspectRatios[1]))
	}},
	2: {layerBody, tintMultiply, func(c decoContext) []decoPiece {
		return pieces(centeredBox(c.body.badgeX, c.body.badgeY, 30, 30))
	}},
	3: {layerMouth, tintReplace, func(c decoContext) []decoPiece {
		return pieces(fitBox(canvasCenterX, c.faceHeight*0.8, c.headWidth*0.42, c.faceHeight*0.14, decoAspectRatios[3]))
	}},
	4: {layerBody, tintMultiply, func(decoContext) []decoPiece {
		height := 76 / decoAspectRatios[4]
		return pieces(box{X: 316 - 76, Y: 292 - height, Width: 76, Height: height})
	}},
	5: {layerHead, tintReplace, func(c decoContext) []decoPiece {
		if c.head.compactHat {
			return pieces(fitBox(canvasCenterX, -c.headHeight*0.12, c.headWidth*0.72, c.headHeight*0.42, decoAspectRatios[5]))
		}
		return pieces(fitBox(canvasCenterX, -c.headHeight*0.12, c.headWidth*0.88, c.headHeight*0.5, decoAspectRatios[5]))
	}},
	6: {layerEyes, tintFill, func(c decoContext) []decoPiece {
		return pieces(fitBox(canvasCenterX, c.faceHeight*0.63, c.headWidth, c.faceHeight*0.5, decoAspectRatios[6]))
	}},
	7: {layerHead, tintReplace, func(c decoContext) []decoPiece {
		return pieces(fitBox(canvasCenterX, -c.headHeight*0.12, c.headWidth*0.78, c.headHeight*0.58, decoAspectRatios[7]))
	}},
	8: {layerBody, tintMultiply, func(decoContext) []decoPiece {
		return pieces(centeredBox(canvasCenterX, 288, 16, 80))
	}},
	9: {layerEyes, tintFill, func(c decoContext) []decoPiece {
		return pieces(eyePatchBox(c))
	}},
	10: {layerEyes, tintMultiply, studPieces},
}

type citizenSelection struct {
	bodyID, headID, hairID, eyeID, noseID, mouthID, decoID int
}

type portraitLayout struct {
	body, head, hair, eyes, nose, mouth box
	bodyWhite                           bool
	tag                                 tagPlacement
	decoLayer                           decoLayer
	decoTint                            tintMode
	decoPieces                          []decoPiece
}

func hairBox(hairID int, head headGeometry, headWidth, faceHeight float64) box {
	widthAt25 := math.Max(head.widthAt25, 0.4) * headWidth
	widthAt38 := math.Max(head.widthAt38, 0.5) * headWidth
	switch hairID {
	case 1:
		width := widthAt38 * 1.06
		top := -faceHeight * 0.06
		height := (faceHeight*0.42 - top) / 0.75
		return box{X: canvasCenterX - width/2, Y: top - 0.2*height, Width: width, Height: height}
	case 2:
		width := (widthAt25 / 0.6) * 0.85
		bottom := faceHeight * 0.25
		height := (bottom - faceHeight*0.02) / 0.47
		return box{X: canvasCenterX - width/2, Y: bottom - height, Width: width, Height: height}
	}
	width := widthAt38 * head.bowlCutWidthFactor
	bottom := faceHeight * 0.38
	height := (bottom + faceHeight*0.04) / 0.86
	return box{X: canvasCenterX - width/2, Y: bottom - height, Width: width, Height: height}
}

func logoBox(style string) box {
	aspectRatio, height := 67.65/88.42, 46.0
	if style == "text" {
		aspectRatio, height = 138.02/71.06, 42.0
	}
	return box{X: 14, Y: canvasHeight - height - 16, Width: height * aspectRatio, Height: height}
}

func computePortraitLayout(selection citizenSelection) portraitLayout {
	head := headGeometries[selection.headID]
	body := bodyGeometries[selection.bodyID]
	eye := eyeGeometries[selection.eyeID]

	headWidth := math.Max(185, math.Min(canvasWidth, 242*head.aspectRatio))
	headHeight := math.Min(242, headWidth/head.aspectRatio)
	faceHeight := headHeight * head.faceHeightRatio
	noseWidth, noseHeight := 0.1, 0.2
	if selection.noseID == 2 {
		noseWidth, noseHeight = 0.125, 0.24
	}
	eyeBox := centeredBox(canvasCenterX, faceHeight*0.63, headWidth*0.83*eye.scale, faceHeight*0.38*eye.scale)

	deco := decoDefinitions[selection.decoID]
	return portraitLayout{
		body:      box{X: 20, Y: 238, Width: 280, Height: 100},
		bodyWhite: body.white,
		head:      box{X: (canvasWidth - headWidth) / 2, Y: 0, Width: headWidth, Height: headHeight},
		hair:      hairBox(selection.hairID, head, headWidth, faceHeight),
		eyes:      eyeBox,
		nose:      centeredBox(canvasCenterX, faceHeight*0.72, headWidth*noseWidth, faceHeight*noseHeight),
		mouth:     centeredBox(canvasCenterX, faceHeight*0.89, headWidth*0.3125, faceHeight*0.215),
		tag:       body.tag,
		decoLayer: deco.layer,
		decoTint:  deco.tint,
		decoPieces: deco.layout(decoContext{
			head: head, body: body, headWidth: headWidth, headHeight: headHeight,
			faceHeight: faceHeight, eyeID: selection.eyeID, eyeBox: eyeBox,
		}),
	}
}
