# setup-masm [![Build Status](https://github.com/glslang/setup-masm/actions/workflows/ci.yaml/badge.svg)](https://github.com/glslang/setup-masm/actions) [![GitHub release](https://img.shields.io/github/v/release/glslang/setup-masm?logo=github)](https://github.com/marketplace/actions/setup-masm) [![CodeRabbit Reviews](https://img.shields.io/coderabbit/prs/github/glslang/setup-masm?utm_source=oss&utm_medium=github&utm_campaign=glslang%2Fsetup-masm&labelColor=171717&color=FF570A&label=CodeRabbit+Reviews)](https://coderabbit.ai)

A GitHub Action to facilitate configuring MASM (Microsoft Macro Assembler) in the workflow PATH to use x64, x86 and ARM64 assembly in Win32 applications.

## Description

This action helps set up MASM into the PATH for later usage in your GitHub Actions workflows. It's particularly useful for projects that require assembly language programming on Windows platforms.

## Usage

Add the following step to your workflow:

```yaml
- uses: glslang/setup-masm@v1.5
```

## Runner compatibility

This action supports Visual Studio 2022 and Visual Studio 2026. It uses `vswhere` to locate whichever VS version is installed on the runner, so it needs no configuration when a runner image moves to a newer version.

| Runner label | Visual Studio |
|---|---|
| `windows-2022` | VS 2022 |
| `windows-2025` / `windows-latest` | VS 2026 |
| `windows-11-arm` | VS 2026 |

GitHub is retiring the `windows-2025-vs2026` label. Use `windows-2025` instead.

The action runs on Node 24, so self-hosted runners must be version 2.327.1 or later.

## Inputs

- `vswhere-path`: The folder that contains `vswhere.exe`. Only needed on self-hosted runners where it is neither in the PATH nor in the default Visual Studio Installer folder.
- `vs-version`: The version of Visual Studio to use. Defaults to `'latest'` (newest installed).
- `vs-prerelease`: Whether to include prerelease versions of Visual Studio. Defaults to `'false'`.
- `vs-architecture`: By default the action will use the x64 architecture for MASM, but it is possible to target the x86 or arm64 versions instead. Valid input values are `'x64'`, `'x86'` and `'arm64'`. Note that the success of these will rely on the runner OS. Defaults to `'x64'`.

## Outputs

- `masmPath`: The folder that contains the MASM executable.

## PATH environment variable

The MASM path is added to the PATH environment variable.

## Example Workflow

```yaml
name: Build and Test

on:
  push:
    branches: [main]

jobs:
  build:
    runs-on: windows-latest
    steps:
      - uses: actions/checkout@v7
      - uses: microsoft/setup-msbuild@v3
      - uses: glslang/setup-masm@v1.5
        with:
          vs-architecture: 'x86'
```

This example demonstrates how to set up MASM in a Windows-based workflow, ensuring that the necessary tools are available for building and testing your project.

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for more details.

## Contributing

We welcome contributions! Please read our [CONTRIBUTING.md](CONTRIBUTING.md) for details on our code of conduct and the process for submitting pull requests.

## Contact

For any inquiries, please contact the maintainers of this repository.

## Credits

This project was based on [microsoft/setup-msbuild](https://github.com/microsoft/setup-msbuild). Cursor AI was used to generate code and documentation.
