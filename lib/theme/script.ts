import { themeConfig } from "@/config/site";

/** Runs before the first paint, so the saved theme never flashes the wrong colours. */
export const themeScript = `(function(){var t;try{t=localStorage.getItem(${JSON.stringify(themeConfig.storageKey)})}catch(e){}
if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";
document.documentElement.dataset.theme=t;
var m=document.querySelector('meta[name="theme-color"]');if(m)m.content=${JSON.stringify(themeConfig.colors)}[t]})()`;
