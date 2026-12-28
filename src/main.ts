import * as core from '@actions/core'
import * as exec from '@actions/exec'
import * as io from '@actions/io'
import * as fs from 'node:fs'
import * as path from 'node:path'

const IS_WINDOWS = process.platform === 'win32'
const VS_VERSION = core.getInput('vs-version') || 'latest'
const VSWHERE_PATH = core.getInput('vswhere-path')
const ALLOW_PRERELEASE = core.getInput('vs-prerelease') || 'false'
const VS_ARCHITECTURE = core.getInput('vs-architecture') || 'x64'

const vswhereArgs = [
  '-products', '*',
  '-requires', 'Microsoft.Component.MSBuild',
  '-property', 'installationPath',
  '-latest'
]

if (ALLOW_PRERELEASE === 'true') {
  vswhereArgs.push('-prerelease')
}

if (VS_VERSION !== 'latest') {
  vswhereArgs.push('-version', VS_VERSION)
}

core.debug(`Execution arguments: ${vswhereArgs.join(' ')}`)

async function run(): Promise<void> {
  try {
    // exit if non Windows runner
    if (IS_WINDOWS === false) {
      core.setFailed('setup-masm can only be run on Windows runners')
      return
    }

    // check to see if we are using a specific path for vswhere
    let vswhereToolExe = ''

    if (VSWHERE_PATH) {
      // specified a path for vswhere, use it
      core.debug(`Using given vswhere-path: ${VSWHERE_PATH}`)
      vswhereToolExe = path.join(VSWHERE_PATH, 'vswhere.exe')
    } else {
      // check in PATH to see if it is there
      try {
        const vsWhereInPath: string = await io.which('vswhere', true)
        core.debug(`Found tool in PATH: ${vsWhereInPath}`)
        vswhereToolExe = vsWhereInPath
      } catch {
        // fall back to VS-installed path
        vswhereToolExe = path.join(
          process.env['ProgramFiles(x86)'] as string,
          'Microsoft Visual Studio\\Installer\\vswhere.exe'
        )
        core.debug(`Trying Visual Studio-installed path: ${vswhereToolExe}`)
      }
    }

    if (!fs.existsSync(vswhereToolExe)) {
      core.setFailed(
        'setup-masm requires the path to where vswhere.exe exists'
      )

      return
    }

    core.debug(`Full tool exe: ${vswhereToolExe}`)

    // wait for vswhere to exit before using its output, so that the output is
    // complete and any error below reaches the catch block
    const { stdout } = await exec.getExecOutput(`"${vswhereToolExe}"`, vswhereArgs)
    const installationPath = stdout.trim()
    core.debug(`Found installation path: ${installationPath}`)

    if (!installationPath) {
      core.setFailed('Unable to find MASM.')
      return
    }

    const vcToolsVersionFile = path.join(
      installationPath,
      'VC\\Auxiliary\\Build\\Microsoft.VCToolsVersion.default.txt'
    )

    if (!fs.existsSync(vcToolsVersionFile)) {
      core.setFailed(
        `Unable to find MASM. ${installationPath} does not have the C++ build tools installed.`
      )
      return
    }

    const vcToolsVersion = fs.readFileSync(vcToolsVersionFile, 'utf8').trim()

    const asmExeName =
      VS_ARCHITECTURE == 'x64'
        ? 'ml64.exe'
        : VS_ARCHITECTURE == 'arm64'
          ? 'armasm64.exe'
          : 'ml.exe'
    const toolPath = path.join(
      installationPath,
      `VC\\Tools\\MSVC\\${vcToolsVersion}\\bin\\Host${VS_ARCHITECTURE}\\${VS_ARCHITECTURE}\\${asmExeName}`
    )
    core.debug(`Checking for path: ${toolPath}`)

    if (!fs.existsSync(toolPath)) {
      core.setFailed('Unable to find MASM.')
      return
    }

    // extract the folder location for the tool
    const toolFolderPath = path.dirname(toolPath)

    // set the outputs for the action to the folder path of MASM
    core.setOutput('masmPath', toolFolderPath)

    // add tool path to PATH
    core.addPath(toolFolderPath)
    core.debug(`Tool path added to PATH: ${toolFolderPath}`)
  } catch (error) {
    core.setFailed((error as Error).message)
  }
}

run()
