import puppeteer from "puppeteer-core";
const b = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe" });
const p = await b.newPage();
for (const [w,h,n] of [[1440,900,"d"],[390,844,"m"]]) {
  await p.setViewport({ width: w, height: h });
  await p.goto("http://localhost:3131/", { waitUntil: "networkidle2", timeout: 90000 });
  await new Promise(r=>setTimeout(r,1500));
  await p.screenshot({ path: `C:/Users/monkey/AppData/Local/Temp/claude/76e9cbb4be70d992/f54ac36e-7597-4b49-896d-a49c117b4e22/scratchpad/hero_${n}.png`, fullPage: false });
}
await b.close();
