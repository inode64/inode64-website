type ImageModules = Record<string, { default: ImageMetadata }>;

// A wrong name stops the build here because Astro's own message does not tell which image is missing.
export function imageFinder(modules: ImageModules): (name: string) => ImageMetadata {
  const images = new Map(
    Object.entries(modules).map(([path, module]) => [path.replace(/^.*\/|\.[^.]*$/g, ""), module.default]),
  );

  return (name) => {
    const image = images.get(name);
    if (!image) throw new Error(`There is no image named "${name}"`);
    return image;
  };
}
