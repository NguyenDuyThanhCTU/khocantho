const retiredPagePaths = new Set(["/cau-hoi-thuong-gap", "/phan-hoi-khach-hang"]);

export function isRetiredPage(path: string) {
  return retiredPagePaths.has(path);
}
