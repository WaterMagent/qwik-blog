const processShim = {
  platform: "linux",
  env: {} as Record<string, string | undefined>,
  versions: {} as Record<string, string>,
  cwd: () => "/",
};

export default processShim;
