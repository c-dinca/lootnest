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
	if got, _ := launcherPrefix(g, found, env); got != found[0].Prefix {
		t.Fatalf("Heroic's game: %q", got)
	}
	// A launcher's game the scan found no prefix for gets none, not Wine's own.
	g = &core.Game{Launch: core.Launch{Type: "uri", URI: "lutris:rungameid/9"}}
	if got, _ := launcherPrefix(g, found, env); got != "" {
		t.Fatalf("unknown launcher game: %q", got)
	}
	// Heroic's game before Heroic made its prefix: it's the launcher's to
	// make, so the caller doesn't take Wine's own.
	found = append(found, core.FoundGame{Name: "Late", Exe: "/games/late/late.exe", URI: "heroic://launch?appName=late&runner=gog"})
	g = &core.Game{Launch: core.Launch{Type: "exe", Exe: "/games/late/late.exe"}}
	if got, launcher := launcherPrefix(g, found, env); got != "" || !launcher {
		t.Fatalf("Heroic's game without its prefix yet: %q %v", got, launcher)
	}
	g = &core.Game{Launch: core.Launch{Type: "exe", Exe: "/games/plain/plain.exe"}}
	if _, launcher := launcherPrefix(g, found, env); launcher {
		t.Fatal("a plain program isn't a launcher's")
	}
}
