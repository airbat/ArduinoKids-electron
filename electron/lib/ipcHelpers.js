export function normalizeError(error) {
  return {
    ok: false,
    error: error instanceof Error ? error.message : String(error),
    stderr: error?.stderr ?? '',
    stdout: error?.stdout ?? '',
  };
}
