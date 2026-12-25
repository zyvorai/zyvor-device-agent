---
hero:
  eyebrow: INSTALL
  title: Build and package
---

# Build and package

Make targets, packages and the container image.

[Back to the README](https://github.com/zyvorai/zyvor-device-agent#readme)

## More commands

```bash
make ci              # fmt, clippy, tests, release build (no dashboard)
make status          # release agentctl against the example config
make check-ui        # dashboard npm test + build
make deploy-remote H=<host> U=<user> ARGS='--quick --no-ui'

# Reference sensor decode test; does not touch hardware
python3 examples/i2c_temperature.py --self-test
```

A packaged install with bearer auth is walked through in [QUICKSTART.md](QUICKSTART.md).

## Packaging

The release workflow builds `.deb` and `.rpm` packages (**amd64 and arm64**) and
tarballs. The v0.2.0 release has no files attached, so build them yourself with
`scripts/package-deb-rpm.sh`. Both packages install the same layout as
`scripts/install.sh` (`/usr/bin/zyvor-device-agent`,
`/usr/lib/systemd/system/zyvor-device-agent.service`,
`/etc/zyvor/device-agent.toml`, profiles, and the disabled-by-default I2C
reference plugin) but deliberately **do not** enable or start the service —
that stays an explicit `systemctl enable --now zyvor-device-agent` after
reviewing the config, matching `install.sh`'s own philosophy.
`/etc/zyvor/device-agent.toml` is a conffile (dpkg)/`%config(noreplace)`
(rpm): a locally-modified config survives a package upgrade or reinstall, and
`dpkg -r`/`rpm -e` leave it and the profiles/plugin manifests in place rather
than deleting them. Arm64 packages are built natively on `ubuntu-24.04-arm`
(see `scripts/package-deb-rpm.sh` and CI `packages-arm64`).

```bash
sudo dpkg -i zyvor-device-agent_*.deb   # or: sudo rpm -i zyvor-device-agent-*.rpm
sudo systemctl enable --now zyvor-device-agent
```

The release workflow pushes multi-arch (`linux/amd64` + `linux/arm64`) images
to `ghcr.io/zyvorai/device-agent`. That image cannot be pulled anonymously:

```bash
podman pull ghcr.io/zyvorai/device-agent:latest
```

See [7. Container deployment](guides/07-container-deployment.md) for
device/bus flags, config/state volumes, and running it under systemd.
