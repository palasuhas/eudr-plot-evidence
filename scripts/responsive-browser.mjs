/** Measure layout at both sides of the app's breakpoints, including its inner scrolling pane. */
import {withChrome,withServer} from './shoot.mjs'

const sizes = [[320,568],[375,667],[390,844],[600,960],[767,900],[768,1024],[820,1180],[844,390],[1024,768],[1280,720],[1440,900],[1920,1080],[2560,1440]]
const routes = process.argv.slice(3)
if (!routes.length) routes.push('/','/lookup','/check','/countries','/countries/BRA','/method','/next-steps','/about','/privacy','/sign-in','/sign-up','/account','/plots')
let failures = 0
const check = base => withChrome(async page=>{
  for (const route of routes) {
    await page.cdp('Page.navigate',{url:base+route})
    await page.wait('document.readyState === "complete"',{timeout:60000})
    await page.run('document.fonts.ready.then(()=>true)')
    await page.wait('document.querySelector("main,h1,dialog[open]")',{timeout:30000})
    const issues = []
    for (const [width,height] of sizes) {
      await page.cdp('Emulation.setTouchEmulationEnabled',{enabled:width<=1024})
      await page.resize(width,height)
      const measured = await page.run(`(()=>{
        const pane=document.querySelector('[data-pane]')
        const cuts=[...document.querySelectorAll('main :is(input:not([type=radio]),textarea,button,a,h1,h2),header nav a')].filter(el=>{
          const r=el.getBoundingClientRect()
          if(!r.width || !r.height || el.closest('[hidden],.sr-only,[aria-hidden=true]')) return false
          return r.right>innerWidth+2 || r.left < -2
        }).map(el=>(el.innerText||el.name||el.ariaLabel||el.tagName).trim().slice(0,45))
        return {excess:Math.max(document.documentElement.scrollWidth-innerWidth,pane?pane.scrollWidth-pane.clientWidth:0),cuts:[...new Set(cuts)].slice(0,4)}
      })()`)
      if(measured.excess>2 || measured.cuts.length) issues.push([width,measured])
    }
    console.log(route,issues.length?JSON.stringify(issues):'fits all '+sizes.length+' viewports')
    failures+=issues.length
  }
},{port:9483,width:1440,height:900})
if(process.argv[2]) await check(process.argv[2])
else await withServer(check,{port:3483})
if(failures)process.exitCode=1
