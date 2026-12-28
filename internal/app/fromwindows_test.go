package app

import (
	"testing"

	"lootnest/internal/core"
)

func TestLauncherPrefix(t *testing.T) {
	env := &core.Env{}
	found := []core.FoundGame{
		{Name: "Other", URI: "heroic://launch?appName=abc&runner=legendary", Prefix: "%HOME%/Games/Heroic/Prefixes/default/Other"},
		{Name: "Plain", Exe: "/games/plain/plain.exe"},
	}
	g := &core.Game{Launch: core.Launch{Type: "uri", URI: "heroic://launch?appName=abc&runner=legendary"}}
	if got := launcherPrefix(g, found, env); got != found[0].Prefix {
		t.Fatalf("Heroic's game: %q", got)
	}
	// A launcher's game the scan found no prefix for gets none, not Wine's own.
	g = &core.Game{Launch: core.Launch{Type: "uri", URI: "lutris:rungameid/9"}}
	if got := launcherPrefix(g, found, env); got != "" {
		t.Fatalf("unknown launcher game: %q", got)
	}
}
