{
  description = "Description for the project";

  inputs = {
    flake-parts.url = "github:hercules-ci/flake-parts";
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
  };

  outputs = inputs @ {flake-parts, ...}:
    flake-parts.lib.mkFlake {inherit inputs;} {
      imports = [
      ];
      systems = ["x86_64-linux" "aarch64-linux" "aarch64-darwin" "x86_64-darwin"];
      perSystem = {
        pkgs,
        config,
        lib,
        ...
      }: {
        packages.default = config.packages.website;
        packages.website = pkgs.buildNpmPackage {
          pname = "nekotori55.space-website";
          version = "1.0.0";
          src = ./.;
          npmDepsHash = "sha256-8YmRBkZt3vHUIDDx1eCxYzgjP5CVmCy7aJ7zPI+i3RQ=";
          # npmDepsHash = lib.fakeHash;

          installPhase = ''
            mkdir -p $out
            cp -r dist/. $out
          '';
        };

        devShells.default = pkgs.mkShell {
          packages = with pkgs; [
            live-server

            vscode-langservers-extracted # html css json
            typescript-language-server # js
            emmet-language-server
            prettier
            htmlhint
            stylelint
            glsl_analyzer

            nodejs
          ];
        };
      };
    };
}
