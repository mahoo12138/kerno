export function transformKernoSource(
  code: string,
  fileName: string,
  options?: { forceEmit?: boolean },
): { code: string; map: string | null } | null;
