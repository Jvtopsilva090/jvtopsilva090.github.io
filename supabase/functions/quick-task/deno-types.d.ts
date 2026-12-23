// Minimal declarations for local TypeScript checks. Deno supplies these at runtime.
declare namespace Deno {
  const env: { get(name: string): string | undefined };
  function serve(handler: (request: Request) => Response | Promise<Response>): void;
}
