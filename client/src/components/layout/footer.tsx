export function Footer() {
  return (
    <footer className="border-t bg-background py-4 px-6">
      <div className="flex items-center justify-center gap-6 text-sm text-muted-foreground flex-wrap">
        <p>
          Software Sponsored By{" "}
          <a
            href="https://www.aristopharma.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline font-medium"
            data-testid="link-aristopharma"
          >
            ARISTOPHARMA
          </a>
        </p>
        <span className="hidden sm:inline">|</span>
        <p>
          Developed by{" "}
          <a
            href="https://digiwebdex.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline font-medium"
            data-testid="link-digiwebdex"
          >
            DigiWebDex
          </a>
        </p>
      </div>
    </footer>
  );
}
