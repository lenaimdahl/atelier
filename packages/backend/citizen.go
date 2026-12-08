package main

import (
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"math/big"
	"math/rand/v2"
	"mime"
	"net/http"
	"slices"
	"strings"
	"unicode/utf16"
)

const maxCitizenBodyBytes = 4 << 10

var citizenPalette = []string{"#75b44b", "#15ada3", "#9fa4e8", "#c892d6", "#ee5da2", "#ea6f82", "#f88a30", "#ffbc40"}

const (
	decoDefaultColor = "#fffbff"
	assetPartGreen   = "#6ab143"
	tagMaxLength     = 30
)

var (
	decoColors = append([]string{decoDefaultColor}, citizenPalette...)
	logoColors = append(slices.Clone(citizenPalette), "#ebedf0", "#001300")
	tagColors  = append(slices.Clone(citizenPalette), "#ebedf0")
	tagFonts   = []string{"Hack, monospace", `"Jersey 10", monospace`, "Georgia, serif"}
	logoStyles = []string{"none", "icon", "text"}
)

type citizen struct {
	id, name       string
	bodyID, hairID int
}

var citizens = []citizen{
	{"mona", "Mona", 0, 0},
	{"barbara", "Barbara", 1, 1},
	{"bip", "bip", 2, 2},
	{"adam", "Adam", 3, 0},
}

func firstIDs(count int) []int {
	ids := make([]int, count)
	for index := range ids {
		ids[index] = index
	}
	return ids
}

var (
	hairOptions  = firstIDs(3)
	headOptions  = firstIDs(8)
	eyeOptions   = []int{0, 1, 2, 4, 5, 6, 7, 8, 9, 10, 11}
	noseOptions  = firstIDs(5)
	mouthOptions = firstIDs(11)
	decoOptions  = firstIDs(11)
)

type citizenFeatures struct {
	Hair  int `json:"hair"`
	Head  int `json:"head"`
	Eyes  int `json:"eyes"`
	Nose  int `json:"nose"`
	Mouth int `json:"mouth"`
	Deco  int `json:"deco"`
}

type citizenColors struct {
	Body  string `json:"body"`
	Head  string `json:"head"`
	Hair  string `json:"hair"`
	Eyes  string `json:"eyes"`
	Nose  string `json:"nose"`
	Mouth string `json:"mouth"`
	Deco  string `json:"deco"`
}

type citizenTag struct {
	Text       string `json:"text"`
	FontFamily string `json:"fontFamily"`
	Color      string `json:"color"`
}

type citizenLogo struct {
	Style string `json:"style"`
	Color string `json:"color"`
}

type citizenDesign struct {
	CitizenID      string          `json:"citizenId"`
	Features       citizenFeatures `json:"features"`
	Colors         citizenColors   `json:"colors"`
	Tag            citizenTag      `json:"tag"`
	Logo           citizenLogo     `json:"logo"`
	HardToClassify bool            `json:"hardToClassify"`
}

func defaultCitizenDesign() citizenDesign {
	green := citizenPalette[0]
	return citizenDesign{
		CitizenID: citizens[0].id,
		Features:  citizenFeatures{Head: 0, Eyes: 0, Nose: 4, Hair: citizens[0].hairID, Mouth: 1, Deco: 0},
		Colors:    citizenColors{Body: green, Head: green, Hair: green, Deco: decoDefaultColor, Eyes: green, Nose: green, Mouth: green},
		Tag:       citizenTag{Text: "", FontFamily: tagFonts[0], Color: citizenPalette[7]},
		Logo:      citizenLogo{Style: "none", Color: logoColors[0]},
	}
}

func randomCitizenDesign() citizenDesign {
	pick := func(list []string) string { return list[rand.IntN(len(list))] }
	design := defaultCitizenDesign()
	head := pick(citizenPalette)
	contrast := slices.DeleteFunc(slices.Clone(citizenPalette), func(color string) bool { return color == head })
	design.CitizenID = citizens[rand.IntN(len(citizens))].id
	design.Colors = citizenColors{
		Body:  pick(citizenPalette),
		Head:  head,
		Hair:  pick(citizenPalette),
		Deco:  pick(citizenPalette),
		Eyes:  pick(contrast),
		Nose:  pick(contrast),
		Mouth: pick(contrast),
	}
	design.Features = citizenFeatures{
		Hair:  rand.IntN(len(hairOptions)),
		Head:  rand.IntN(len(headOptions)),
		Eyes:  rand.IntN(len(eyeOptions)),
		Nose:  rand.IntN(len(noseOptions)),
		Mouth: rand.IntN(len(mouthOptions)),
		Deco:  rand.IntN(len(decoOptions)),
	}
	return design
}

func (design citizenDesign) citizen() citizen {
	for _, candidate := range citizens {
		if candidate.id == design.CitizenID {
			return candidate
		}
	}
	return citizens[0]
}

func (design citizenDesign) selection() citizenSelection {
	return citizenSelection{
		bodyID:  design.citizen().bodyID,
		headID:  headOptions[design.Features.Head],
		hairID:  hairOptions[design.Features.Hair],
		eyeID:   eyeOptions[design.Features.Eyes],
		noseID:  noseOptions[design.Features.Nose],
		mouthID: mouthOptions[design.Features.Mouth],
		decoID:  decoOptions[design.Features.Deco],
	}
}

func validateCitizenDesign(design citizenDesign) error {
	if !slices.ContainsFunc(citizens, func(candidate citizen) bool { return candidate.id == design.CitizenID }) {
		return fmt.Errorf("citizenId must be one of mona, barbara, bip, adam")
	}
	features := []struct {
		name     string
		position int
		count    int
	}{
		{"hair", design.Features.Hair, len(hairOptions)},
		{"head", design.Features.Head, len(headOptions)},
		{"eyes", design.Features.Eyes, len(eyeOptions)},
		{"nose", design.Features.Nose, len(noseOptions)},
		{"mouth", design.Features.Mouth, len(mouthOptions)},
		{"deco", design.Features.Deco, len(decoOptions)},
	}
	for _, feature := range features {
		if feature.position < 0 || feature.position >= feature.count {
			return fmt.Errorf("features.%s must be between 0 and %d", feature.name, feature.count-1)
		}
	}
	colors := []struct {
		name    string
		value   string
		allowed []string
	}{
		{"colors.body", design.Colors.Body, citizenPalette},
		{"colors.head", design.Colors.Head, citizenPalette},
		{"colors.hair", design.Colors.Hair, citizenPalette},
		{"colors.eyes", design.Colors.Eyes, citizenPalette},
		{"colors.nose", design.Colors.Nose, citizenPalette},
		{"colors.mouth", design.Colors.Mouth, citizenPalette},
		{"colors.deco", design.Colors.Deco, decoColors},
		{"tag.color", design.Tag.Color, tagColors},
		{"logo.color", design.Logo.Color, logoColors},
		{"tag.fontFamily", design.Tag.FontFamily, tagFonts},
		{"logo.style", design.Logo.Style, logoStyles},
	}
	for _, color := range colors {
		if !slices.Contains(color.allowed, color.value) {
			return fmt.Errorf("%s must be one of %s", color.name, strings.Join(color.allowed, ", "))
		}
	}
	if utf16Length(design.Tag.Text) > tagMaxLength {
		return fmt.Errorf("tag.text must be at most %d characters", tagMaxLength)
	}
	return nil
}

// The frontend counts string length in UTF-16 code units.
func utf16Length(text string) int {
	return len(utf16.Encode([]rune(text)))
}

const base62Digits = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"

// Mirrors encodeDesign in the frontend's citizenShareState.ts so the code opens the same
// citizen in the citizen lab. The field order and sizes must match it exactly.
func encodeCitizenDesign(design citizenDesign) string {
	selection := design.selection()
	fields := []struct{ size, value int }{
		{len(citizens), slices.IndexFunc(citizens, func(candidate citizen) bool { return candidate.id == design.CitizenID })},
		{3, selection.hairID},
		{8, selection.headID},
		{12, selection.eyeID},
		{5, selection.noseID},
		{11, selection.mouthID},
		{11, selection.decoID},
		{len(citizenPalette), slices.Index(citizenPalette, design.Colors.Body)},
		{len(citizenPalette), slices.Index(citizenPalette, design.Colors.Head)},
		{len(citizenPalette), slices.Index(citizenPalette, design.Colors.Hair)},
		{len(citizenPalette), slices.Index(citizenPalette, design.Colors.Eyes)},
		{len(citizenPalette), slices.Index(citizenPalette, design.Colors.Nose)},
		{len(citizenPalette), slices.Index(citizenPalette, design.Colors.Mouth)},
		{len(decoColors), slices.Index(decoColors, design.Colors.Deco)},
		{len(tagFonts), slices.Index(tagFonts, design.Tag.FontFamily)},
		{len(tagColors), slices.Index(tagColors, design.Tag.Color)},
		{len(logoStyles), slices.Index(logoStyles, design.Logo.Style)},
		{len(logoColors), slices.Index(logoColors, design.Logo.Color)},
		{2, map[bool]int{false: 0, true: 1}[design.HardToClassify]},
	}

	number := new(big.Int)
	for _, field := range fields {
		number.Mul(number, big.NewInt(int64(field.size)))
		number.Add(number, big.NewInt(int64(max(field.value, 0))))
	}
	digits := []byte{}
	base := big.NewInt(62)
	remainder := new(big.Int)
	for {
		number.DivMod(number, base, remainder)
		digits = append([]byte{base62Digits[remainder.Int64()]}, digits...)
		if number.Sign() == 0 {
			break
		}
	}

	code := "1" + string(digits)
	if tag := strings.TrimSpace(design.Tag.Text); tag != "" {
		code += "." + base64.RawURLEncoding.EncodeToString([]byte(tag))
	}
	return code
}

func setCitizenHeaders(response http.ResponseWriter, design citizenDesign) {
	response.Header().Set("Content-Type", "image/svg+xml; charset=utf-8")
	response.Header().Set("X-Citizen-Code", encodeCitizenDesign(design))
	response.Header().Set("Access-Control-Expose-Headers", "X-Citizen-Code")
	// The SVG contains user text and is served from the API origin, so nothing in it may run.
	response.Header().Set("Content-Security-Policy", "default-src 'none'; img-src data:; style-src 'unsafe-inline'")
}

func randomCitizenHandler(allowedOrigin string) http.HandlerFunc {
	return func(response http.ResponseWriter, request *http.Request) {
		setCORSHeaders(response, allowedOrigin)
		design := randomCitizenDesign()
		setCitizenHeaders(response, design)
		response.Header().Set("Cache-Control", "no-store")
		_, _ = response.Write([]byte(renderCitizenSVG(design)))
	}
}

func generateCitizenHandler(allowedOrigin string) http.HandlerFunc {
	return func(response http.ResponseWriter, request *http.Request) {
		setCORSHeaders(response, allowedOrigin)

		mediaType, _, err := mime.ParseMediaType(request.Header.Get("Content-Type"))
		if err != nil || mediaType != "application/json" {
			writeJSONError(response, http.StatusUnsupportedMediaType, "content type must be application/json")
			return
		}

		request.Body = http.MaxBytesReader(response, request.Body, maxCitizenBodyBytes)
		decoder := json.NewDecoder(request.Body)
		decoder.DisallowUnknownFields()
		design := defaultCitizenDesign()
		if err := decoder.Decode(&design); err != nil {
			var maxBytesError *http.MaxBytesError
			if errors.As(err, &maxBytesError) {
				writeJSONError(response, http.StatusRequestEntityTooLarge, "request body is too large")
				return
			}
			writeJSONError(response, http.StatusBadRequest, "invalid citizen design: "+err.Error())
			return
		}
		if err := validateCitizenDesign(design); err != nil {
			writeJSONError(response, http.StatusBadRequest, err.Error())
			return
		}

		setCitizenHeaders(response, design)
		_, _ = response.Write([]byte(renderCitizenSVG(design)))
	}
}
