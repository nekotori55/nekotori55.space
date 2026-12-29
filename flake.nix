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
        self',
        ...
      }: {
        packages.default = self'.packages.website;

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

        apps.default = self'.apps.website;

        apps.website = {
          type = "app";
          program = "${pkgs.writeShellScript "website" ''
                    URL="http://localhost:8080"

            ${pkgs.python3}/bin/python3 -m http.server 8080 \
              --directory ${self'.packages.website}/ &

            SERVER_PID=$!
            trap 'kill $SERVER_PID 2>/dev/null' EXIT

            ${pkgs.coreutils}/bin/sleep 1
            ${pkgs.xdg-utils}/bin/xdg-open "$URL"

            wait $SERVER_PID
          ''}";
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
