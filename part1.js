const path = require("node:path");
const fs = require("node:fs");
const fsp = require("node:fs/promises");
const os = require("node:os");
const stream = require("node:stream");
const zlib = require("node:zlib");
const { promisify } = require("node:util");
const { EventEmitter } = require("node:events");

const pipelineAsync = promisify(stream.pipeline);

function logCurrentLocation(filePath = __filename) {
  const result = {
    File: filePath,
    Dir: path.dirname(filePath),
  };
  console.log(result);
  return result;
}

function getFileName(filePath) {
  return path.basename(filePath);
}

function buildPathFromObject(pathObj) {
  return path.format(pathObj);
}

function getFileExtension(filePath) {
  return path.extname(filePath);
}

function parseNameAndExt(filePath) {
  const parsed = path.parse(filePath);
  return {
    Name: parsed.name,
    Ext: parsed.ext,
  };
}

function checkIsAbsolute(targetPath) {
  return path.isAbsolute(targetPath);
}

function joinSegments(...segments) {
  return path.join(...segments);
}

function resolveToAbsolute(relativePath) {
  return path.resolve(relativePath);
}

function joinTwoPaths(firstPath, secondPath) {
  return path.join(firstPath, secondPath);
}

async function deleteFileAsync(filePath) {
  await fsp.unlink(filePath);
  const fileName = path.basename(filePath);
  const message = `The ${fileName} is deleted.`;
  console.log(message);
  return message;
}

function createFolderSync(folderPath) {
  fs.mkdirSync(folderPath, { recursive: true });
  return "Success";
}

const emitter = new EventEmitter();
emitter.on("start", () => {
  console.log("Welcome event triggered!");
});

emitter.on("login", (username) => {
  console.log(`User logged in: ${username}`);
});

function readFileSyncAndLog(filePath) {
  const content = fs.readFileSync(filePath, "utf8");
  console.log(content);
  return content;
}

async function writeFileAsync(filePath, content) {
  await fsp.writeFile(filePath, content, "utf8");
}

function checkPathExists(targetPath) {
  return fs.existsSync(targetPath);
}

function getSystemInfo() {
  return {
    Platform: os.platform(),
    Arch: os.arch(),
  };
}

function readFileInChunks(filePath) {
  const readStream = fs.createReadStream(filePath, { encoding: "utf8" });
  readStream.on("data", (chunk) => {
    console.log("Chunk:", chunk);
  });
  readStream.on("end", () => {
    console.log("Finished reading file in chunks.");
  });
}

function copyFileWithStreams(sourcePath, destPath) {
  return new Promise((resolve, reject) => {
    const readStream = fs.createReadStream(sourcePath);
    const writeStream = fs.createWriteStream(destPath);

    readStream.on("error", reject);
    writeStream.on("error", reject);
    writeStream.on("finish", () => {
      const msg = "File copied using streams";
      console.log(msg);
      resolve(msg);
    });

    readStream.pipe(writeStream);
  });
}

async function compressFilePipeline(inputPath, outputPath) {
  await pipelineAsync(
    fs.createReadStream(inputPath),
    zlib.createGzip(),
    fs.createWriteStream(outputPath)
  );
  console.log("File compressed successfully.");
}