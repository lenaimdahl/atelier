package main

import (
	"encoding/xml"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func customCitizenDesign() citizenDesign {
	return citizenDesign{
		CitizenID:      "adam",
		Features:       citizenFeatures{Hair: 2, Head: 7, Eyes: 10, Nose: 2, Mouth: 9, Deco: 9},
		Colors:         citizenColors{Body: "#ffbc40", Head: "#15ada3", Hair: "#c892d6", Eyes: "#ee5da2", Nose: "#ea6f82", Mouth: "#f88a30", Deco: "#fffbff"},
		Tag:            citizenTag{Text: "Hällo 🚀", FontFamily: `"Jersey 10", monospace`, Color: "#ebedf0"},
		Logo:           citizenLogo{Style: "text", Color: "#001300"},
		HardToClassify: true,
	}
}

func assertWellFormedSVG(t *testing.T, svg string) {
	t.Helper()
	decoder := xml.NewDecoder(strings.NewReader(svg))
	for {
		_, err := decoder.Token()
		if err == io.EOF {
			return
		}
		if err != nil {
			t.Fatalf("invalid SVG: %v", err)
		}
	}
}

func TestEncodeCitizenDesignMatchesFrontend(t *testing.T) {
	if got := encodeCitizenDesign(defaultCitizenDesign()); got != "1XJ77G9U" {
		t.Errorf("default design: got %q", got)
	}
	if got := encodeCitizenDesign(customCitizenDesign()); got != "1CC8zWVnep.SMOkbGxvIPCfmoA" {
		t.Errorf("custom design: got %q", got)
	}
}

func TestRenderEveryOption(t *testing.T) {
	designs := []citizenDesign{customCitizenDesign()}
	variants := []func(*citizenDesign, int) int{
		func(d *citizenDesign, i int) int { d.Features.Hair = i; return len(hairOptions) },
		func(d *citizenDesign, i int) int { d.Features.Head = i; return len(headOptions) },
		func(d *citizenDesign, i int) int { d.Features.Eyes = i; return len(eyeOptions) },
		func(d *citizenDesign, i int) int { d.Features.Nose = i; return len(noseOptions) },
		func(d *citizenDesign, i int) int { d.Features.Mouth = i; return len(mouthOptions) },
		func(d *citizenDesign, i int) int {
			d.Features.Deco = i
			d.Colors.Deco = "#ee5da2"
			return len(decoOptions)
		},
		func(d *citizenDesign, i int) int { d.CitizenID = citizens[i].id; return len(citizens) },
		func(d *citizenDesign, i int) int { d.Logo.Style = logoStyles[i]; return len(logoStyles) },
	}
	for _, variant := range variants {
		for index, count := 0, 1; index < count; index++ {
			design := defaultCitizenDesign()
			count = variant(&design, index)
			designs = append(designs, design)
		}
	}
	for range 50 {
		designs = append(designs, randomCitizenDesign())
	}

	for _, design := range designs {
		if err := validateCitizenDesign(design); err != nil {
			t.Fatalf("design %+v is invalid: %v", design, err)
		}
		assertWellFormedSVG(t, renderCitizenSVG(design))
	}
}

func TestRenderEscapesTagText(t *testing.T) {
	design := defaultCitizenDesign()
	design.Tag.Text = `<script>"&</script>`
	svg := renderCitizenSVG(design)
	if strings.Contains(svg, "<script>") {
		t.Fatal("expected tag text to be escaped")
	}
	assertWellFormedSVG(t, svg)
}

func TestGenerateCitizenHandler(t *testing.T) {
	tests := map[string]struct {
		contentType string
		body        string
		want        int
	}{
		"empty object uses defaults": {"application/json", `{}`, http.StatusOK},
		"partial design":             {"application/json", `{"citizenId":"bip","colors":{"head":"#ee5da2"},"logo":{"style":"icon"}}`, http.StatusOK},
		"text/plain is rejected":     {"text/plain", `{}`, http.StatusUnsupportedMediaType},
		"invalid json":               {"application/json", `{`, http.StatusBadRequest},
		"unknown field":              {"application/json", `{"hat":1}`, http.StatusBadRequest},
		"unknown citizen":            {"application/json", `{"citizenId":"eve"}`, http.StatusBadRequest},
		"feature out of range":       {"application/json", `{"features":{"eyes":11}}`, http.StatusBadRequest},
		"negative feature":           {"application/json", `{"features":{"head":-1}}`, http.StatusBadRequest},
		"color outside palette":      {"application/json", `{"colors":{"body":"#000000"}}`, http.StatusBadRequest},
		"deco default only for deco": {"application/json", `{"colors":{"head":"#fffbff"}}`, http.StatusBadRequest},
		"unknown font":               {"application/json", `{"tag":{"fontFamily":"Comic Sans"}}`, http.StatusBadRequest},
		"tag too long":               {"application/json", `{"tag":{"text":"` + strings.Repeat("a", tagMaxLength+1) + `"}}`, http.StatusBadRequest},
		"body over the size limit":   {"application/json", `{"tag":{"text":"` + strings.Repeat("a", maxCitizenBodyBytes) + `"}}`, http.StatusRequestEntityTooLarge},
	}

	for name, test := range tests {
		t.Run(name, func(t *testing.T) {
			request := httptest.NewRequest(http.MethodPost, "/citizens/generate", strings.NewReader(test.body))
			request.Header.Set("Content-Type", test.contentType)
			response := httptest.NewRecorder()

			generateCitizenHandler("http://localhost:5173")(response, request)

			if response.Code != test.want {
				t.Fatalf("expected %d, got %d: %s", test.want, response.Code, response.Body.String())
			}
			if test.want == http.StatusOK {
				if got := response.Header().Get("Content-Type"); !strings.HasPrefix(got, "image/svg+xml") {
					t.Errorf("unexpected content type %q", got)
				}
				if response.Header().Get("X-Citizen-Code") == "" {
					t.Error("expected a citizen code header")
				}
				assertWellFormedSVG(t, response.Body.String())
			}
		})
	}
}

func TestGenerateCitizenHandlerReturnsShareCode(t *testing.T) {
	request := httptest.NewRequest(http.MethodPost, "/citizens/generate", strings.NewReader(`{"citizenId":"adam","features":{"hair":2,"head":7,"eyes":10,"nose":2,"mouth":9,"deco":9},"colors":{"body":"#ffbc40","head":"#15ada3","hair":"#c892d6","eyes":"#ee5da2","nose":"#ea6f82","mouth":"#f88a30","deco":"#fffbff"},"tag":{"text":"Hällo 🚀","fontFamily":"\"Jersey 10\", monospace","color":"#ebedf0"},"logo":{"style":"text","color":"#001300"},"hardToClassify":true}`))
	request.Header.Set("Content-Type", "application/json")
	response := httptest.NewRecorder()

	generateCitizenHandler("http://localhost:5173")(response, request)

	if got := response.Header().Get("X-Citizen-Code"); got != "1CC8zWVnep.SMOkbGxvIPCfmoA" {
		t.Errorf("unexpected code %q", got)
	}
}

func TestRandomCitizenHandler(t *testing.T) {
	response := httptest.NewRecorder()
	randomCitizenHandler("http://localhost:5173")(response, httptest.NewRequest(http.MethodGet, "/citizens/random", nil))

	if response.Code != http.StatusOK {
		t.Fatalf("expected 200, got %d", response.Code)
	}
	if response.Header().Get("Cache-Control") != "no-store" {
		t.Error("expected random citizens not to be cached")
	}
	if response.Header().Get("Access-Control-Expose-Headers") != "X-Citizen-Code" {
		t.Error("expected the citizen code header to be readable cross-origin")
	}
	assertWellFormedSVG(t, response.Body.String())
}
