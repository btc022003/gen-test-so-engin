declare module "ejs" {
  interface Options {
    [key: string]: unknown;
  }
  function render(template: string, data?: Record<string, unknown>, options?: Options): string;
}
