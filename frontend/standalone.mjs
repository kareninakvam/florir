// Embed the compiled project in a portable HTML file with no CDN dependencies.
import { readFileSync, writeFileSync } from "node:fs";
const read = (file) => readFileSync("../backend/public/" + file, "utf8");
const html = read("build/index.html")
  .replace(
    /<script[^>]*src="\/([^"]+)"[^>]*><\/script>/,
    (_, src) =>
      '<script type="module">' +
      read(src).replaceAll("</script", "<\\/script") +
      "</script>",
  )
  .replace(
    /<link rel="stylesheet"[^>]*href="\/([^"]+)"[^>]*>/,
    (_, href) => "<style>" + read(href) + "</style>",
  );
writeFileSync("../Florir.html", html);
