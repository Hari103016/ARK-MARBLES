
import sharp from "sharp";
import fs from "node:fs/promises";
import path from "node:path";

const inputDir = path.resolve("public/images");
const outputDir = path.resolve("public/images-optimized");

let totalOriginal = 0;
let totalOptimized = 0;
let converted = 0;

async function getImages(directory) {
  const entries = await fs.readdir(directory, {
    withFileTypes: true,
  });

  let files = [];

  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      files.push(...await getImages(fullPath));
    } else if (/\.(png|jpe?g)$/i.test(entry.name)) {
      files.push(fullPath);
    }
  }

  return files;
}

async function main() {
  const images = await getImages(inputDir);

  console.log(`Found ${images.length} images.`);
  console.log("Starting WebP optimization...\n");

  for (const file of images) {
    try {
      const relativePath = path.relative(inputDir, file);
      const outputRelativePath = relativePath.replace(
        /\.(png|jpe?g)$/i,
        ".webp"
      );

      const destination = path.join(
        outputDir,
        outputRelativePath
      );

      await fs.mkdir(path.dirname(destination), {
        recursive: true,
      });

      const originalStats = await fs.stat(file);

      await sharp(file)
        .rotate()
        .webp({
          quality: 80,
          effort: 5,
        })
        .toFile(destination);

      const optimizedStats = await fs.stat(destination);

      totalOriginal += originalStats.size;
      totalOptimized += optimizedStats.size;
      converted++;

      console.log(
        `${relativePath}: ` +
        `${(originalStats.size / 1024).toFixed(0)} KB → ` +
        `${(optimizedStats.size / 1024).toFixed(0)} KB`
      );
    } catch (error) {
      console.error(`Failed: ${file}`, error.message);
    }
  }

  console.log("\nOptimization finished.");
  console.log(`Converted: ${converted} images`);
  console.log(
    `Original size: ${(totalOriginal / 1024 / 1024).toFixed(2)} MB`
  );
  console.log(
    `Optimized size: ${(totalOptimized / 1024 / 1024).toFixed(2)} MB`
  );

  if (totalOriginal > 0) {
    const savings =
      (1 - totalOptimized / totalOriginal) * 100;

    console.log(`Space saved: ${savings.toFixed(1)}%`);
  }
}

main().catch(console.error);
